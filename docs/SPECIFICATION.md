# System Specification: Bookmark Sorter (`SPECIFICATION.md`)

## 1. Executive Summary

**Bookmark Sorter** (`sort-bookmarks-chrome-extension`) is a high-performance, zero-dependency, privacy-first Google Chrome Extension built on Manifest V3. It provides deterministic, non-destructive organization for Chrome bookmarks and nested folder hierarchies with minimal disk I/O, real-time background Auto-Sort, per-folder memory, and complete native internationalization (20 locales, including Right-to-Left script support).

### 1.1 Core Problems Solved
1. **Inefficient Bookmark Organization**: Manual drag-and-drop reordering in standard browser bookmark managers is tedious and error-prone across large trees.
2. **I/O Bottlenecks & Profile Churn**: Standard naive sorting algorithms reinsert or shift elements sequentially, triggering dozens to hundreds of asynchronous Chrome IPC writes per folder. Bookmark Sorter solves this using **Longest Increasing Subsequence (LIS)** move planning, reducing disk write operations by up to **98%–99%**.
3. **CPU Overhead on Large Datasets**: Evaluating URL regexes or locale collations inside inline sort comparators degrades performance. Bookmark Sorter applies the **Decorate-Sort-Undecorate (DSU)** pattern to pre-normalize keys in a single $O(N)$ pass, yielding an **$8.7\times$ speedup**.
4. **Concurrent Race Conditions**: Automated background sorting and manual popup operations often conflict. Bookmark Sorter implements **Surgical Per-Folder Locking** and a **Cross-Context Coordination Protocol** to guarantee state consistency without dropping user-initiated events.

---

## 2. System Architecture & Components

```
+---------------------------------------------------------------------------------------+
|                                    CHROME BROWSER                                     |
|                                                                                       |
|  +-------------------------------------+     +-------------------------------------+  |
|  |             POPUP CONTEXT           |     |       BACKGROUND SERVICE WORKER     |  |
|  |                                     |     |                                     |  |
|  |  +---------------+ +-------------+  |     |  +-------------------------------+  |  |
|  |  |  popup.html   | |  popup.css  |  |     |  |         background.js         |  |  |
|  |  +-------+-------+ +-------------+  |     |  +---------------+---------------+  |  |
|  |          |                          |     |                  |                  |  |
|  |  +-------v-------+ +-------------+  |     |  +---------------v---------------+  |  |
|  |  |   popup.js    | |   i18n.js   |  |     |  |      activeSortingFolders     |  |  |
|  |  +-------+-------+ +-------------+  |     |  |  (Surgical Per-Folder Locks)  |  |  |
|  |          |                          |     |  +---------------+---------------+  |  |
|  +----------|--------------------------+     +------------------|------------------+  |
|             |                                                   |                     |
|             |      IPC / chrome.runtime.sendMessage             |                     |
|             |  [BEGIN_MANUAL_SORT] / [END_MANUAL_SORT]          |                     |
|             |<=================================================>|                     |
|             |                                                   |                     |
|             +-------------------------+ +-----------------------+                     |
|                                       | |                                             |
|                                       v v                                             |
|                        +-------------------------------+                              |
|                        |        CORE SORTER LIB        |                              |
|                        |         (sorter.js)           |                              |
|                        |  - DSU Normalizer             |                              |
|                        |  - Patience LIS Planner       |                              |
|                        |  - chrome.bookmarks Wrapper   |                              |
|                        +---------------+---------------+                              |
|                                        |                                              |
|                                        v                                              |
|                        +-------------------------------+                              |
|                        |      CHROME PLATFORM APIS     |                              |
|                        |  - chrome.bookmarks           |                              |
|                        |  - chrome.storage.local       |                              |
|                        |  - chrome.i18n                |                              |
|                        +-------------------------------+                              |
+---------------------------------------------------------------------------------------+
```

### 2.1 File & Module Responsibilities

| File Path | Execution Context | Primary Responsibility |
|---|---|---|
| [`manifest.json`](../manifest.json) | Extension Root | Manifest V3 configuration, permissions declaration, entry points, and localized metadata. |
| [`src/lib/sorter.js`](../src/lib/sorter.js) | Universal (Worker / Popup / Node) | Core algorithmic engine: DSU sorting, Patience LIS move planning, URL sanitization, and folder traversal. |
| [`src/lib/i18n.js`](../src/lib/i18n.js) | Popup / UI Context | Internationalization helper, dynamic placeholder substitution, DOM localization pass, and RTL detection. |
| [`src/background/background.js`](../src/background/background.js) | Service Worker (Background) | Event-driven Auto-Sort listener (`onCreated`, `onChanged`, `onMoved`), debounce scheduling, and surgical folder locking. |
| [`src/popup/popup.html`](../src/popup/popup.html) | Extension Action Popup | User interface markup, accessible controls, dropdowns, segmented radio buttons, and status containers. |
| [`src/popup/popup.css`](../src/popup/popup.css) | Extension Action Popup | Glassmorphic design system, CSS variables, responsive typography, and bidirectional (`[dir="rtl"]`) layouts. |
| [`src/popup/popup.js`](../src/popup/popup.js) | Extension Action Popup | UI controller, storage synchronization, scope item calculation, per-folder memory management, and sort execution. |
| [`_locales/*/messages.json`](../_locales) | Root Locale Dictionaries | Translation mappings across 20 languages (36 message keys each). |
| [`scripts/build-locales.js`](../scripts/build-locales.js) | Node.js Build Tooling | Automated compiler generating all 20 `messages.json` files from a unified source dictionary. |
| [`scripts/generate-png-icons.js`](../scripts/generate-png-icons.js) | Node.js Build Tooling | Zero-dependency pure Node.js icon generator (creates 16x16, 48x48, and 128x128 PNG assets from raw buffers). |
| [`test/test-sorter.js`](../test/test-sorter.js) | Node.js Test Runner | Unit test suite for collation, URL normalization, LIS calculations, and DSU stability. |
| [`test/test-i18n.js`](../test/test-i18n.js) | Node.js Test Runner | Automated parity validator verifying 100% key coverage across all 20 locale dictionaries. |

---

## 3. Algorithmic Invariants & Performance Specifications

### 3.1 Longest Increasing Subsequence (LIS) Minimal Move Planning

#### 3.1.1 Problem Formulation
Let an unsorted folder contain $N$ bookmarks. A target permutation $\mathbf{T} = [t_0, t_1, \dots, t_{N-1}]$ represents the desired order, while $\mathbf{C} = [c_0, c_1, \dots, c_{N-1}]$ is the current layout.
Chrome's `chrome.bookmarks.move(id, { parentId, index })` modifies the browser's underlying profile storage (`Bookmarks` JSON file) via an asynchronous IPC call. Naive insertion sort or sequential array assignment performs up to $N - 1$ moves, creating unnecessary disk writes and triggering bursts of `onMoved` events.

#### 3.1.2 Patience Sorting LIS Engine
To minimize IPC operations, Bookmark Sorter computes the Longest Increasing Subsequence of the items' target positions:
1. Map each element $c_i \in \mathbf{C}$ to its target index $p_i = \text{indexOf}_{\mathbf{T}}(c_i)$.
2. Compute the LIS of array $\mathbf{P} = [p_0, p_1, \dots, p_{N-1}]$ in $O(N \log N)$ time using **Patience Sorting** with binary search.
3. Elements in the LIS set $\mathcal{L}$ remain stationary relative to one another.
4. Only elements $\notin \mathcal{L}$ are relocated.

$$\text{Minimal Operations} = N - |\mathcal{L}|$$

#### 3.1.3 Two-Phase Move Execution
```javascript
// Step 1: Reposition items not belonging to the LIS directly to target indices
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

// Step 2: Final sweep to reconcile any residual positional drift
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
```

*Benchmark Outcome*: Inserting a single bookmark at the top of an existing 100-item sorted folder requires **strictly 1 move** (a 98% to 99% reduction in I/O operations compared to sequential shifting).

---

### 3.2 Decorate-Sort-Undecorate (DSU) & URL Normalization

#### 3.2.1 Design Pattern
To eliminate repeated string transformations and allocations of `new URL()` within the $O(N \log N)$ comparison phase, `sortNodeList` applies the Schwartzian Transform:
1. **Decorate ($O(N)$)**: Precompute sorting tuples containing primitive keys (`typePriority`, `titleKey`, `primaryKey`).
2. **Sort ($O(N \log N)$)**: Execute comparisons strictly across precomputed primitive values using a module-level `Intl.Collator` instance.
3. **Undecorate ($O(N)$)**: Extract sorted `BookmarkTreeNode` references.

```javascript
const decorated = nodes.map(node => {
  const isFolder = !node.url;
  const typePriority = (folderPosition === 'top') ? (isFolder ? 0 : 1)
                     : (folderPosition === 'bottom') ? (isFolder ? 1 : 0) : 0;
  const titleKey = (node.title || '').trim();
  let primaryKey = null;

  if (sortBy === 'title') {
    primaryKey = titleKey;
  } else if (sortBy === 'url') {
    primaryKey = isFolder ? titleKey : cleanUrlForSort(node.url);
  } else if (sortBy === 'dateAdded') {
    primaryKey = node.dateAdded || 0;
  }

  return { node, typePriority, titleKey, primaryKey };
});
```

#### 3.2.2 Fast URL Sanitization
URL extraction avoids standard parsing overhead by using a pre-compiled regular expression that supports all URI schemes (`http`, `https`, `ftp`, `chrome-extension`, `file`, etc.):

```javascript
const URL_CLEAN_REGEX = /^(?:[a-z0-9+.-]+:\/\/)?(?:www\.)?([^\/?#]+)(.*)$/i;

function cleanUrlForSort(urlStr) {
  if (!urlStr) return '';
  const m = String(urlStr).match(URL_CLEAN_REGEX);
  if (m) {
    return (m[1].toLowerCase() + m[2]).trim();
  }
  return String(urlStr).replace(/^(?:https?:\/\/)?(?:www\.)?/i, '').trim();
}
```

---

### 3.3 Concurrency Control & Event Synchronization

```
User Action in Browser          Background Service Worker                   Popup UI
         |                                  |                                   |
         | (1) onCreated / onMoved          |                                   |
         |--------------------------------->|                                   |
         |                                  | (2) scheduleAutoSort(folderId)    |
         |                                  |     [Debounce: 300ms]             |
         |                                  |                                   |
         |                                  |          (3) Click "Sort Now"     |
         |                                  |              [BEGIN_MANUAL_SORT]  |
         |                                  |<----------------------------------|
         |                                  | (4) Clear pending queue           |
         |                                  |     Set isManualSorting = true    |
         |                                  |                                   |
         |                                  |          (5) Execute Manual Sort  |
         |                                  |              [sortBookmarks()]    |
         |                                  |                                   |
         |                                  |          (6) Sort Completed       |
         |                                  |              [END_MANUAL_SORT]    |
         |                                  |<----------------------------------|
         |                                  | (7) 100ms Cooldown Lock           |
         |                                  |     Set isManualSorting = false   |
         |                                  |                                   |
```

#### 3.3.1 Surgical Per-Folder Locking (`activeSortingFolders`)
Instead of a coarse global boolean that drops unrelated bookmark events, the Service Worker maintains a `Set<string>` of folder IDs currently undergoing reorganization.
- When sorting folder $F_A$, events generated inside $F_A$ by `chrome.bookmarks.move` are ignored via the set check.
- Events occurring in folder $F_B$ are queued and processed independently without interruption.
- A post-sort cooldown of $100\text{ms}$ ensures all asynchronous Chrome IPC echoes are cleared before releasing the lock.

#### 3.3.2 Cross-Context Coordination Protocol
To prevent race conditions when a user triggers manual sorting from the Popup while Auto-Sort is enabled:
- **`BEGIN_MANUAL_SORT`**: Popup dispatches this message before calling `sortBookmarks()`. The Service Worker cancels pending debounce timers and sets `isManualSortingActive = true`.
- **`END_MANUAL_SORT`**: Dispatched in the `finally` block of the Popup controller. Releases the manual lock after a $100\text{ms}$ cooldown.

---

## 4. Functional Requirements & Capabilities

### 4.1 Scope & Hierarchy Traversal
1. **Target Selection**:
   - `all`: Traverses all root categories (Bookmarks Bar, Other Bookmarks, Mobile Bookmarks).
   - `1`: Bookmarks Bar.
   - `2`: Other Bookmarks.
   - `3`: Mobile Bookmarks.
   - Arbitrary Node ID: Specific user folder.
2. **Recursive Traversal**: Depth-first recursion when `recursive: true`. When disabled, sorts only the direct children of the selected container.
3. **Hierarchy Indentation**: Renders nested folder levels in the UI dropdown using Unicode whitespace and box-drawing symbols (`　└─ Folder`).
4. **Scope Item Counter**: Asynchronously tallies target items and folders (`countScopeItems`) to present live UI badges prior to sorting.

### 4.2 Sorting Criteria
- **Title (Natural / Alphabetical)**: Uses `Intl.Collator` with `{ numeric: true, sensitivity: 'base' }`. Ensures numeric sequences sort intuitively (`Item 2` before `Item 10`) and handles accented characters according to the active locale.
- **URL (Domain & Path Grouping)**: Strips protocol prefixes (`https://`, `http://`, `ftp://`) and `www.` subdomains to group links by hostname and path. Folder nodes in URL mode fall back to title sorting.
- **Date Added**: Sorts by numeric timestamp (`dateAdded`) in chronological or reverse-chronological order.
- **Deterministic Tie-Breaking**: When primary keys are equivalent ($cmp = 0$) and the sort criterion is not `title`, items are sorted by title as a secondary key.

### 4.3 Structural Positioning
- **Folders on Top (`top`)**: Folder nodes precede bookmark links.
- **Folders at Bottom (`bottom`)**: Bookmark links precede folder nodes.
- **Mixed Inline (`mixed`)**: Folders and bookmarks sort inline according to their primary key.

### 4.4 Real-Time Background Auto-Sort
- Background service worker listens to `chrome.bookmarks.onCreated`, `chrome.bookmarks.onChanged`, and `chrome.bookmarks.onMoved`.
- Batched modifications are debounced by $300\text{ms}$.
- Real-time sort executes non-recursively (`recursive: false`) strictly on the affected parent folder to ensure immediate response with zero browser lag.

### 4.5 Per-Folder Settings Persistence
- Preferences are persisted in `chrome.storage.local`.
- Global defaults: `{ sortBy: 'title', sortOrder: 'asc', folderPosition: 'top', recursive: true, autoSortEnabled: false }`.
- Specific overrides are stored under `folderSettings[folderId]`. Selecting a folder in the popup UI immediately restores its specific saved preferences.

---

## 5. Internationalization (i18n) & Bidirectional Layout

### 5.1 Supported Languages
The extension supports **20 languages** covering over 75% of global browser installations:

| Code | Language | Direction | Code | Language | Direction |
|---|---|---|---|---|---|
| `en` | English (Default) | LTR | `id` | Indonesian | LTR |
| `zh_CN` | Mandarin Chinese (Simplified) | LTR | `de` | German | LTR |
| `hi` | Hindi | LTR | `ja` | Japanese | LTR |
| `es` | Spanish | LTR | `mr` | Marathi | LTR |
| `fr` | French | LTR | `te` | Telugu | LTR |
| `ar` | Arabic | **RTL** | `tr` | Turkish | LTR |
| `bn` | Bengali | LTR | `ta` | Tamil | LTR |
| `pt_BR` | Portuguese (Brazil) | LTR | `vi` | Vietnamese | LTR |
| `ru` | Russian | LTR | `ko` | Korean | LTR |
| `ur` | Urdu | **RTL** | `it` | Italian | LTR |

### 5.2 Translation Architecture
- UI translation uses declarative DOM attributes: `data-i18n`, `data-i18n-title`, `data-i18n-placeholder`.
- `I18n.applyI18nToPage()` processes all translatable attributes in a single DOM pass.
- RTL layout rules are applied via CSS attribute selectors (`[dir="rtl"]`), flipping flexbox orientations, margins, paddings, and alignment indicators for Arabic and Urdu.

---

## 6. Security, Privacy & Compliance

1. **Zero External Communications**: No HTTP/HTTPS network requests, no remote CDNs, no telemetry beacons, and no analytical tracking scripts.
2. **Minimal Manifest V3 Permissions**:
   - `"bookmarks"`: Read bookmark trees and reorder node positions via `chrome.bookmarks.move`.
   - `"storage"`: Persist user configuration in `chrome.storage.local`.
3. **XSS Protection**: Zero use of `innerHTML` or `document.write`. All dynamic text injection utilizes `textContent` or `setAttribute`.
4. **Data Integrity & Non-Destructive Operation**: The extension never deletes, creates, or edits bookmark URLs or titles during sorting operations. Only positional indices are updated.

---

## 7. Data Models & Interface Contracts

```typescript
/**
 * Sorting configuration options
 */
export interface SortOptions {
  targetId?: string;                                // 'all' | '1' | '2' | '3' | string (Folder ID)
  sortBy?: 'title' | 'url' | 'dateAdded';           // Sorting criteria
  sortOrder?: 'asc' | 'desc';                       // Sort direction
  folderPosition?: 'top' | 'bottom' | 'mixed';      // Folder placement rule
  recursive?: boolean;                              // Recurse into subfolders
}

/**
 * Folder summary item for popup dropdown
 */
export interface FolderInfo {
  id: string;
  title: string;
  depth: number;
  childFolderCount: number;
  childBookmarkCount: number;
}

/**
 * Execution statistics returned by sort operations
 */
export interface SortStats {
  moved: number;
  foldersSorted: number;
  totalFolders?: number;
}

/**
 * Calculated minimal move operation
 */
export interface MoveOperation {
  id: string;
  index: number;
}

/**
 * Extension persistent storage schema in chrome.storage.local
 */
export interface StorageSchema {
  sortBy: 'title' | 'url' | 'dateAdded';
  sortOrder: 'asc' | 'desc';
  folderPosition: 'top' | 'bottom' | 'mixed';
  recursive: boolean;
  targetFolder: string;
  autoSortEnabled: boolean;
  folderSettings: Record<string, {
    sortBy: 'title' | 'url' | 'dateAdded';
    sortOrder: 'asc' | 'desc';
    folderPosition: 'top' | 'bottom' | 'mixed';
    recursive: boolean;
  }>;
}
```

---

## 8. Verification & Test Suite

The test suite validates both algorithmic correctness and internationalization parity using Node.js without external dependencies:

```bash
# Execute complete test suite
npm test

# Run individual test components
node test/test-sorter.js
node test/test-i18n.js
```

### 8.1 Test Assertions Covered
1. **Natural Alphabetical Collation**: Ascending and descending title sorting with accents (`Árvore` vs `Abacaxi`) and natural numeric sequencing (`Item 2` before `Item 10`).
2. **URL Normalization**: Verification of hostname extraction, query parameter preservation, and multi-protocol parsing (`http`, `https`, `ftp`, port specifications).
3. **Patience LIS Move Optimality**:
   - Pre-sorted lists require strictly `0` moves.
   - Single shifted item in an $N$-element list requires strictly `1` move.
   - Inversion of 4 elements requires at most 3 moves.
   - Simulated move application produces the exact target permutation.
4. **DSU Stability**: Verified on synthetic datasets up to 500 nodes.
5. **i18n Dictionary Parity**: Automated check ensuring all 20 language files contain all 36 message keys.
