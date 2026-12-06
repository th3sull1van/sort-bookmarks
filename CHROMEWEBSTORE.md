# Chrome Web Store Listing — Bookmark Sorter

> Last Updated: 2026-12-06

## Store Listing

**Extension Name** [REQUIRED]
Bookmark Sorter

**Short Description** [REQUIRED]
Organize and sort your Chrome bookmarks and folders by name, URL, or date added, with optional real-time automatic sorting.

**Detailed Description** [REQUIRED]
Bookmark Sorter keeps your Chrome bookmarks and folders cleanly organized in one click or automatically as you save new links.

Key Features
Sort by Title (A-Z or Z-A) with natural number ordering so "Item 2" comes before "Item 10" and accented characters sort naturally for your language.
Sort by URL to group links from the same website or domain together.
Sort by Date Added to find your newest or oldest saved bookmarks first.
Choose where folders appear: at the top, at the bottom, or mixed inline with bookmarks.
Organize all bookmarks at once, a top-level category (Bookmarks Bar, Other Bookmarks, Mobile Bookmarks), or any individual folder, with or without nested subfolders.
Per-folder memory remembers your preferred sort settings for each folder.
Optional real-time Auto-Sort quietly keeps folders organized whenever you add, rename, or move a bookmark.
Full interface support for 20 languages, including right-to-left layouts for Arabic and Urdu.

How to Use
1. Click the Bookmark Sorter icon in your Chrome toolbar.
2. Select the scope you want to organize (All Bookmarks or a specific folder).
3. Pick your sort criteria, direction, and folder placement.
4. Optionally enable Auto-Sort to keep folders sorted automatically in the future.
5. Click "Sort Bookmarks Now" to organize immediately.

Privacy & Safety
Bookmark Sorter works 100% locally on your device. It never collects, transmits, or shares your bookmarks or browsing data, and it never deletes or modifies your bookmark titles or links — it only updates their order.

Support & Feedback
Report issues or request features on GitHub: https://github.com/th3sull1van/sort-bookmarks/issues

**Category** [REQUIRED]
Productivity

**Single Purpose** [REQUIRED]
Sort and organize Chrome bookmarks and bookmark folders by title, URL, or date added, manually or automatically.

**Primary Language** [REQUIRED]
English (with 19 additional built-in locales: `zh_CN`, `hi`, `es`, `fr`, `ar`, `bn`, `pt_BR`, `ru`, `ur`, `id`, `de`, `ja`, `mr`, `te`, `tr`, `ta`, `vi`, `ko`, `it`)

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|---|---|---|---|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `assets/icons/icon128.png` |
| Screenshot 1 [REQUIRED] | 1280×800 or 640×400 | ⬜ Not created | Popup open over Bookmarks Bar showing sort options |
| Screenshot 2 [RECOMMENDED] | 1280×800 or 640×400 | ⬜ Not created | Before/after bookmark folder sorted by domain or title |
| Screenshot 3 [RECOMMENDED] | 1280×800 or 640×400 | ⬜ Not created | Auto-Sort enabled with per-folder scope badge |
| Small Promo Tile [RECOMMENDED] | 440×280 | ⬜ Not created | |
| Marquee Promo Tile | 1400×560 | ⬜ Not created | |

## Permissions Justification

| Permission | Type | Justification |
|---|---|---|
| `bookmarks` | permissions | Required to read the user's bookmark folder hierarchy so the user can choose a target scope, count items in that scope, and reorder bookmarks and folders by title, URL, or date added (both on-demand and when real-time Auto-Sort is enabled). The extension never deletes bookmarks or alters their URLs/titles. |
| `storage` | permissions | Required to save the user's local preferences (sort criteria, sort direction, folder placement, recursive toggle, per-folder custom sort settings, and Auto-Sort on/off state) across browser sessions using local storage. |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|---|---|---|---|---|
| Personally identifiable info | No | No | N/A | No |
| Health info | No | No | N/A | No |
| Financial info | No | No | N/A | No |
| Authentication info | No | No | N/A | No |
| Personal communications | No | No | N/A | No |
| Location | No | No | N/A | No |
| Web history | No | No | N/A | No |
| User activity | No | No | N/A | No |
| Website content | No | No | N/A | No |

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
Publish `docs/PRIVACY_POLICY.md` via GitHub Pages (e.g., `https://th3sull1van.github.io/sort-bookmarks/PRIVACY_POLICY`) or link to the public repository page (`https://github.com/th3sull1van/sort-bookmarks/blob/main/docs/PRIVACY_POLICY.md`).

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name** [REQUIRED]
th3sull1van

**Contact Email** [REQUIRED]
*(Fill in your public developer contact email in the Chrome Developer Dashboard before submission)*

**Support URL / Email** [RECOMMENDED]
https://github.com/th3sull1van/sort-bookmarks/issues

**Homepage URL** [RECOMMENDED]
https://github.com/th3sull1van/sort-bookmarks

## Version History

| Version | Date | Changes | Status |
|---|---|---|---|
| 1.0.0 | 2026-12-06 | Initial release: sort by title/URL/date, minimal-move reordering, per-folder memory, real-time Auto-Sort, 20 locales with RTL support, accessible popup UI. | Draft |

## Review Notes

### Known Issues / Limitations
- Enterprise-managed read-only bookmark folders (`unmodifiable: "managed"`) are automatically skipped to avoid Chrome API errors.
- Generate the clean submission archive with `npm run pack` (outputs `dist/sort-bookmarks-v1.0.0.zip`, excluding `.git/`, `test/`, `scripts/`, `docs/`, `AGENTS.md`, `CHROMEWEBSTORE.md`, `README*.md`, `package.json`, and `assets/icons/icon.svg`).
