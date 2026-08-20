/**
 * background.js - Service Worker para ordenação automática de favoritos em tempo real
 */

importScripts('scripts/sorter.js');

let isInternalSorting = false;
let pendingFolders = new Set();
let debounceTimer = null;

// Inicializa configurações padrão ao instalar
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

/**
 * Agenda a ordenação da pasta especificada com debounce e proteção contra loops
 */
function scheduleAutoSort(folderId) {
  if (!folderId || folderId === '0' || isInternalSorting) {
    return;
  }

  pendingFolders.add(folderId);

  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  debounceTimer = setTimeout(async () => {
    await executeAutoSort();
  }, 300);
}

/**
 * Executa a ordenação nas pastas pendentes respeitando os critérios específicos de cada pasta
 */
async function executeAutoSort() {
  if (pendingFolders.size === 0 || isInternalSorting) return;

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

    isInternalSorting = true;

    for (const fId of foldersToProcess) {
      try {
        // Usa configurações específicas da pasta se existirem, ou o padrão global
        const specific = folderSettings[fId] || folderSettings['all'] || globalOptions;
        const options = {
          sortBy: specific.sortBy || globalOptions.sortBy,
          sortOrder: specific.sortOrder || globalOptions.sortOrder,
          folderPosition: specific.folderPosition || globalOptions.folderPosition,
          recursive: false // Na auto-ordenação cirúrgica, reordena apenas a pasta onde o item foi inserido
        };

        await BookmarkSorter.sortFolder(fId, options);
      } catch (err) {
        console.warn(`[Auto-Sort] Não foi possível ordenar a pasta ${fId}:`, err);
      }
    }
  } catch (error) {
    console.error('[Auto-Sort] Erro ao executar ordenação automática:', error);
  } finally {
    // Pequeno delay para garantir que eventos onMoved disparados pelo Chrome sejam ignorados
    setTimeout(() => {
      isInternalSorting = false;
    }, 150);
  }
}

// 1. Quando um novo favorito ou pasta é criado
chrome.bookmarks.onCreated.addListener((id, bookmark) => {
  if (isInternalSorting) return;
  scheduleAutoSort(bookmark.parentId);
});

// 2. Quando um favorito é renomeado ou tem a URL alterada
chrome.bookmarks.onChanged.addListener(async (id, changeInfo) => {
  if (isInternalSorting) return;
  try {
    const nodes = await chrome.bookmarks.get(id);
    if (nodes && nodes[0] && nodes[0].parentId) {
      scheduleAutoSort(nodes[0].parentId);
    }
  } catch (e) {
    // Ignora se o nó não for encontrado
  }
});

// 3. Quando um favorito é movido para outra pasta
chrome.bookmarks.onMoved.addListener((id, moveInfo) => {
  if (isInternalSorting) return;
  scheduleAutoSort(moveInfo.parentId);
  if (moveInfo.oldParentId && moveInfo.oldParentId !== moveInfo.parentId) {
    scheduleAutoSort(moveInfo.oldParentId);
  }
});
