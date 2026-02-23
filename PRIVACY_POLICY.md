# GlyphBeam Privacy Policy

Last updated: 2026-02-23

This privacy policy applies to the browser extension **GlyphBeam**.

## Summary

GlyphBeam does **not** collect, transmit, sell, or share personal data.

The extension processes page text locally in your browser to provide search and
highlight features.

## Data the Extension Uses

GlyphBeam uses the following local browser capabilities:

- `chrome.storage.local` to store:
  - saved searches
  - last session settings
  - extension on/off status
- current tab access (via extension permissions) to highlight text on the page

## What GlyphBeam Does Not Do (Current Version)

GlyphBeam does not:

- send page content to external servers
- use analytics or telemetry
- track browsing history outside the active page interaction
- collect account information
- use cookies

## Data Export / Import

GlyphBeam supports exporting and importing saved searches as JSON files.

- Exported JSON files are created by the user and saved locally by the browser.
- Imported JSON files are read locally in the extension popup to restore saved
  searches.

## Permissions (Current Manifest)

GlyphBeam currently requests the following permissions:

- `activeTab`
- `scripting`
- `storage`
- `tabs`
- host permissions: `<all_urls>`

These permissions are used to apply highlighting and manage extension settings.

## Changes to This Policy

If GlyphBeam adds features that change data handling, this policy should be
updated before release.

## Contact

Publisher: **Uzay Teker**

For support or questions, provide a contact method in your GitHub repository or
store listing (for example, GitHub Issues or a support email).
