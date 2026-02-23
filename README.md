# GlyphBeam — Multicolor Page Search & Highlight (Regex)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)
<p align="center">
  <img src="assets/branding/glyphbeam.png" alt="GlyphBeam logo" width="480">
</p>

GlyphBeam is a browser extension for searching and highlighting text on web
pages with support for regex, multi-color match lists, match counts, and
next/previous navigation.

## Features

### Search Modes
- Simple Phrase search
- Advanced Criteria search (all / exact phrase / any word)
- Multi-Color List mode (multiple terms with separate colors)

### Highlighting & Navigation
- Regex support
- Custom color or random colors
- Match count display (`Found`)
- Current match indicator while navigating (`<` / `>`)
- Next / previous match navigation
- Auto-highlight while typing (optional)

### Saved Searches
- Save and load searches
- Import / export saved searches as JSON
- Session settings stored locally

## Supported Browsers

- Chrome (Chromium-based)
- Opera (Chromium-based)

## Installation (Unpacked / Developer Mode)

### Chrome
1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `GlyphBeam` folder

### Opera
1. Open `opera://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `GlyphBeam` folder

## Quick Start

1. Open the extension popup
2. Choose a search mode
3. Enter your search terms
4. Click **Search & Highlight**
5. Use `<` and `>` to move between matches
6. Click **Clear** to remove highlights

## Regex Notes

- The **Use Regex** toggle controls whether input is treated as plain text or
  raw regex.
- In Advanced Criteria mode, GlyphBeam builds a regex pattern internally so
  advanced matching works reliably.

## Privacy

GlyphBeam processes page content locally in your browser.

- No telemetry
- No analytics
- No external API calls for search/highlighting
- Settings and saved searches are stored locally

See [`PRIVACY_POLICY.md`](PRIVACY_POLICY.md) for details.

## Permissions

- `activeTab` — apply highlights to the current page
- `tabs` — communicate with the active tab for search/navigation
- `storage` — save settings and saved searches
- `scripting` — reserved for extension functionality (can be removed if unused)

## Known Limitations

- The Advanced "None (Exclude)" field is shown in the UI, but in `v1.0.0` it
  does not affect search results yet.
- Complex regex patterns may reduce performance on very large pages.

## Planned Features

- [ ] Advanced Exclude / None filtering
- [ ] Case-sensitive toggle
- [ ] Whole-word match toggle
- [ ] Keyboard shortcuts for next/previous match
- [ ] Per-site saved presets

## Documentation

- [`BEHAVIORS.md`](BEHAVIORS.md) (if included in your local/private repo)
- [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)

## Notice

Copyright (C) 2026 Uzay Teker

This project is licensed under the GNU Affero General Public License, version 3
or (at your option) any later version (`AGPL-3.0-or-later`).

See [`LICENSE`](LICENSE), [`NOTICE`](NOTICE), and
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
