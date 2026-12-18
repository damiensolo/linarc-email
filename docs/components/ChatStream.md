# ChatStream

- **Stage:** candidate
- **Proposed:** 2026-12-18 · **Used on:** `chat-home`, the record chat panel on `correspondence-context-rfi`
- **Candidate code:** `src/candidates/ChatStream/ChatStream.vue`
- **Figma:** not drawn yet · **Library:** — · **Log:** —

## Purpose
The scrolling list of a conversation: day separators, system lines, the *New* line where reading stopped, and the way back to the latest message. It keeps the reader's place when messages arrive.

## Why not an existing component
ThreadStream lists email entries top-down and never anchors to the end. ThreadList is a list of rows to choose from. Neither handles "open at the first unread, stay at the end while reading the end, don't jump while reading older messages".

## Anatomy
Scroll area (padding inside, F-051) · rows by `type`: `day` (centred date between hairlines), `system` (centred muted line), `new` (primary hairline with *New*), `message` (the `message` slot), `custom` (the `custom` slot, e.g. a summary) · *N new messages* button over the bottom edge when messages arrive off-screen · skeleton rows while loading · empty text.

## API
| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | Array | `[]` | Rows: `{ type, key, … }` |
| `anchorKey` | String | `''` | Changes when another conversation is shown: the stream re-anchors (to *New*, else to the end) |
| `loading` | Boolean | `false` | Skeleton rows in the final layout (D-24) |
| `emptyText` | String | `'No messages yet.'` |  |
| `label` | String | `'Messages'` | Accessible name of the log |

Slots: `message` (scoped: `item`), `custom` (scoped: `item`), `empty` · Events: none · method `reveal(id)` scrolls a message into view

## States and variants
Loading · empty · at the end · reading older messages with new ones behind (the button) · with a *New* line.

## Tokens
`border/subtle` (day), `border/primary` + `text/primary-link` (*New*), `text/subtle` (day, system), `space/4…20`, label `sm`.

## Behaviour
Content sits at the bottom of the area when it is shorter than it (`mt-auto`). `role="log"` with `aria-live="polite"`, so a screen reader hears arrivals. The *New* line stays where it was when the conversation opened; it does not move as messages are read.

## Content
Day: *Today*, *Yesterday*, then the full date. System lines are sentences without a full stop: *Carlos Reyes created this channel · 07:00*.

## Open questions for design
- Loading older messages on scroll is not drawn (the prototype holds every message). The API should keep the scroll position when it does.

## Acceptance (for promotion to the library)
- [ ] Figma component with the same props as variants/properties, variables bound, both modes
- [ ] `.vue`, `.stories.js` with UsageDocs, `README.md`, `.figma.js`; Code Connect published
- [ ] Verified in both themes at 1440 / 1024 / 390; no size change across states
- [ ] Used by at least one prototype through the library path; candidate folder deleted
