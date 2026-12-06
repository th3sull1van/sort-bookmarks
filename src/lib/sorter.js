/**
 * BookmarkSorter - High-performance bookmark sorting engine for Google Chrome (Manifest V3)
 * Features Longest Increasing Subsequence (LIS) minimal move planning and DSU pattern.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BookmarkSorter = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Use Chrome interface language if available
  const uiLang = (typeof chrome !== 'undefined' && chrome.i18n && typeof chrome.i18n.getUILanguage === 'function')
    ? chrome.i18n.getUILanguage()
    : undefined;

  const collator = new Intl.Collator(uiLang, {
    numeric: true,
    sensitivity: 'base',
    ignorePunctuation: false
  });

  // Pre-compiled regular expression for fast host and path extraction without instantiating new URL()
  const URL_CLEAN_REGEX = /^(?:[a-z0-9+.-]+:\/\/)?(?:www\.)?([^\/?#]+)(.*)$/i;

  /**
   * Cleans URL string for natural domain-grouped sorting (removes scheme and www prefix)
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
   * Compares two bookmark nodes based on provided sort options (for direct calls and tests).
   */
  function compareBookmarks(a, b, options = {}) {
    const {
      sortBy = 'title',       // 'title' | 'url' | 'dateAdded'
      sortOrder = 'asc',      // 'asc' | 'desc'
      folderPosition = 'top'  // 'top' | 'bottom' | 'mixed'
    } = options;

    const isAFolder = !a.url;
    const isBFolder = !b.url;

    // Handle folder placement priorities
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
      const keyA = isAFolder ? (a.title || '').trim() : cleanUrlForSort(a.url);
      const keyB = isBFolder ? (b.title || '').trim() : cleanUrlForSort(b.url);
      comparison = collator.compare(keyA, keyB);
    } else if (sortBy === 'dateAdded') {
      const dateA = a.dateAdded || 0;
      const dateB = b.dateAdded || 0;
      comparison = dateA - dateB;
    }

    // Tie-break with title if primary criteria results in equality
    if (comparison === 0 && sortBy !== 'title') {
      const titleA = (a.title || '').trim();
      const titleB = (b.title || '').trim();
      comparison = collator.compare(titleA, titleB);
    }

    return sortOrder === 'desc' ? -comparison : comparison;
  }

  /**
   * Sorts a list of nodes in-memory using Decorate-Sort-Undecorate (DSU) pattern.
   * Precomputes normalized comparison keys in O(N) to eliminate repeated parsing overhead.
   */
  function sortNodeList(nodes, options = {}) {
    if (!nodes || nodes.length <= 1) return [...(nodes || [])];

    const {
      sortBy = 'title',
      sortOrder = 'asc',
      folderPosition = 'top'
    } = options;

    const isDesc = sortOrder === 'desc';

    // 1. Decorate: Precompute sort keys in a single O(N) pass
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

    // 2. Sort: Fast comparator over precomputed primitive keys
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

    // 3. Undecorate: Extract original nodes in sorted order
    return decorated.map(d => d.node);
  }

  /**
   * Retrieves the full list of folders in tree/list hierarchy with indentation for selection UI.
   */
  async function getFoldersList() {
    if (typeof chrome === 'undefined' || !chrome.bookmarks) {
      return [];
    }

    const tree = await chrome.bookmarks.getTree();
    const folderList = [];

    function traverse(node, depth = 0) {
      if (node.unmodifiable) {
        return;
      }

      if (node.id !== '0') {
        const isFolder = !node.url;
        if (isFolder) {
          let title = node.title;
          if (node.id === '1') {
            title = (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('optBookmarksBar')) || 'Bookmarks Bar';
            title = title.replace(/^📌\s*/, '');
          } else if (node.id === '2') {
            title = (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('optOtherBookmarks')) || 'Other Bookmarks';
            title = title.replace(/^📁\s*/, '');
          } else if (node.id === '3') {
            title = (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('optMobileBookmarks')) || 'Mobile Bookmarks';
            title = title.replace(/^📱\s*/, '');
          }

          folderList.push({
            id: node.id,
            title: title || (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('untitled')) || 'Untitled',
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
   * Counts the total number of folders and bookmarks within the selected scope.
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
   * Computes the minimal sequence of `move` operations to reorder the list,
   * preserving the Longest Increasing Subsequence (LIS) of already ordered items.
   */
  function computeOptimalMoves(currentIds, targetIds) {
    const n = targetIds.length;
    if (n <= 1) return [];

    const targetPos = new Map();
    for (let i = 0; i < n; i++) {
      targetPos.set(targetIds[i], i);
    }

    const seq = currentIds.map(id => targetPos.get(id));

    // LIS calculation via Patience Sorting in O(N log N)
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

    // Move only items outside the LIS, placing each relative to its predecessor in targetIds.
    // This guarantees strictly <= N - |LIS| moves and accounts for Chrome's same-parent
    // chrome.bookmarks.move() index semantics (when fromIdx < destIdx, Chrome evaluates index
    // before removal, requiring index = destIdx + 1).
    for (let i = 0; i < targetIds.length; i++) {
      const targetId = targetIds[i];
      if (lisSet.has(targetId)) continue;

      const fromIdx = simulatedIds.indexOf(targetId);
      if (fromIdx === -1) continue;

      simulatedIds.splice(fromIdx, 1);
      const destIdx = i === 0 ? 0 : simulatedIds.indexOf(targetIds[i - 1]) + 1;
      simulatedIds.splice(destIdx, 0, targetId);

      if (fromIdx !== destIdx) {
        const chromeIndex = fromIdx < destIdx ? destIdx + 1 : destIdx;
        moves.push({ id: targetId, index: chromeIndex });
      }
    }

    return moves;
  }

  /**
   * Executes bookmark sorting within a specific Chrome bookmark folder.
   * Minimizes Chrome API calls using LIS minimal move planning.
   */
  async function sortFolder(folderId, options, stats = { moved: 0, foldersSorted: 0 }) {
    if (typeof chrome === 'undefined' || !chrome.bookmarks) {
      return stats;
    }

    const children = await chrome.bookmarks.getChildren(folderId);
    if (!children || children.length <= 1) {
      if (options.recursive && children && children.length === 1 && !children[0].url && !children[0].unmodifiable) {
        await sortFolder(children[0].id, options, stats);
      }
      return stats;
    }

    // Skip folders containing unmodifiable (managed) items to avoid Chrome API errors
    if (children.some(c => c.unmodifiable)) {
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
        if (!item.url && !item.unmodifiable) {
          await sortFolder(item.id, options, stats);
        }
      }
    }

    return stats;
  }

  /**
   * Primary entry point for bookmark sorting with progress callback support.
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
      foldersSorted: 0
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
      const msg = (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('btnSorting')) || 'Starting sort...';
      onProgress({ status: 'started', message: msg });
    }

    for (const folder of targetFolders) {
      if (!folder.url && !folder.unmodifiable) {
        if (onProgress) {
          const folderName = folder.title || 'Folder';
          const msg = (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('statusProcessing', [folderName])) || `Organizing "${folderName}"...`;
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
          `Completed! ${stats.foldersSorted} folder(s) checked and ${stats.moved} item(s) reorganized.`;
      } else {
        msg = (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage('statusAlreadySorted')) ||
          'All set! The bookmarks in this scope are already perfectly sorted.';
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
