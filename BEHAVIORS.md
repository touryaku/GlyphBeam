# GlyphBeam Behaviors

This document explains how GlyphBeam behaves in version 1.0.0.

## Modes

- **Simple Phrase**: Searches for the exact text you type.
- **Advanced Criteria**: Builds a regex pattern from the fields below (see Advanced details).
- **Multi-Color List**: Searches multiple phrases and highlights each row with its own color.

## Regex Toggle

The **Use Regex** checkbox controls how your input is interpreted:

- **Unchecked (default for Simple/Multi)**: Your input is treated as plain text.
  Special characters are escaped so they do not act like regex.
- **Checked**: Your input is treated as raw regex.

### Advanced Mode Regex Default

Advanced mode always compiles a regex pattern so it can support multiple terms.
When you switch to Advanced:

- The **Use Regex** box is auto-checked by default.
- If you *manually* change the box, your choice is respected.

In Advanced mode:

- **Regex checked** = your fields are treated as raw regex.
- **Regex unchecked** = your fields are treated as literal text, but still compiled
  into a regex pattern internally.

## Advanced Fields

- **All words**: split by spaces and added to the include pattern.
- **Any word**: split by spaces and added to the include pattern.
- **Exact phrase**: added as a single include term.
- **None (Exclude)**: currently **not implemented** (typed values are stored but do
  not affect results yet).

## Highlight Counts

The popup shows:

- **Found**: total number of highlights on the page.
- **Current**: the currently focused highlight after using `<` or `>`.

In **Multi-Color List** mode, each row also shows its own count.

## Navigation (< / >)

The `<` and `>` buttons move the active focus through highlights:

- The focused highlight is outlined in orange.
- The page scrolls to center the focused match.
- The **Current** counter updates as you move.

## Saved Searches (Recent UI Update)

- The **Saved Searches** section is collapsed by default to reduce popup height.
- Click the **Saved Searches** header to expand/collapse the panel.
- Import/Export, save/load, and delete actions are inside the expanded panel.
- This helps keep the main search controls visible without scrolling in most cases.

## Auto-Highlight

If **Auto-Highlight** is enabled:

- Searches run automatically after you pause typing.

## Random Colors

- **Single modes**: random pastel color per match.
- **Multi mode**: random pastel color per match (row colors are ignored).
