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

  let folderSettings = {};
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
    await saveCurrentSettings();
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
      
      // Clear and re-populate options
      targetFolderSelect.innerHTML = '';

      const allOpt = document.createElement('option');
      allOpt.value = 'all';
      allOpt.textContent = I18n.getMessage('optAllBookmarks', null, '🌐 All Bookmarks');
      targetFolderSelect.appendChild(allOpt);

      folders.forEach(folder => {
        const opt = document.createElement('option');
        opt.value = folder.id;
        
        let prefix = '';
        if (folder.depth > 1) {
          prefix = '　'.repeat(folder.depth - 1) + '└─ ';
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

      // Restore previous folder selection if valid
      if (savedFolderId) {
        targetFolderSelect.value = savedFolderId;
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
    const settings = folderSettings[folderId] || folderSettings['all'] || {
      sortBy: 'title',
      sortOrder: 'asc',
      folderPosition: 'top',
      recursive: true
    };

    if (settings.sortBy) {
      const radio = document.querySelector(`input[name="sortBy"][value="${settings.sortBy}"]`);
      if (radio) radio.checked = true;
    }

    if (settings.sortOrder) sortOrderSelect.value = settings.sortOrder;
    if (settings.folderPosition) folderPositionSelect.value = settings.folderPosition;
    if (typeof settings.recursive === 'boolean') recursiveCheckbox.checked = settings.recursive;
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
    progressContainer.classList.remove('hidden');

    // Notify Background Service Worker to pause auto-sort and prevent concurrent race conditions
    if (typeof chrome !== 'undefined' && chrome.runtime && typeof chrome.runtime.sendMessage === 'function') {
      try {
        await chrome.runtime.sendMessage({ action: 'BEGIN_MANUAL_SORT' });
      } catch (e) {
        // Background worker might be idle/inactive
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
      resultBox.classList.remove('hidden');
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

      btnSort.disabled = false;
      btnText.textContent = I18n.getMessage('btnSort', null, 'Sort Bookmarks Now');
      progressContainer.classList.add('hidden');
    }
  }
});
