# ReactionBar

- **Stage:** candidate
- **Proposed:** 2026-12-18 · **Used on:** `chat-home`, the record chat panel on `correspondence-context-rfi`
- **Candidate code:** `src/candidates/ReactionBar/ReactionBar.vue`
- **Figma:** not drawn yet · **Library:** — · **Log:** —

## Purpose
Reactions on a message or comment: each emoji with its count, the reader's own marked, and a button to add one. An acknowledgement without a reply.

## Why not an existing component
Chip has no count-and-toggle form and its selected state reads as a filter. Button is too heavy for a row of five.

## Anatomy
Pills left to right: emoji + count (pressed when the reader reacted) · add button (smile-plus).

## API
| Prop | Type | Default | Notes |
|---|---|---|---|
| `reactions` | Array | `[]` | `{ emoji, count, mine, who }`; `who` is read out and shown as the tooltip |
| `addable` | Boolean | `true` | Shows the add button |
| `disabled` | Boolean | `false` | Counts only |
| `label` | String | `'Reactions'` | Group name |

Slots: none · Events: `toggle(emoji)`, `add(el)`

## States and variants
Default · mine (`surface/primary-muted`, `border/primary`) · hover · disabled.

## Tokens
`border/subtle`, `border/primary`, `surface/primary-muted`, `surface/subtle` (hover), `text/default`, `icon/inactive`, `radius/round`, `space/4`, `space/8`, label `sm`.

## Behaviour
Wraps. Each pill is a button with `aria-pressed` and a label "👍 2: Carlos Reyes, Alex Morgan".

## Content
Counts as numerals; no "+1".

## Open questions for design
- A fixed set of six reactions or the full emoji list? The prototype offers six first and the rest behind *More emoji*.

## Acceptance (for promotion to the library)
- [ ] Figma component with the same props as variants/properties, variables bound, both modes
- [ ] `.vue`, `.stories.js` with UsageDocs, `README.md`, `.figma.js`; Code Connect published
- [ ] Verified in both themes at 1440 / 1024 / 390; no size change across states
- [ ] Used by at least one prototype through the library path; candidate folder deleted
