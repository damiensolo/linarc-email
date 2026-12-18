# RecordCard

- **Stage:** candidate
- **Proposed:** 2026-12-18 · **Used on:** `chat-home`
- **Candidate code:** `src/candidates/RecordCard/RecordCard.vue`
- **Figma:** not drawn yet · **Library:** — · **Log:** —

## Purpose
A project record named inside other content: its number, type, title, one status and who has it, with a way to open it. In chat it is a record a message attaches or the record a conversation is about.

## Why not an existing component
Email's linked items are a text row without status. NotificationItem is a card for an event, not for a record. StatusChip alone drops the number and title.

## Anatomy
`card`: icon (slot; file by default) · number and type · title (one line) · status chip · holder line (*With Thornton Structural Engineers*). `line`: number · title · chip on one row.

## API
| Prop | Type | Default | Notes |
|---|---|---|---|
| `code` | String | required | RFI-143 |
| `title` | String | `''` |  |
| `kind` | String | `''` | RFI, Submittal, Drawing … |
| `statusLabel` | String | `''` | From the host's vocabulary |
| `status` | String | `'neutral'` | StatusChip status |
| `holder` | String | `''` | Who has it |
| `layout` | String | `'card'` | `card` or `line` |

Slots: `icon` · Events: `open`

## States and variants
Default · hover · focus · without status · both layouts.

## Tokens
`border/subtle`, `surface/container`, `surface/subtle` (hover), `text/default`, `text/subtle`, `icon/inactive`, `radius/6`, `space/8…12`.

## Behaviour
The whole card is one button. The title truncates; the number never does. One status only (one signal per status, D-17).

## Content
Number first, then the type in muted text.

## Open questions for design
- Should the icon be the module's own icon (RFI, Submittal) once those are in the icon package for every record type?

## Acceptance (for promotion to the library)
- [ ] Figma component with the same props as variants/properties, variables bound, both modes
- [ ] `.vue`, `.stories.js` with UsageDocs, `README.md`, `.figma.js`; Code Connect published
- [ ] Verified in both themes at 1440 / 1024 / 390; no size change across states
- [ ] Used by at least one prototype through the library path; candidate folder deleted
