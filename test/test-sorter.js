// test/test-sorter.js
const assert = require('assert');
const BookmarkSorter = require('../scripts/sorter.js');

console.log('--- Testando BookmarkSorter ---');

// 1. Teste de ordenação por Título (A-Z) com suporte a acentos e números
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
console.log('Ordenação por Título (ASC):', titlesAsc);
assert.deepStrictEqual(titlesAsc, ['Abacaxi', 'Árvore', 'Item 2', 'Item 10', 'Zebra']);

// 2. Teste de ordenação por Título (Z-A)
const sortedTitleDesc = BookmarkSorter.sortNodeList(itemsTitle, {
  sortBy: 'title',
  sortOrder: 'desc',
  folderPosition: 'top'
});
const titlesDesc = sortedTitleDesc.map(i => i.title);
console.log('Ordenação por Título (DESC):', titlesDesc);
assert.deepStrictEqual(titlesDesc, ['Zebra', 'Item 10', 'Item 2', 'Árvore', 'Abacaxi']);

// 3. Teste de ordenação por URL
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
console.log('Ordenação por URL (ASC):', urlsAsc);
assert.deepStrictEqual(urlsAsc, ['Apple', 'Bing', 'Google', 'Yahoo']);

// 4. Teste de ordenação por Data de Adição
const itemsDate = [
  { id: '1', title: 'Criado Ontem', url: 'https://site.com/1', dateAdded: 1000 },
  { id: '2', title: 'Criado Hoje', url: 'https://site.com/2', dateAdded: 3000 },
  { id: '3', title: 'Criado Anteontem', url: 'https://site.com/3', dateAdded: 500 }
];

const sortedDateDesc = BookmarkSorter.sortNodeList(itemsDate, {
  sortBy: 'dateAdded',
  sortOrder: 'desc',
  folderPosition: 'top'
});
const datesDesc = sortedDateDesc.map(i => i.title);
console.log('Ordenação por Data (Mais recente primeiro):', datesDesc);
assert.deepStrictEqual(datesDesc, ['Criado Hoje', 'Criado Ontem', 'Criado Anteontem']);

// 5. Teste de posicionamento de Pastas (Folders Top, Folders Bottom, Mixed)
const itemsMixed = [
  { id: '1', title: 'Link B', url: 'https://b.com' },
  { id: '2', title: 'Pasta Z' }, // pasta sem url
  { id: '3', title: 'Link A', url: 'https://a.com' },
  { id: '4', title: 'Pasta A' }  // pasta sem url
];

const foldersTop = BookmarkSorter.sortNodeList(itemsMixed, {
  sortBy: 'title',
  sortOrder: 'asc',
  folderPosition: 'top'
}).map(i => i.title);
console.log('Pastas no Topo:', foldersTop);
assert.deepStrictEqual(foldersTop, ['Pasta A', 'Pasta Z', 'Link A', 'Link B']);

const foldersBottom = BookmarkSorter.sortNodeList(itemsMixed, {
  sortBy: 'title',
  sortOrder: 'asc',
  folderPosition: 'bottom'
}).map(i => i.title);
console.log('Pastas no Fim:', foldersBottom);
assert.deepStrictEqual(foldersBottom, ['Link A', 'Link B', 'Pasta A', 'Pasta Z']);

const foldersMixed = BookmarkSorter.sortNodeList(itemsMixed, {
  sortBy: 'title',
  sortOrder: 'asc',
  folderPosition: 'mixed'
}).map(i => i.title);
console.log('Pastas Misturadas:', foldersMixed);
assert.deepStrictEqual(foldersMixed, ['Link A', 'Link B', 'Pasta A', 'Pasta Z']);

console.log('\n✅ Todos os testes do motor de ordenação passaram com sucesso!');
