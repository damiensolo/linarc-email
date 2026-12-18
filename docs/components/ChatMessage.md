# ChatMessage

- **Stage:** candidate
- **Proposed:** 2026-12-18 · **Used on:** `chat-home`, the record chat panel on `correspondence-context-rfi`
- **Candidate code:** `src/candidates/ChatMessage/ChatMessage.vue`
- **Figma:** not drawn yet · **Library:** — · **Log:** —

## Purpose
One message in a conversation: who wrote it, when, what they wrote, and what was done with it (files, records, reactions, a thread, the record it became). It lets a reader scan a stream by person and act on one message without leaving it.

## Why not an existing component
ThreadStream (candidate) draws an email entry: a card with a header, recipients and quoted text. A chat message is lighter and denser, groups under one avatar, and carries reactions and a thread summary. NotificationItem is a card for one event with a fixed action. CommentsTimeline in the legacy library is tied to its own data shape and has no hover actions, reactions or states.

## Anatomy
Avatar (hidden when grouped; the time shows on hover in its place) · name, optional tag (company · External), time, pin mark · body (formatted text, or the `body` slot) · `files` slot · `records` slot · ReactionBar · thread summary (avatars, *N replies*, last reply) · note line (a result, with one action) · state line (*Sending…*, *Not sent* with Retry, *Edited*) · action bar on hover or focus (icon actions, then More → Menu).

## API
| Prop | Type | Default | Notes |
|---|---|---|---|
| `message` | Object | required | `{ id, sender: { name, initials, avatarUrl, tag }, time, timeTitle, text, reactions, thread, note, state, stateLabel, deleted, deletedLabel, pinned }` |
| `grouped` | Boolean | `false` | Follows a message by the same person within five minutes: no avatar or name |
| `mentions` | Array | `[]` | Names that render as mentions in the text |
| `selfName` | String | `''` | The reader's name: their own mention is tinted |
| `actions` | Array | `[]` | Icon actions in the bar: `{ id, label, icon }` |
| `menu` | Array | `[]` | Rows of the More menu (Menu items) |
| `reactable` | Boolean | `true` | Shows the ReactionBar's add button |
| `active` | Boolean | `false` | Keeps the action bar shown (its menu or picker is open) |
| `highlighted` | Boolean | `false` | Tinted: linked to, or being edited |

Slots: `body`, `files`, `records` · Events: `action(id, el)`, `react(emoji)`, `open-thread`, `retry`, `note-action`, `activate`

## States and variants
Default · grouped · hover / focus (bar shown) · highlighted · edited · deleted (one muted line, no actions) · sending · not sent (error text + Retry) · pinned · with thread · with note. Both themes.

## Tokens
`text/default`, `text/subtle`, `text/error`, `text/primary-link`, `surface/subtle` (hover), `surface/primary-muted` (highlight, own mention), `surface/container` + `border/subtle` + `shadow/light-200` (action bar), `space/4…20`, `radius/6`, label `md` regular for the body, label `sm` for meta.

## Behaviour
The row is full width; text wraps, nothing truncates. The action bar is in the tab order and appears on focus as on hover; on touch a tap on the message shows it (`activate`). `role="listitem"` content with `aria-label` "name, time". Links open in a new tab. The bar never changes the row's height.

## Content
Time as `HH:mm`, the full date in the title. State words come from the host's vocabulary (`status.js`: Sending…, Not sent, Edited, Message deleted). A note reads as a result: *Added to the Q&A of RFI-142*.

## Open questions for design
- Own messages are not right-aligned or tinted (work chat, not a messenger). Confirm.
- Should the action bar hold two icons and More, or reactions inline as a quick row?

## Acceptance (for promotion to the library)
- [ ] Figma component with the same props as variants/properties, variables bound, both modes
- [ ] `.vue`, `.stories.js` with UsageDocs, `README.md`, `.figma.js`; Code Connect published
- [ ] Verified in both themes at 1440 / 1024 / 390; no size change across states
- [ ] Used by at least one prototype through the library path; candidate folder deleted
