# EmojiMenu

- **Stage:** candidate
- **Proposed:** 2026-12-18 · **Used on:** `chat-home`, the record chat panel on `correspondence-context-rfi`
- **Candidate code:** `src/candidates/EmojiMenu/EmojiMenu.vue`
- **Figma:** not drawn yet · **Library:** — · **Log:** —

## Purpose
Choosing an emoji in place: six common ones first, the full searchable list behind *More emoji*. Used for reactions and in the composer.

## Why not an existing component
The library's `EmojiPicker` is a legacy modal: it covers the page, has its own colours and no dark theme (F-062). An emoji choice next to a message must not open a dialog.

## Anatomy
Quick row (six) · More emoji · search field · categories with a heading each, a grid of cells.

## API
| Prop | Type | Default | Notes |
|---|---|---|---|
| `quick` | Array | six emoji | The first row |
| `quickOnly` | Boolean | `false` | No full list (a reaction on a narrow panel) |
| `label` | String | `'Emoji'` | Group name |

Slots: none · Events: `select(emoji)`

## States and variants
Quick · expanded · searching · no result.

## Tokens
`surface/subtle` (hover), `text/subtle` (headings), `space/4…8`, `radius/4`.

## Behaviour
The host places it in a Popover. The list data is the library's `AllEmojiList`. Cells are buttons named by the emoji's alias.

## Content
Search placeholder *Search emoji*.

## Open questions for design
- Skin tones and recents are not drawn.

## Acceptance (for promotion to the library)
- [ ] Figma component with the same props as variants/properties, variables bound, both modes
- [ ] `.vue`, `.stories.js` with UsageDocs, `README.md`, `.figma.js`; Code Connect published
- [ ] Verified in both themes at 1440 / 1024 / 390; no size change across states
- [ ] Used by at least one prototype through the library path; candidate folder deleted
