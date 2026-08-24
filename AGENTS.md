# AGENTS.md — Engineering Guidelines, Architecture & Governance

This document establishes the architectural rules, performance invariants, security, sanitization protocols, and coding conventions for AI agents and developers working on the **Bookmark Sorter (Google Chrome Extension - Manifest V3)** repository.

---

## 1. Project Overview & Identity

- **Name**: Bookmark Sorter (`sort-bookmarks-chrome-extension`)
- **Platform**: Google Chrome Extension (Manifest V3)
- **Core Philosophy**: *Zero-Dependency*, *High-Performance*, *Privacy-First*, *Internationalized (20 Locales + RTL)*.
- **Objective**: Organize and sort Chrome bookmarks and folders with extreme speed, minimal surgical I/O, and real-time background Auto-Sort capability.
- **Language & Documentation Convention**: All core engineering guidelines, developer instructions, and `AGENTS.md` **MUST** be written in **English**. Public documentation is maintained in both English (`README.md`) and Brazilian Portuguese (`README_pt-BR.md`), with technical specifications formalized in `docs/SPECIFICATION.md`.

---

## 2. Architectural & Performance Invariants

When extending or modifying this codebase, **strictly preserve the following invariants**:

### 2.1. Surgical Reordering with LIS (Longest Increasing Subsequence)
- **Rule**: Never reorder bookmarks using naive sequential sweeps or greedy shifts that move elements unnecessarily.
- **Implementation**: Every index realignment in [`src/lib/sorter.js`](src/lib/sorter.js) must use `computeOptimalMoves()` powered by Patience Sorting ($O(N \log N)$ in-memory).
- **Rationale**: Each `chrome.bookmarks.move` call is an asynchronous IPC write operation directly modifying Chrome's profile disk file (`Bookmarks`). For a single item insertion at the top of a 100-item folder, the number of I/O operations must be **strictly 1** (a 98% to 99% I/O reduction compared to greedy shifting).

### 2.2. DSU (Decorate-Sort-Undecorate) Pattern & Pre-Compiled RegEx
- **Rule**: Never instantiate `new URL()` or execute string `.trim()` inside the comparator callback of `Array.prototype.sort()`.
- **Implementation**: Use the DSU pattern in `sortNodeList`:
  1. Precompute normalized sorting keys in $O(N)$ in a single forward pass.
  2. Compare lightweight tuples in $O(N \log N)$ using the pre-instantiated module-level `Intl.Collator`.
  3. Undecorate and unwrap the final array in $O(N)$.
- **Rationale**: Prevents allocating tens of thousands of transient URL objects and strings in the V8 young generation (Eden), speeding up CPU execution by $\approx 8.7\times$.

### 2.3. Surgical Per-Folder Locking in Service Worker
- **Rule**: Never use a coarse global boolean lock like `isInternalSorting = true` that ignores events from the entire browser.
- **Implementation**: Maintain `activeSortingFolders` (`Set<string>`) in [`src/background/background.js`](src/background/background.js) to track strictly the IDs of folders currently being sorted.
- **Rationale**: Ensures that user creation, renaming, or moving of bookmarks in other folders is never dropped or silenced while one folder is actively being sorted.

### 2.4. Cross-Context Coordination (Popup ↔ Service Worker)
- **Rule**: Every bulk manual sort initiated from the Popup must broadcast `BEGIN_MANUAL_SORT` before starting and `END_MANUAL_SORT` upon completion via `chrome.runtime.sendMessage()`.
- **Rationale**: Prevents race conditions, index drift, and conflicting concurrent Auto-Sort loops in the Background Service Worker while the Popup UI is actively reorganizing bookmarks.

---

## 3. Security, Privacy & Sanitization

### 3.1. Zero Telemetry & Zero Remote Calls
- The extension is 100% client-side and standalone.
- **Strict Prohibition**: Never introduce telemetry scripts, analytics trackers (e.g. Google Analytics), external HTTP requests, or remote scripts via CDN.

### 3.2. XSS Prevention & Safe DOM Manipulation
- **Rule**: Never insert bookmark titles, URLs, or localized strings using `innerHTML`, `outerHTML`, or `document.write`.
- **Implementation**: Always use `textContent`, `setAttribute`, or typed DOM manipulation (`document.createElement`).

### 3.3. URL Sanitization
- When cleaning URL strings for sorting or domain grouping, always use `cleanUrlForSort` with the pre-compiled `URL_CLEAN_REGEX`.
- The regular expression must support all standard URI schemes (`http`, `https`, `ftp`, `chrome-extension`, `file`, etc.) without throwing or failing on non-standard ports, query parameters, or fragments.

### 3.4. Principle of Least Privilege
- Manifest permissions in `manifest.json` must remain restricted to:
  - `"bookmarks"`: Read bookmark trees and reorder node positions.
  - `"storage"`: Persist user preferences and per-folder configuration.

---

## 4. Internationalization (i18n) & RTL Guidelines

- The extension officially supports **20 languages**:
  `en`, `zh_CN`, `hi`, `es`, `fr`, `ar`, `bn`, `pt_BR`, `ru`, `ur`, `id`, `de`, `ja`, `mr`, `te`, `tr`, `ta`, `vi`, `ko`, `it`.
- `ar` (Arabic) and `ur` (Urdu) are **RTL (Right-to-Left)**. All UI styles in [`src/popup/popup.css`](src/popup/popup.css) must have proper bidirectional rules (`[dir="rtl"]`).
- Any new translation key added to the interface must be registered across:
  1. [`scripts/build-locales.js`](scripts/build-locales.js)
  2. All 20 `_locales/*/messages.json` files (generated via `npm run build:locales`).
  3. Validated by the automated test suite `test/test-i18n.js`.

---

## 5. File Structure & Responsibilities

```
sort-bookmarks/
├── _locales/                  # 20 language translation dictionaries
├── docs/                      # Technical specifications & documentation
│   └── SPECIFICATION.md       # System technical specification & data contracts
├── src/                       # Extension source code, one folder per context
│   ├── background/
│   │   └── background.js      # Service Worker (Auto-Sort & cross-context coordination)
│   ├── lib/
│   │   ├── i18n.js            # Internationalization & text direction helper
│   │   └── sorter.js          # Core algorithmic engine (DSU, LIS, Chrome API)
│   └── popup/
│       ├── popup.html         # Interface layout & accessibility
│       ├── popup.css          # Theme styles, CSS variables & RTL rules
│       └── popup.js           # UI controller, state sync & per-folder memory
├── scripts/                   # Build tooling (Node.js, not shipped)
│   ├── build-locales.js       # Locale generation script (20 languages)
│   └── generate-png-icons.js  # Zero-dependency PNG icon generator
├── assets/icons/              # Icons in 16x16, 48x48, 128x128 & SVG
├── test/
│   ├── test-sorter.js         # Unit tests for sorting engine (DSU, LIS, URLs)
│   └── test-i18n.js           # Translation integrity validation tests
├── manifest.json              # Chrome Manifest V3 configuration
├── AGENTS.md                  # This engineering governance document (English)
├── README.md                  # Primary documentation (English)
└── README_pt-BR.md            # Localized documentation (Portuguese)
```

### 5.1. Directory Conventions

- `manifest.json` and `_locales/` remain at the repo root (Chrome requirement for unpacked extensions).
- `docs/` — technical specifications, architectural designs, and system reference files (`docs/SPECIFICATION.md`).
- `src/background|popup/` — runtime code organized by execution context; context-independent modules shared across contexts live in `src/lib/`.
- `scripts/` — Node.js build tooling only. Runtime libraries must never live here nor be imported from extension pages; they belong in `src/lib/`.
- `assets/icons/` — icons referenced by the manifest; regenerate PNGs with `npm run build:icons`.
- `test/` — Node.js test suite (`npm test`).
- Docs and metadata (`AGENTS.md`, `README*.md`, `LICENSE`, `package.json`) stay at the root.

When adding or moving any file, update **every** reference class and re-verify before loading the extension:

1. Paths in `manifest.json` (`service_worker`, `action.default_popup`, `icons`);
2. Relative `<script src>` / `<link href>` inside `popup.html`;
3. `importScripts()` in the Service Worker and `require()` paths in tests/build scripts.

Then validate that every referenced path resolves on disk — syntax checks alone do not catch broken paths.

---

## 6. Testing & Validation Rules

Before submitting any code change:

1. Run the test suite:
   ```bash
   npm test
   ```
2. Verify that all test assertions pass:
   - Natural and alphabetical sorting (A-Z, Z-A) with accent and numeric handling (`Item 2` before `Item 10`).
   - URL domain grouping and creation date sorting.
   - Minimal move count verification with `computeOptimalMoves` (0 moves when sorted, strictly 1 move for single item shifts).
   - 100% translation key parity across all 20 language dictionaries.

---

## 7. Git & Commit Conventions (Conventional Commits)

All commits in this repository must follow the **[Conventional Commits](https://www.conventionalcommits.org/)** specification (`<type>(<scope>): <description>`).

### 7.1. Commit Format
```text
<type>(<optional scope>): <short description in imperative mood>

[optional body explaining rationale, benchmark results, or invariants]

[optional footer(s), e.g., BREAKING CHANGE: or Closes #123]
```

### 7.2. Allowed Types
- `feat`: A new feature or capability (e.g., new sorting option, UI enhancement).
- `fix`: A bug fix or race condition resolution.
- `perf`: A code change that improves performance or reduces I/O / memory footprint (e.g., LIS reordering, DSU optimization).
- `refactor`: A code change that neither fixes a bug nor adds a feature.
- `test`: Adding missing tests or correcting existing tests.
- `docs`: Documentation-only changes (`README.md`, `README_pt-BR.md`, `docs/SPECIFICATION.md`, `AGENTS.md`).
- `chore`: Tooling, build scripts (`build-locales.js`, `generate-png-icons.js`), dependency/manifest maintenance.
- `style`: Formatting, whitespace, or lint fixes with zero logic changes.

### 7.3. Recommended Scopes
- `sorter`: Changes in [`src/lib/sorter.js`](src/lib/sorter.js).
- `background`: Changes in [`src/background/background.js`](src/background/background.js) (Service Worker / Auto-Sort).
- `popup`: Changes in [`src/popup/`](src/popup/) (HTML, CSS, JS).
- `i18n`: Changes in [`src/lib/i18n.js`](src/lib/i18n.js) or language handling.
- `locales`: Locale dictionary updates in `_locales/` or [`scripts/build-locales.js`](scripts/build-locales.js).
- `manifest`: Changes in `manifest.json`.
- `test`: Changes in [`test/`](test/).

### 7.4. Commit Message Rules
1. **Imperative Mood**: Write the subject line in the imperative mood (e.g., `feat(sorter): add LIS move planning` instead of `added` or `adds`).
2. **Conciseness**: Keep the first line under 72 characters.
3. **No Trailing Period**: Do not end the subject line with a period.
4. **All Lowercase Type/Scope**: Use lowercase for type and scope (`perf(sorter): ...`).
5. **Detailed Body for Performance Changes**: When committing a `perf` change, include baseline vs. optimized benchmark metrics in the commit body whenever possible.

### 7.5. Examples
- `perf(sorter): implement LIS reordering to minimize Chrome API move calls`
- `fix(background): use per-folder locking to prevent dropping user bookmark events`
- `feat(popup): add cross-context sort coordination with service worker`
- `docs(agents): document engineering guidelines and commit conventions`
- `test(sorter): add unit tests for complex URL parsing and LIS moves`
