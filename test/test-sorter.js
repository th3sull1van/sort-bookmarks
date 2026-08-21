// test/test-sorter.js
const assert = require('assert');
const BookmarkSorter = require('../scripts/sorter.js');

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

// 6. Minimal move planning (LIS) via computeOptimalMoves
console.log('\n--- Testing computeOptimalMoves (LIS) ---');
// 6.1 Already sorted list (0 moves)
const alreadySorted = ['A', 'B', 'C', 'D', 'E'];
const moves0 = BookmarkSorter.computeOptimalMoves(alreadySorted, alreadySorted);
assert.strictEqual(moves0.length, 0, 'Already sorted list must require strictly 0 moves');

// 6.2 Single item shifted to beginning (strictly 1 move required to end)
const initialSingle = ['E', 'A', 'B', 'C', 'D'];
const targetSingle = ['A', 'B', 'C', 'D', 'E'];
const moves1 = BookmarkSorter.computeOptimalMoves(initialSingle, targetSingle);
assert.strictEqual(moves1.length, 1, 'Single item shift must require strictly 1 move');
assert.deepStrictEqual(moves1[0], { id: 'E', index: 4 });

// 6.3 Reversed list
const initialRev = ['D', 'C', 'B', 'A'];
const targetRev = ['A', 'B', 'C', 'D'];
const movesRev = BookmarkSorter.computeOptimalMoves(initialRev, targetRev);
assert(movesRev.length <= 3, 'Inversion of 4 items must require at most 3 moves');

// Simulate move execution
let simList = [...initialRev];
for (const m of movesRev) {
  const fIdx = simList.indexOf(m.id);
  simList.splice(fIdx, 1);
  simList.splice(m.index, 0, m.id);
}
assert.deepStrictEqual(simList, targetRev, 'Simulated LIS moves must produce correct target order');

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

console.log('\n✅ All BookmarkSorter engine tests (LIS, DSU, URLs) passed successfully!');
