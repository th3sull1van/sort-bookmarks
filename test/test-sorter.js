// test/test-sorter.js
const assert = require('assert');
const BookmarkSorter = require('../src/lib/sorter.js');

console.log('--- Testing BookmarkSorter Engine ---');

// 1. Sort by Title (A-Z) with accents and numeric support
const itemsTitle = [
  { id: '1', title: 'Zebra', url: 'https://zebra.com' },
  { id: '2', title: 'Árvore', url: 'https://arvore.com' },
  { id: '3', title: 'Abacaxi', url: 'https://abacaxi.com' },
  { id: '4', title: 'Item 10', url: 'https://item10.com' },
  { id: '5', title: 'Item 2', url: 'https://item2.com' }
];

const sortedTitleAsc = BookmarkSorter.sortNodeList(itemsTitle, {
  sortBy: 'title',
  sortOrder: 'asc',
  folderPosition: 'top'
});

const titlesAsc = sortedTitleAsc.map(i => i.title);
console.log('Sort by Title (ASC):', titlesAsc);
assert.deepStrictEqual(titlesAsc, ['Abacaxi', 'Árvore', 'Item 2', 'Item 10', 'Zebra']);

// 2. Sort by Title (Z-A)
const sortedTitleDesc = BookmarkSorter.sortNodeList(itemsTitle, {
  sortBy: 'title',
  sortOrder: 'desc',
  folderPosition: 'top'
});
const titlesDesc = sortedTitleDesc.map(i => i.title);
console.log('Sort by Title (DESC):', titlesDesc);
assert.deepStrictEqual(titlesDesc, ['Zebra', 'Item 10', 'Item 2', 'Árvore', 'Abacaxi']);

// 3. Sort by URL
const itemsUrl = [
  { id: '1', title: 'Yahoo', url: 'https://www.yahoo.com/news' },
  { id: '2', title: 'Apple', url: 'https://apple.com/mac' },
  { id: '3', title: 'Google', url: 'https://google.com/search' },
  { id: '4', title: 'Bing', url: 'http://bing.com' }
];

const sortedUrl = BookmarkSorter.sortNodeList(itemsUrl, {
  sortBy: 'url',
  sortOrder: 'asc',
  folderPosition: 'top'
});
const urlsAsc = sortedUrl.map(i => i.title);
console.log('Sort by URL (ASC):', urlsAsc);
assert.deepStrictEqual(urlsAsc, ['Apple', 'Bing', 'Google', 'Yahoo']);

// 4. Sort by Date Added
const itemsDate = [
  { id: '1', title: 'Created Yesterday', url: 'https://site.com/1', dateAdded: 1000 },
  { id: '2', title: 'Created Today', url: 'https://site.com/2', dateAdded: 3000 },
  { id: '3', title: 'Created Before Yesterday', url: 'https://site.com/3', dateAdded: 500 }
];

const sortedDateDesc = BookmarkSorter.sortNodeList(itemsDate, {
  sortBy: 'dateAdded',
  sortOrder: 'desc',
  folderPosition: 'top'
});
const datesDesc = sortedDateDesc.map(i => i.title);
console.log('Sort by Date (Newest first):', datesDesc);
assert.deepStrictEqual(datesDesc, ['Created Today', 'Created Yesterday', 'Created Before Yesterday']);

// 5. Folder Positioning (Folders Top, Folders Bottom, Mixed)
const itemsMixed = [
  { id: '1', title: 'Link B', url: 'https://b.com' },
  { id: '2', title: 'Folder Z' }, // folder without url
  { id: '3', title: 'Link A', url: 'https://a.com' },
  { id: '4', title: 'Folder A' }  // folder without url
];

const foldersTop = BookmarkSorter.sortNodeList(itemsMixed, {
  sortBy: 'title',
  sortOrder: 'asc',
  folderPosition: 'top'
}).map(i => i.title);
console.log('Folders on Top:', foldersTop);
assert.deepStrictEqual(foldersTop, ['Folder A', 'Folder Z', 'Link A', 'Link B']);

const foldersBottom = BookmarkSorter.sortNodeList(itemsMixed, {
  sortBy: 'title',
  sortOrder: 'asc',
  folderPosition: 'bottom'
}).map(i => i.title);
console.log('Folders at Bottom:', foldersBottom);
assert.deepStrictEqual(foldersBottom, ['Link A', 'Link B', 'Folder A', 'Folder Z']);

const foldersMixed = BookmarkSorter.sortNodeList(itemsMixed, {
  sortBy: 'title',
  sortOrder: 'asc',
  folderPosition: 'mixed'
}).map(i => i.title);
console.log('Folders Mixed:', foldersMixed);
assert.deepStrictEqual(foldersMixed, ['Folder A', 'Folder Z', 'Link A', 'Link B']);

// Helper replicating Chromium's BookmarkModel::Move same-parent index semantics
function applyChromeMove(list, id, index) {
  const oldIdx = list.indexOf(id);
  assert(oldIdx !== -1, `Item ${id} must exist in list`);
  assert(index >= 0 && index <= list.length, `Chrome move index ${index} out of bounds for length ${list.length}`);
  list.splice(oldIdx, 1);
  const adjustedIdx = oldIdx < index ? index - 1 : index;
  list.splice(adjustedIdx, 0, id);
}

// 6. Minimal move planning (LIS) via computeOptimalMoves
console.log('\n--- Testing computeOptimalMoves (LIS + Chrome move semantics) ---');
// 6.1 Already sorted list (0 moves)
const alreadySorted = ['A', 'B', 'C', 'D', 'E'];
const moves0 = BookmarkSorter.computeOptimalMoves(alreadySorted, alreadySorted);
assert.strictEqual(moves0.length, 0, 'Already sorted list must require strictly 0 moves');

// 6.2 Single item shifted to beginning (strictly 1 move required to end, Chrome index = 5)
const initialSingle = ['E', 'A', 'B', 'C', 'D'];
const targetSingle = ['A', 'B', 'C', 'D', 'E'];
const moves1 = BookmarkSorter.computeOptimalMoves(initialSingle, targetSingle);
assert.strictEqual(moves1.length, 1, 'Single item shift must require strictly 1 move');
assert.deepStrictEqual(moves1[0], { id: 'E', index: 5 });
let simSingle = [...initialSingle];
applyChromeMove(simSingle, moves1[0].id, moves1[0].index);
assert.deepStrictEqual(simSingle, targetSingle, 'Single downward move must match Chrome semantics');

// 6.3 Single item shifted to end (strictly 1 move required to beginning, Chrome index = 0)
const initialEnd = ['B', 'C', 'D', 'E', 'A'];
const movesEnd = BookmarkSorter.computeOptimalMoves(initialEnd, targetSingle);
assert.strictEqual(movesEnd.length, 1, 'Single upward shift must require strictly 1 move');
assert.deepStrictEqual(movesEnd[0], { id: 'A', index: 0 });
let simEnd = [...initialEnd];
applyChromeMove(simEnd, movesEnd[0].id, movesEnd[0].index);
assert.deepStrictEqual(simEnd, targetSingle, 'Single upward move must match Chrome semantics');

// 6.4 Interleaved LIS edge case: strictly N - |LIS| = 5 - 3 = 2 moves
const initialInterleaved = ['A', 'D', 'B', 'E', 'C'];
const movesInterleaved = BookmarkSorter.computeOptimalMoves(initialInterleaved, targetSingle);
assert.strictEqual(movesInterleaved.length, 2, 'Interleaved list with LIS=3 must require strictly 2 moves');
let simInterleaved = [...initialInterleaved];
for (const m of movesInterleaved) {
  applyChromeMove(simInterleaved, m.id, m.index);
}
assert.deepStrictEqual(simInterleaved, targetSingle, 'Interleaved LIS moves must produce exact target order');

// 6.5 Reversed list
const initialRev = ['D', 'C', 'B', 'A'];
const targetRev = ['A', 'B', 'C', 'D'];
const movesRev = BookmarkSorter.computeOptimalMoves(initialRev, targetRev);
assert.strictEqual(movesRev.length, 3, 'Inversion of 4 items must require strictly 3 moves');

let simList = [...initialRev];
for (const m of movesRev) {
  applyChromeMove(simList, m.id, m.index);
}
assert.deepStrictEqual(simList, targetRev, 'Simulated Chrome LIS moves must produce correct target order');

// 6.6 Deterministic multi-permutation verification
const permTarget = Array.from({ length: 15 }, (_, i) => `id_${i}`);
let seed = 42;
function nextRand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0x100000000;
}
for (let trial = 0; trial < 50; trial++) {
  const perm = [...permTarget];
  for (let i = perm.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const trialMoves = BookmarkSorter.computeOptimalMoves(perm, permTarget);
  const sim = [...perm];
  for (const m of trialMoves) {
    applyChromeMove(sim, m.id, m.index);
  }
  assert.deepStrictEqual(sim, permTarget, `Trial ${trial} must converge to exact target order`);
}

// 6.7 compareBookmarks parity with sortNodeList (including url + mixed mode)
const mixedUrlItems = [
  { id: '1', title: 'Search', url: 'https://google.com/search' },
  { id: '2', title: 'GitHub' }, // folder
  { id: '3', title: 'Alpha', url: 'https://apple.com' }
];
const viaDsu = BookmarkSorter.sortNodeList(mixedUrlItems, { sortBy: 'url', sortOrder: 'asc', folderPosition: 'mixed' }).map(i => i.id);
const viaCmp = [...mixedUrlItems].sort((a, b) => BookmarkSorter.compareBookmarks(a, b, { sortBy: 'url', sortOrder: 'asc', folderPosition: 'mixed' })).map(i => i.id);
assert.deepStrictEqual(viaCmp, viaDsu, 'compareBookmarks must match sortNodeList in url + mixed mode');

// 7. Clean and sort complex URLs
console.log('\n--- Testing cleanUrlForSort with complex URLs ---');
assert.strictEqual(BookmarkSorter.cleanUrlForSort('https://www.google.com/search?q=test'), 'google.com/search?q=test');
assert.strictEqual(BookmarkSorter.cleanUrlForSort('http://github.com:8080/path#hash'), 'github.com:8080/path#hash');
assert.strictEqual(BookmarkSorter.cleanUrlForSort('ftp://ftp.is.co.za/rfc/rfc1808.txt'), 'ftp.is.co.za/rfc/rfc1808.txt');

// 8. Large dataset stability test with DSU (500 items)
console.log('\n--- Testing DSU stability with 500 nodes ---');
const largeList = [];
for (let i = 0; i < 500; i++) {
  largeList.push({
    id: String(i),
    title: `Item ${(500 - i).toString().padStart(3, '0')}`,
    url: `https://site${i % 20}.com/page/${i}`,
    dateAdded: 1000000 + i
  });
}
const sortedLarge = BookmarkSorter.sortNodeList(largeList, { sortBy: 'title', sortOrder: 'asc' });
assert.strictEqual(sortedLarge.length, 500);
assert.strictEqual(sortedLarge[0].title, 'Item 001');
assert.strictEqual(sortedLarge[499].title, 'Item 500');

// 9. Mocked chrome.bookmarks integration test (including unmodifiable managed folder guard)
(async () => {
  console.log('\n--- Testing sortFolder with mocked chrome.bookmarks API ---');
  const folders = {
    '10': [
      { id: 'c', title: 'Charlie', url: 'https://charlie.com' },
      { id: 'a', title: 'Alpha', url: 'https://alpha.com' },
      { id: 'b', title: 'Bravo', url: 'https://bravo.com' }
    ],
    '20': [
      { id: 'm2', title: 'Managed B', url: 'https://b.corp', unmodifiable: 'managed' },
      { id: 'm1', title: 'Managed A', url: 'https://a.corp', unmodifiable: 'managed' }
    ]
  };

  let moveCalls = 0;
  global.chrome = {
    bookmarks: {
      async getChildren(folderId) {
        return [...(folders[folderId] || [])];
      },
      async move(id, { parentId, index }) {
        moveCalls++;
        const list = folders[parentId];
        const ids = list.map(n => n.id);
        applyChromeMove(ids, id, index);
        const byId = new Map(list.map(n => [n.id, n]));
        folders[parentId] = ids.map(i => byId.get(i));
      }
    }
  };

  try {
    const statsNormal = await BookmarkSorter.sortFolder('10', { sortBy: 'title', sortOrder: 'asc', folderPosition: 'top', recursive: false });
    assert.deepStrictEqual(folders['10'].map(n => n.id), ['a', 'b', 'c']);
    assert.strictEqual(statsNormal.moved, 1, 'Moving Charlie to end must require strictly 1 Chrome API move');
    assert.strictEqual(moveCalls, 1);

    const statsManaged = await BookmarkSorter.sortFolder('20', { sortBy: 'title', sortOrder: 'asc', folderPosition: 'top', recursive: false });
    assert.strictEqual(statsManaged.moved, 0, 'Unmodifiable managed folder must be skipped without moves');
    assert.strictEqual(moveCalls, 1);
  } finally {
    delete global.chrome;
  }

  console.log('\n✅ All BookmarkSorter engine tests (LIS, DSU, URLs, Chrome API) passed successfully!');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
