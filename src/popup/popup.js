/**
 * popup.js - UI Controller for bookmark sorter extension with i18n, auto-sort, and per-folder memory
 */

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Apply UI translations
  if (typeof I18n !== 'undefined') {
    I18n.applyI18nToPage();
  }

  const targetFolderSelect = document.getElementById('targetFolder');
  const scopeStats = document.getElementById('scopeStats');
  const sortOrderSelect = document.getElementById('sortOrder');
  const folderPositionSelect = document.getElementById('folderPosition');
  const recursiveCheckbox = document.getElementById('recursive');
  const autoSortCheckbox = document.getElementById('autoSortEnabled');
  const btnSort = document.getElementById('btnSort');
  const btnText = document.getElementById('btnText');
  const progressContainer = document.getElementById('progressContainer');
  const statusText = document.getElementById('statusText');
  const resultBox = document.getElementById('resultBox');
  const resultIcon = document.getElementById('resultIcon');
  const resultMessage = document.getElementById('resultMessage');

  const VALID_SORT_BY = new Set(['title', 'url', 'dateAdded']);

  let folderSettings = {};
  let globalDefaults = {
    sortBy: 'title',
    sortOrder: 'asc',
    folderPosition: 'top',
    recursive: true
  };
  let savedFolderId = 'all';

  // 2. Load saved options from storage
  await loadSavedSettings();

  // 3. Populate folders dropdown
  await populateFolders();

  // 4. Apply saved settings for currently selected folder
  applyFolderSettings(targetFolderSelect.value);

  // 5. Update initial scope item counts
  await updateScopeInfo();

  // Event Listeners
  targetFolderSelect.addEventListener('change', async () => {
    const selectedFolder = targetFolderSelect.value;
    applyFolderSettings(selectedFolder);
    await updateScopeInfo();
    await saveSelectedFolder(selectedFolder);
  });

  recursiveCheckbox.addEventListener('change', async () => {
    await updateScopeInfo();
    await saveCurrentSettings();
  });

  if (autoSortCheckbox) {
    autoSortCheckbox.addEventListener('change', saveCurrentSettings);
  }

  sortOrderSelect.addEventListener('change', saveCurrentSettings);
  folderPositionSelect.addEventListener('change', saveCurrentSettings);

  document.querySelectorAll('input[name="sortBy"]').forEach(radio => {
    radio.addEventListener('change', saveCurrentSettings);
  });

  // Main sort action button
  btnSort.addEventListener('click', async () => {
    await handleSort();
  });

  /**
   * Populates the folder select dropdown with visual hierarchy and localized names
   */
  async function populateFolders() {
    try {
      if (typeof chrome === 'undefined' || !chrome.bookmarks) {
        return;
      }

      const folders = await BookmarkSorter.getFoldersList();
      const validFolderIds = new Set(['all']);
      const isRtl = document.documentElement.dir === 'rtl';
      const branchGlyph = isRtl ? '┘─ ' : '└─ ';

      // Clear and re-populate options safely without innerHTML
      targetFolderSelect.replaceChildren();

      const allOpt = document.createElement('option');
      allOpt.value = 'all';
      allOpt.textContent = I18n.getMessage('optAllBookmarks', null, '🌐 All Bookmarks');
      targetFolderSelect.appendChild(allOpt);

      folders.forEach(folder => {
        validFolderIds.add(folder.id);
        const opt = document.createElement('option');
        opt.value = folder.id;

        let prefix = '';
        if (folder.depth > 1) {
          prefix = '　'.repeat(folder.depth - 1) + branchGlyph;
        } else if (folder.id === '1') {
          prefix = '📌 ';
        } else if (folder.id === '2') {
          prefix = '📁 ';
        } else if (folder.id === '3') {
          prefix = '📱 ';
        } else {
          prefix = '📁 ';
        }

        opt.textContent = `${prefix}${folder.title}`;
        targetFolderSelect.appendChild(opt);
      });

      // Prune stale settings for deleted folders
      let pruned = false;
      for (const id of Object.keys(folderSettings)) {
        if (!validFolderIds.has(id)) {
          delete folderSettings[id];
          pruned = true;
        }
      }
      if (pruned && typeof chrome !== 'undefined' && chrome.storage) {
        await chrome.storage.local.set({ folderSettings });
      }

      // Restore previous folder selection only if it still exists
      if (savedFolderId && validFolderIds.has(savedFolderId)) {
        targetFolderSelect.value = savedFolderId;
      } else {
        savedFolderId = 'all';
        targetFolderSelect.value = 'all';
      }
    } catch (err) {
      console.error('Error populating folders list:', err);
    }
  }

  /**
   * Loads saved settings from chrome.storage.local
   */
  async function loadSavedSettings() {
    try {
      if (typeof chrome === 'undefined' || !chrome.storage) return;

      const data = await chrome.storage.local.get([
        'sortBy',
        'sortOrder',
        'folderPosition',
        'recursive',
        'targetFolder',
        'autoSortEnabled',
        'folderSettings'
      ]);

      folderSettings = data.folderSettings || {};
      globalDefaults = {
        sortBy: VALID_SORT_BY.has(data.sortBy) ? data.sortBy : 'title',
        sortOrder: data.sortOrder || 'asc',
        folderPosition: data.folderPosition || 'top',
        recursive: typeof data.recursive === 'boolean' ? data.recursive : true
      };

      if (data.targetFolder) {
        savedFolderId = data.targetFolder;
      }

      if (autoSortCheckbox && typeof data.autoSortEnabled === 'boolean') {
        autoSortCheckbox.checked = data.autoSortEnabled;
      }
    } catch (e) {
      console.warn('Could not load saved settings:', e);
    }
  }

  /**
   * Applies configured sort criteria for a specific folder to the UI
   */
  function applyFolderSettings(folderId) {
    const settings = folderSettings[folderId] || folderSettings['all'] || globalDefaults;

    const safeSortBy = VALID_SORT_BY.has(settings.sortBy) ? settings.sortBy : 'title';
    const radio = document.querySelector(`input[name="sortBy"][value="${safeSortBy}"]`);
    if (radio) radio.checked = true;

    if (settings.sortOrder) sortOrderSelect.value = settings.sortOrder;
    if (settings.folderPosition) folderPositionSelect.value = settings.folderPosition;
    if (typeof settings.recursive === 'boolean') recursiveCheckbox.checked = settings.recursive;
  }

  /**
   * Persists only the selected folder without overwriting its inherited settings
   */
  async function saveSelectedFolder(folderId) {
    try {
      if (typeof chrome === 'undefined' || !chrome.storage) return;
      await chrome.storage.local.set({ targetFolder: folderId });
    } catch (e) {
      console.warn('Could not save selected folder:', e);
    }
  }

  /**
   * Saves current UI settings both globally and for the selected folder
   */
  async function saveCurrentSettings() {
    try {
      if (typeof chrome === 'undefined' || !chrome.storage) return;

      const currentFolderId = targetFolderSelect.value;
      const sortBy = document.querySelector('input[name="sortBy"]:checked')?.value || 'title';
      const sortOrder = sortOrderSelect.value;
      const folderPosition = folderPositionSelect.value;
      const recursive = recursiveCheckbox.checked;
      const autoSortEnabled = autoSortCheckbox ? autoSortCheckbox.checked : false;

      // Save for specific folder
      folderSettings[currentFolderId] = {
        sortBy,
        sortOrder,
        folderPosition,
        recursive
      };

      await chrome.storage.local.set({
        sortBy,
        sortOrder,
        folderPosition,
        recursive,
        targetFolder: currentFolderId,
        autoSortEnabled,
        folderSettings
      });
    } catch (e) {
      console.warn('Could not save settings:', e);
    }
  }

  /**
   * Updates scope item and folder count badge
   */
  async function updateScopeInfo() {
    try {
      const targetId = targetFolderSelect.value;
      const recursive = recursiveCheckbox.checked;

      scopeStats.textContent = I18n.getMessage('statusCalculating', null, 'Calculating...');
      const { folders, bookmarks } = await BookmarkSorter.countScopeItems(targetId, recursive);
      
      const statsText = I18n.getMessage('badgeStats', [String(bookmarks), String(folders)], `${bookmarks} bookmarks • ${folders} folders`);
      scopeStats.textContent = statsText;
    } catch (e) {
      scopeStats.textContent = I18n.getMessage('appTitle', null, 'Ready');
    }
  }

  /**
   * Executes full bookmark sort with UI progress feedback
   */
  async function handleSort() {
    const targetId = targetFolderSelect.value;
    const sortBy = document.querySelector('input[name="sortBy"]:checked')?.value || 'title';
    const sortOrder = sortOrderSelect.value;
    const folderPosition = folderPositionSelect.value;
    const recursive = recursiveCheckbox.checked;

    // Lock UI during sorting
    btnSort.disabled = true;
    btnText.textContent = I18n.getMessage('btnSorting', null, 'Sorting...');
    resultBox.classList.add('hidden');
    resultBox.classList.remove('error');
    resultBox.setAttribute('role', 'status');
    progressContainer.classList.remove('hidden');

    // Notify Background Service Worker to pause auto-sort and prevent concurrent race conditions.
    // Using a port guarantees lock release via onDisconnect if the popup closes mid-sort.
    let sortPort = null;
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      if (typeof chrome.runtime.connect === 'function') {
        try {
          sortPort = chrome.runtime.connect({ name: 'manual-sort' });
        } catch (e) {
          // Background worker might be unavailable
        }
      }
      if (typeof chrome.runtime.sendMessage === 'function') {
        try {
          await chrome.runtime.sendMessage({ action: 'BEGIN_MANUAL_SORT' });
        } catch (e) {
          // Background worker might be idle/inactive
        }
      }
    }

    try {
      const stats = await BookmarkSorter.sortBookmarks(
        {
          targetId,
          sortBy,
          sortOrder,
          folderPosition,
          recursive
        },
        (progress) => {
          if (progress.message) {
            statusText.textContent = progress.message;
          }
        }
      );

      // Display success feedback
      resultBox.classList.remove('hidden', 'error');
      resultBox.setAttribute('role', 'status');
      resultIcon.textContent = '🎉';

      if (stats.moved > 0) {
        resultMessage.textContent = I18n.getMessage('statusSuccess', [String(stats.foldersSorted), String(stats.moved)], `Success! ${stats.foldersSorted} folder(s) and ${stats.moved} item(s) reorganized.`);
      } else {
        resultMessage.textContent = I18n.getMessage('statusAlreadySorted', null, 'All set! The bookmarks in this scope are already perfectly sorted.');
      }

      await updateScopeInfo();
    } catch (error) {
      console.error('Error during sort:', error);
      resultBox.classList.remove('hidden');
      resultBox.classList.add('error');
      resultBox.setAttribute('role', 'alert');
      resultIcon.textContent = '⚠️';
      resultMessage.textContent = error.message || 'Error sorting bookmarks.';
    } finally {
      // Re-enable auto-sort in Background Service Worker
      if (typeof chrome !== 'undefined' && chrome.runtime && typeof chrome.runtime.sendMessage === 'function') {
        try {
          await chrome.runtime.sendMessage({ action: 'END_MANUAL_SORT' });
        } catch (e) {
          // Ignore
        }
      }
      if (sortPort) {
        try {
          sortPort.disconnect();
        } catch (e) {
          // Ignore
        }
      }

      btnSort.disabled = false;
      btnText.textContent = I18n.getMessage('btnSort', null, 'Sort Bookmarks Now');
      progressContainer.classList.add('hidden');
    }
  }
});
