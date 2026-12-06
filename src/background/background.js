/**
 * background.js - Service Worker for real-time background bookmark Auto-Sort
 */

importScripts('../lib/sorter.js');

let isManualSortingActive = false;
let isImportActive = false;
let manualSortCooldownTimer = null;
const activeSortingFolders = new Set();
const pendingFolders = new Set();
let debounceTimer = null;

function beginManualSortLock() {
  if (manualSortCooldownTimer) {
    clearTimeout(manualSortCooldownTimer);
    manualSortCooldownTimer = null;
  }
  isManualSortingActive = true;
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  pendingFolders.clear();
}

function endManualSortLock() {
  if (manualSortCooldownTimer) {
    clearTimeout(manualSortCooldownTimer);
  }
  // Short cooldown to discard residual onMoved event echoes from Chrome API
  manualSortCooldownTimer = setTimeout(() => {
    isManualSortingActive = false;
    manualSortCooldownTimer = null;
  }, 100);
}

// Initialize default settings upon extension install/update
chrome.runtime.onInstalled.addListener(async () => {
  const data = await chrome.storage.local.get(['autoSortEnabled', 'sortBy', 'sortOrder', 'folderPosition', 'recursive', 'folderSettings']);
  const defaults = {};

  if (typeof data.autoSortEnabled === 'undefined') defaults.autoSortEnabled = false;
  if (!data.sortBy) defaults.sortBy = 'title';
  if (!data.sortOrder) defaults.sortOrder = 'asc';
  if (!data.folderPosition) defaults.folderPosition = 'top';
  if (typeof data.recursive === 'undefined') defaults.recursive = true;
  if (!data.folderSettings) defaults.folderSettings = {};

  if (Object.keys(defaults).length > 0) {
    await chrome.storage.local.set(defaults);
  }
});

// Message listener for Popup <-> Background coordination (prevents race conditions during manual sort)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message && message.action === 'BEGIN_MANUAL_SORT') {
    beginManualSortLock();
    sendResponse({ status: 'ok' });
  } else if (message && message.action === 'END_MANUAL_SORT') {
    endManualSortLock();
    sendResponse({ status: 'ok' });
  }
  return false;
});

// Port listener ensures manual sort lock is always released if the popup closes abruptly mid-sort
chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'manual-sort') return;
  beginManualSortLock();
  port.onDisconnect.addListener(() => {
    endManualSortLock();
  });
});

// Pause auto-sort during bulk Chrome bookmark imports
if (chrome.bookmarks.onImportBegan && chrome.bookmarks.onImportEnded) {
  chrome.bookmarks.onImportBegan.addListener(() => {
    isImportActive = true;
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    pendingFolders.clear();
  });

  chrome.bookmarks.onImportEnded.addListener(() => {
    isImportActive = false;
  });
}

/**
 * Schedules folder sorting with debounce and loop protection
 */
function scheduleAutoSort(folderId) {
  if (!folderId || folderId === '0' || isManualSortingActive || isImportActive || activeSortingFolders.has(folderId)) {
    return;
  }

  pendingFolders.add(folderId);

  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  debounceTimer = setTimeout(async () => {
    debounceTimer = null;
    await executeAutoSort();
  }, 300);
}

/**
 * Executes Auto-Sort on pending folders respecting per-folder preferences
 */
async function executeAutoSort() {
  if (pendingFolders.size === 0 || isManualSortingActive || isImportActive) return;

  try {
    const data = await chrome.storage.local.get([
      'autoSortEnabled',
      'sortBy',
      'sortOrder',
      'folderPosition',
      'folderSettings'
    ]);

    if (!data.autoSortEnabled) {
      pendingFolders.clear();
      return;
    }

    const folderSettings = data.folderSettings || {};
    const globalOptions = {
      sortBy: data.sortBy || 'title',
      sortOrder: data.sortOrder || 'asc',
      folderPosition: data.folderPosition || 'top'
    };

    const foldersToProcess = Array.from(pendingFolders);
    pendingFolders.clear();

    for (const fId of foldersToProcess) {
      if (isManualSortingActive) break;

      try {
        activeSortingFolders.add(fId);

        // Use specific folder settings if configured, fallback to global defaults
        const specific = folderSettings[fId] || folderSettings['all'] || globalOptions;
        const options = {
          sortBy: specific.sortBy || globalOptions.sortBy,
          sortOrder: specific.sortOrder || globalOptions.sortOrder,
          folderPosition: specific.folderPosition || globalOptions.folderPosition,
          recursive: false // In real-time auto-sort, only reorder the exact folder where the item was created/moved
        };

        await BookmarkSorter.sortFolder(fId, options);
      } catch (err) {
        console.warn(`[Auto-Sort] Could not sort folder ${fId}:`, err);
      } finally {
        // Per-folder cooldown to discard asynchronous local onMoved events
        setTimeout(() => {
          activeSortingFolders.delete(fId);
        }, 100);
      }
    }
  } catch (error) {
    console.error('[Auto-Sort] Error executing auto-sort:', error);
  }
}

// 1. When a new bookmark or folder is created
chrome.bookmarks.onCreated.addListener((id, bookmark) => {
  if (isManualSortingActive || isImportActive) return;
  scheduleAutoSort(bookmark.parentId);
});

// 2. When a bookmark title or URL is modified
chrome.bookmarks.onChanged.addListener(async (id, changeInfo) => {
  if (isManualSortingActive || isImportActive) return;
  try {
    const nodes = await chrome.bookmarks.get(id);
    if (nodes && nodes[0] && nodes[0].parentId) {
      scheduleAutoSort(nodes[0].parentId);
    }
  } catch (e) {
    // Ignore if node is not found
  }
});

// 3. When a bookmark is moved to another folder or index
chrome.bookmarks.onMoved.addListener((id, moveInfo) => {
  if (isManualSortingActive || isImportActive) return;
  scheduleAutoSort(moveInfo.parentId);
  if (moveInfo.oldParentId && moveInfo.oldParentId !== moveInfo.parentId) {
    scheduleAutoSort(moveInfo.oldParentId);
  }
});
