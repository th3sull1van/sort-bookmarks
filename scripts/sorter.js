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

  // Usar idioma da interface do Chrome se disponível
  const uiLang = (typeof chrome !== 'undefined' && chrome.i18n && typeof chrome.i18n.getUILanguage === 'function')
    ? chrome.i18n.getUILanguage()
    : undefined;

  const collator = new Intl.Collator(uiLang, {
    numeric: true,
    sensitivity: 'base',
    ignorePunctuation: false
  });

  // Expressão regular pré-compilada para extração rápida de host e caminho sem instanciar new URL()
  const URL_CLEAN_REGEX = /^(?:[a-z0-9+.-]+:\/\/)?(?:www\.)?([^\/?#]+)(.*)$/i;

  /**
   * Limpa a URL para ordenação natural (remove protocolo e www para agrupar por domínio)
   */
  function cleanUrlForSort(urlStr) {
    if (!urlStr) return '';
    const m = String(urlStr).match(URL_CLEAN_REGEX);
    if (m) {
      return (m[1].toLowerCase() + m[2]).trim();
    }
    return String(urlStr).replace(/^(?:https?:\/\/)?(?:www\.)?/i, '').trim();
  }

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
   * Ordena uma lista de nós em memória utilizando DSU (Decorate-Sort-Undecorate)
   * Pré-calcula chaves em O(N) para evitar parsing repetido em loops de comparação.
   */
  function sortNodeList(nodes, options = {}) {
    if (!nodes || nodes.length <= 1) return [...(nodes || [])];

    const {
      sortBy = 'title',
      sortOrder = 'asc',
      folderPosition = 'top'
    } = options;

    const isDesc = sortOrder === 'desc';

    // 1. Decorate: Pré-computa chaves de ordenação em um único passo O(N)
    const decorated = nodes.map(node => {
      const isFolder = !node.url;
      let typePriority = 0;
      if (folderPosition === 'top') {
        typePriority = isFolder ? 0 : 1;
      } else if (folderPosition === 'bottom') {
        typePriority = isFolder ? 1 : 0;
      }

      const titleKey = (node.title || '').trim();
      let primaryKey = null;

      if (sortBy === 'title') {
        primaryKey = titleKey;
      } else if (sortBy === 'url') {
        primaryKey = isFolder ? titleKey : cleanUrlForSort(node.url);
      } else if (sortBy === 'dateAdded') {
        primaryKey = node.dateAdded || 0;
      }

      return {
        node,
        typePriority,
        titleKey,
        primaryKey
      };
    });

    // 2. Sort: Comparador otimizado sobre chaves pré-calculadas
    decorated.sort((a, b) => {
      if (a.typePriority !== b.typePriority) {
        return a.typePriority - b.typePriority;
      }

      let cmp = 0;
      if (sortBy === 'dateAdded') {
        cmp = a.primaryKey - b.primaryKey;
      } else {
        cmp = collator.compare(a.primaryKey, b.primaryKey);
      }

      if (cmp === 0 && sortBy !== 'title') {
        cmp = collator.compare(a.titleKey, b.titleKey);
      }

      return isDesc ? -cmp : cmp;
    });

    // 3. Undecorate: Retorna os nós ordenados
    return decorated.map(d => d.node);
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
   * Calcula o menor conjunto de operações `move` necessárias para reordenar a lista,
   * preservando a Longest Increasing Subsequence (LIS) de itens já alinhados.
   */
  function computeOptimalMoves(currentIds, targetIds) {
    const n = targetIds.length;
    if (n <= 1) return [];

    const targetPos = new Map();
    for (let i = 0; i < n; i++) {
      targetPos.set(targetIds[i], i);
    }

    const seq = currentIds.map(id => targetPos.get(id));

    // LIS via Patience Sorting em O(N log N)
    const tails = [];
    const tailIndices = [];
    const prev = new Array(n).fill(-1);

    for (let i = 0; i < n; i++) {
      const x = seq[i];
      let l = 0, r = tails.length;
      while (l < r) {
        const mid = (l + r) >> 1;
        if (tails[mid] < x) l = mid + 1;
        else r = mid;
      }
      tails[l] = x;
      tailIndices[l] = i;
      if (l > 0) prev[i] = tailIndices[l - 1];
    }

    const lisSet = new Set();
    let curr = tailIndices[tails.length - 1];
    while (curr !== -1 && curr !== undefined) {
      lisSet.add(currentIds[curr]);
      curr = prev[curr];
    }

    const simulatedIds = [...currentIds];
    const moves = [];

    // Passo 1: Move apenas itens fora da LIS para o destino correto
    for (let i = 0; i < targetIds.length; i++) {
      const targetId = targetIds[i];
      if (simulatedIds[i] !== targetId && !lisSet.has(targetId)) {
        const fromIdx = simulatedIds.indexOf(targetId);
        if (fromIdx !== -1) {
          simulatedIds.splice(fromIdx, 1);
          simulatedIds.splice(i, 0, targetId);
          moves.push({ id: targetId, index: i });
        }
      }
    }

    // Passo 2: Varredura de segurança para qualquer deslocamento residual
    for (let i = 0; i < targetIds.length; i++) {
      const targetId = targetIds[i];
      if (simulatedIds[i] !== targetId) {
        const fromIdx = simulatedIds.indexOf(targetId);
        if (fromIdx !== -1) {
          simulatedIds.splice(fromIdx, 1);
          simulatedIds.splice(i, 0, targetId);
          moves.push({ id: targetId, index: i });
        }
      }
    }

    return moves;
  }

  /**
   * Executa a ordenação em uma pasta específica do Chrome Bookmarks.
   * Minimiza chamadas de API aplicando algoritmo de menor movimentação (LIS).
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
    const currentIds = children.map(c => c.id);
    const targetIds = sorted.map(s => s.id);

    const moves = computeOptimalMoves(currentIds, targetIds);
    for (const move of moves) {
      await chrome.bookmarks.move(move.id, {
        parentId: folderId,
        index: move.index
      });
      stats.moved++;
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
    computeOptimalMoves,
    getFoldersList,
    countScopeItems,
    sortFolder,
    sortBookmarks
  };
});
