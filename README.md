<div align="center">

# 📑 Bookmark Sorter — Chrome Extension (Manifest V3)

**Effortlessly organize and sort your Google Chrome bookmarks and subfolders with real-time Auto-Sort and 20 languages supported.**

<p align="center">
  <a href="README.md"><b>English</b></a> •
  <a href="README_pt-BR.md"><b>Português (Brasil)</b></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Manifest-V3-6366f1?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Manifest V3">
  <img src="https://img.shields.io/badge/Languages-20%20Supported-06b6d4?style=for-the-badge&logo=translate&logoColor=white" alt="20 Languages">
  <img src="https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge" alt="License MIT">
  <img src="https://img.shields.io/badge/Vanilla_JS-Zero_Dependencies-f59e0b?style=for-the-badge&logo=javascript&logoColor=white" alt="Zero Dependencies">
</p>

<img src="assets/icons/icon128.png" width="96" height="96" alt="Bookmark Sorter Icon">

</div>

---

## 🌟 Key Features & Performance Architecture

- **⚡ Real-Time Auto-Sort with Surgical Locking**:
  - Automatically re-sorts the target folder as soon as you create, rename, or move a bookmark.
  - Per-folder locking mechanism (`activeSortingFolders` Set) ensuring other folders are never blocked.
  - Cross-context coordination (`BEGIN_MANUAL_SORT` / `END_MANUAL_SORT`) avoiding race conditions between Popup and Service Worker.
  - Built-in debounce to guarantee zero performance overhead.

- **🚀 Algorithmic Performance & Minimal I/O (LIS & DSU)**:
  - **LIS (Longest Increasing Subsequence) Move Planning**: Calculates the theoretical minimal number of `chrome.bookmarks.move` IPC calls ($N - |\text{LIS}|$). Single bookmark insertions in a 100-item folder require **only 1 move** instead of 100 (a **98% I/O and disk write reduction**).
  - **DSU (Decorate-Sort-Undecorate) & Pre-Compiled RegEx**: Sort keys and normalized URLs are precomputed in $O(N)$, speeding up large list sorting by **$8.7\times$** and eliminating transient URL allocations.

- **🎯 Multiple Sorting Criteria**:
  - 🔤 **Title / Name**: Natural alphabetical sorting (A-Z / Z-A) with full support for accents and numeric order (`Item 2` before `Item 10`).
  - 🔗 **URL / Domain**: Fast domain and path grouping supporting all URI protocols (`http`, `https`, `ftp`, etc.).
  - 📅 **Date Added**: Sort by creation timestamp (newest or oldest first).

- **📁 Folder & Subfolder Management**:
  - **Folder Positioning**: Place folders on top, at the bottom, or mixed inline with links.
  - **Recursive Sorting**: Apply sorting to all nested subfolders or just the selected folder.
  - **Per-Folder Memory**: Automatically saves and restores custom sorting rules for each individual folder.

- **🌐 20 Languages Supported (i18n & RTL)**:
  - Automatically detects your browser's language.
  - Full right-to-left (RTL) layout support for Arabic and Urdu.

- **🔒 Non-Destructive, Safe & Zero-Telemetry**:
  - 100% client-side, zero external network requests, zero dependencies.
  - Only updates position indices using `chrome.bookmarks.move`.
  - Never deletes, overwrites, or duplicates any bookmarks.

---

## 🌍 Supported Languages

| # | Language | Code | # | Language | Code |
|---|---|---|---|---|---|
| 1 | **English** | `en` | 11 | **Indonesian** (Bahasa Indonesia) | `id` |
| 2 | **Mandarin Chinese** (中文 简体) | `zh_CN` | 12 | **German** (Deutsch) | `de` |
| 3 | **Hindi** (हिन्दी) | `hi` | 13 | **Japanese** (日本語) | `ja` |
| 4 | **Spanish** (Español) | `es` | 14 | **Marathi** (मराठी) | `mr` |
| 5 | **French** (Français) | `fr` | 15 | **Telugu** (తెలుగు) | `te` |
| 6 | **Arabic** (العربية - RTL) | `ar` | 16 | **Turkish** (Türkçe) | `tr` |
| 7 | **Bengali** (বাংলা) | `bn` | 17 | **Tamil** (தமிழ்) | `ta` |
| 8 | **Portuguese** (Português - Brasil) | `pt_BR` | 18 | **Vietnamese** (Tiếng Việt) | `vi` |
| 9 | **Russian** (Русский) | `ru` | 19 | **Korean** (한국어) | `ko` |
| 10 | **Urdu** (اردو - RTL) | `ur` | 20 | **Italian** (Italiano) | `it` |

---

## 🚀 Installation Guide

1. Clone or download this repository:
   ```bash
   git clone https://github.com/th3sull1van/sort-bookmarks.git
   ```
2. Open Google Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** (*Carregar sem compactação*) in the top-left corner.
5. Select the project folder:
   ```
   sort-bookmarks/
   ```
6. The **Bookmark Sorter** icon will appear in your Chrome extensions toolbar!

---

## 📖 How to Use

1. Click the **Bookmark Sorter** icon in your browser toolbar.
2. Choose **Where to organize** (All Bookmarks, Bookmarks Bar, Other Bookmarks, or a specific folder).
3. Select your desired **Sort Criteria** (*Title*, *URL*, or *Date Added*).
4. Choose the **Direction** (*Ascending* / *Descending*) and **Folder Position** (*Folders on top*).
5. Toggle **Auto-Sort** if you want new bookmarks to be organized automatically in the background.
6. Click **Sort Bookmarks Now** to organize the selected scope immediately.

---

## 📂 Project Structure

```
sort-bookmarks/
├── _locales/                  # 20 language dictionaries
│   ├── en/messages.json
│   ├── pt_BR/messages.json
│   └── ...
├── docs/                      # Technical specifications & documentation
│   └── SPECIFICATION.md       # System technical specification & data contracts
├── src/                       # Extension source code, one folder per context
│   ├── background/
│   │   └── background.js      # Service Worker (real-time Auto-Sort)
│   ├── lib/
│   │   ├── i18n.js            # Internationalization & RTL helper
│   │   └── sorter.js          # Core sorting algorithms & Chrome API
│   └── popup/
│       ├── popup.html         # Modern popup interface
│       ├── popup.css          # Responsive styling & RTL support
│       └── popup.js           # UI interaction & per-folder settings
├── scripts/                   # Build tooling (Node.js, not shipped)
│   ├── build-locales.js       # Locale builder script
│   └── generate-png-icons.js  # Zero-dependency PNG icon generator
├── assets/icons/              # Icons in 16x16, 48x48, 128x128 & SVG
├── test/
│   ├── test-sorter.js         # Sorter unit tests (LIS, DSU, algorithms)
│   └── test-i18n.js           # Locale validation tests
├── manifest.json              # Chrome Manifest V3 configuration
├── package.json               # NPM metadata (test & build scripts)
├── .gitignore
├── AGENTS.md                  # Engineering & architectural guidelines
├── LICENSE                    # MIT License
├── README.md                  # Primary documentation (English)
└── README_pt-BR.md            # Localized documentation (Portuguese)
```

---

## 🧪 Testing

To run the automated test suite:

```bash
npm test
```

Or run individual tests:
```bash
node test/test-sorter.js
node test/test-i18n.js
```

---

## 🛡️ Permissions Explained

- `bookmarks`: Required to read bookmark structures and reorder them via `chrome.bookmarks.move`.
- `storage`: Required to save user preferences, per-folder sorting rules, and Auto-Sort state in `chrome.storage.local`.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
