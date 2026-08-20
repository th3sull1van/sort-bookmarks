/**
 * BookmarkSorter - Motor de ordenação de favoritos para Google Chrome (Manifest V3)
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BookmarkSorter = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: 'base',
    ignorePunctuation: false
  });

  /**
   * Compara dois nós de favoritos baseado nas opções fornecidas.
   */
  function compareBookmarks(a, b, options = {}) {
    const {
      sortBy = 'title',       // 'title' | 'url' | 'dateAdded'
      sortOrder = 'asc',      // 'asc' | 'desc'
      folderPosition = 'top'  // 'top' | 'bottom' | 'mixed'
    } = options;

    const isAFolder = !a.url;
    const isBFolder = !b.url;

    // Se ambos forem tipos diferentes e folderPosition for 'top' ou 'bottom'
    if (folderPosition === 'top') {
      if (isAFolder && !isBFolder) return -1;
      if (!isAFolder && isBFolder) return 1;
    } else if (folderPosition === 'bottom') {
      if (isAFolder && !isBFolder) return 1;
      if (!isAFolder && isBFolder) return -1;
    }

    let comparison = 0;

    if (sortBy === 'title') {
      const titleA = (a.title || '').trim();
      const titleB = (b.title || '').trim();
      comparison = collator.compare(titleA, titleB);
    } else if (sortBy === 'url') {
      // Se um dos dois for pasta, ordena por título
      if (isAFolder || isBFolder) {
        const titleA = (a.title || '').trim();
        const titleB = (b.title || '').trim();
        comparison = collator.compare(titleA, titleB);
      } else {
        const urlA = cleanUrlForSort(a.url);
        const urlB = cleanUrlForSort(b.url);
        comparison = collator.compare(urlA, urlB);
      }
    } else if (sortBy === 'dateAdded') {
      const dateA = a.dateAdded || 0;
      const dateB = b.dateAdded || 0;
      comparison = dateA - dateB;
    }

    // Se o critério principal der empate, desempata por título
    if (comparison === 0 && sortBy !== 'title') {
      const titleA = (a.title || '').trim();
      const titleB = (b.title || '').trim();
      comparison = collator.compare(titleA, titleB);
    }

    return sortOrder === 'desc' ? -comparison : comparison;
  }

  /**
   * Limpa a URL para ordenação natural (remove protocolo para agrupar por domínio)
   */
  function cleanUrlForSort(urlStr) {
    if (!urlStr) return '';
    try {
      const parsed = new URL(urlStr);
      let host = parsed.hostname.replace(/^www\./i, '');
      return host + parsed.pathname + parsed.search + parsed.hash;
    } catch {
      return urlStr.replace(/^(https?:\/\/)?(www\.)?/i, '');
    }
  }

  /**
   * Ordena uma lista de nós em memória.
   */
  function sortNodeList(nodes, options) {
    return [...nodes].sort((a, b) => compareBookmarks(a, b, options));
  }

  /**
   * Obtém a lista de todas as pastas em formato de árvore/lista com indentação para seleção.
   */
  async function getFoldersList() {
    if (typeof chrome === 'undefined' || !chrome.bookmarks) {
      return [];
    }

    const tree = await chrome.bookmarks.getTree();
    const folderList = [];

    function traverse(node, depth = 0) {
      if (node.id !== '0') {
        const isFolder = !node.url;
        if (isFolder) {
          let title = node.title;
          if (node.id === '1') {
            title = (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('optBookmarksBar')) || 'Barra de favoritos';
            title = title.replace(/^📌\s*/, '');
          } else if (node.id === '2') {
            title = (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('optOtherBookmarks')) || 'Outros favoritos';
            title = title.replace(/^📁\s*/, '');
          } else if (node.id === '3') {
            title = (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('optMobileBookmarks')) || 'Favoritos móveis';
            title = title.replace(/^📱\s*/, '');
          }

          folderList.push({
            id: node.id,
            title: title || (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('untitled')) || 'Sem título',
            depth: depth,
            childFolderCount: (node.children || []).filter(c => !c.url).length,
            childBookmarkCount: (node.children || []).filter(c => !!c.url).length
          });
        }
      }

      if (node.children) {
        for (const child of node.children) {
          traverse(child, node.id === '0' ? 0 : depth + 1);
        }
      }
    }

    if (tree && tree.length > 0) {
      traverse(tree[0], 0);
    }

    return folderList;
  }

  /**
   * Conta o total de pastas e favoritos no escopo selecionado.
   */
  async function countScopeItems(targetId = 'all', recursive = true) {
    if (typeof chrome === 'undefined' || !chrome.bookmarks) {
      return { folders: 0, bookmarks: 0 };
    }

    let roots = [];
    if (targetId === 'all') {
      const tree = await chrome.bookmarks.getTree();
      roots = (tree[0] && tree[0].children) ? tree[0].children : [];
    } else {
      const subTree = await chrome.bookmarks.getSubTree(targetId);
      roots = subTree || [];
    }

    let folders = 0;
    let bookmarks = 0;

    function countNode(node, isRootNode = false) {
      const isFolder = !node.url;
      if (isFolder) {
        if (!isRootNode) folders++;
        if (node.children && (isRootNode || recursive)) {
          for (const child of node.children) {
            countNode(child, false);
          }
        }
      } else {
        bookmarks++;
      }
    }

    for (const rootNode of roots) {
      countNode(rootNode, true);
    }

    return { folders, bookmarks };
  }

  /**
   * Executa a ordenação em uma pasta específica do Chrome Bookmarks.
   * Minimiza chamadas de API alterando apenas itens fora de ordem.
   */
  async function sortFolder(folderId, options, stats = { moved: 0, foldersSorted: 0 }) {
    if (typeof chrome === 'undefined' || !chrome.bookmarks) {
      return stats;
    }

    const children = await chrome.bookmarks.getChildren(folderId);
    if (!children || children.length <= 1) {
      if (options.recursive && children && children.length === 1 && !children[0].url) {
        await sortFolder(children[0].id, options, stats);
      }
      return stats;
    }

    const sorted = sortNodeList(children, options);

    let currentIds = children.map(c => c.id);
    const targetIds = sorted.map(s => s.id);

    for (let i = 0; i < targetIds.length; i++) {
      const targetId = targetIds[i];
      if (currentIds[i] !== targetId) {
        const fromIdx = currentIds.indexOf(targetId);
        if (fromIdx !== -1) {
          currentIds.splice(fromIdx, 1);
          currentIds.splice(i, 0, targetId);

          await chrome.bookmarks.move(targetId, {
            parentId: folderId,
            index: i
          });

          stats.moved++;
        }
      }
    }

    stats.foldersSorted++;

    if (options.recursive) {
      for (const item of sorted) {
        if (!item.url) {
          await sortFolder(item.id, options, stats);
        }
      }
    }

    return stats;
  }

  /**
   * Ponto de entrada principal para ordenação com feedback de progresso.
   */
  async function sortBookmarks(options = {}, onProgress = null) {
    const {
      targetId = 'all',
      sortBy = 'title',
      sortOrder = 'asc',
      folderPosition = 'top',
      recursive = true
    } = options;

    const stats = {
      moved: 0,
      foldersSorted: 0,
      totalFolders: 0
    };

    if (typeof chrome === 'undefined' || !chrome.bookmarks) {
      throw new Error('chrome.bookmarks API is not available.');
    }

    let targetFolders = [];

    if (targetId === 'all') {
      const tree = await chrome.bookmarks.getTree();
      if (tree[0] && tree[0].children) {
        targetFolders = tree[0].children;
      }
    } else {
      const sub = await chrome.bookmarks.getSubTree(targetId);
      if (sub && sub.length > 0) {
        targetFolders = sub;
      }
    }

    if (onProgress) {
      const msg = (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('btnSorting')) || 'Iniciando ordenação...';
      onProgress({ status: 'started', message: msg });
    }

    for (const folder of targetFolders) {
      if (!folder.url) {
        if (onProgress) {
          const folderName = folder.title || 'Pasta';
          const msg = (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('statusProcessing', [folderName])) || `Organizando "${folderName}"...`;
          onProgress({
            status: 'processing',
            currentFolder: folderName,
            message: msg
          });
        }
        await sortFolder(folder.id, { sortBy, sortOrder, folderPosition, recursive }, stats);
      }
    }

    if (onProgress) {
      let msg = '';
      if (stats.moved > 0) {
        msg = (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('statusSuccess', [String(stats.foldersSorted), String(stats.moved)])) ||
          `Concluído! ${stats.foldersSorted} pasta(s) verificadas e ${stats.moved} item(ns) reorganizados.`;
      } else {
        msg = (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('statusAlreadySorted')) ||
          'Tudo certo! Os favoritos deste escopo já estavam perfeitamente ordenados.';
      }

      onProgress({
        status: 'completed',
        stats: stats,
        message: msg
      });
    }

    return stats;
  }

  return {
    compareBookmarks,
    cleanUrlForSort,
    sortNodeList,
    getFoldersList,
    countScopeItems,
    sortFolder,
    sortBookmarks
  };
});
