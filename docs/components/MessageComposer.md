# MessageComposer

- **Stage:** candidate
- **Proposed:** 2026-12-18 · **Used on:** `chat-home`, the record chat panel on `correspondence-context-rfi`
- **Candidate code:** `src/candidates/MessageComposer/MessageComposer.vue`
- **Figma:** not drawn yet · **Library:** — · **Log:** —

## Purpose
Where a message is written: one field that grows, with attach, mention, emoji and formatting under it, files waiting to send, and Send. It replaces the platform's permanent rich-text toolbar.

## Why not an existing component
The Email composer (module component over TextEditorV2) is built for a formatted letter: a toolbar always shown, signature, quoted text. TextEditorV2 has no Enter-to-send, no growth from one line, and its toolbar cannot be hidden; the plan's `compact` mode for it turned out to be a different component. InputV2 and TextareaField have no action row or attachments.

## Anatomy
Border box (focus ring on the whole box) · optional formatting bar (Bold, Italic, List, Link) · textarea, one line growing to eight · waiting files (AttachmentThumbnail, removable; the default slot adds host chips such as records) · action row: Attach (Menu of sources), Mention, Emoji (EmojiMenu), Formatting · Cancel (editing) · Send · optional notice line in place of the field when `disabled`.

## API
| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | String | `''` | v-model |
| `placeholder` | String | `'Write a message'` | Also the accessible name |
| `pending` | Array | `[]` | Files waiting: `{ id, name, thumbnailUrl }` |
| `attachOptions` | Array | `[]` | Menu items for Attach; `upload` and `camera` open the file dialog here, others emit `attach` |
| `suggestions` | Array | `[]` | Rows for the open `@` or `#` list: `{ id, label, hint }` |
| `mentionable` | Boolean | `true` | Shows the Mention button |
| `enterSends` | Boolean | `true` | Enter sends, Shift+Enter is a new line; false on touch |
| `hasAttachments` | Boolean | `false` | Lets Send work with no text |
| `editing` | Boolean | `false` | Save and Cancel instead of Send |
| `sendLabel` | String | `'Send'` | *Reply* in a thread |
| `compact` | Boolean | `false` | Tighter margins for a panel |
| `disabled` | Boolean | `false` | Read-only: the notice replaces the field |
| `notice` | String | `''` | Why nothing can be written |

Slots: default (extra chips in the waiting row) · Events: `input`, `send`, `cancel`, `files(FileList)`, `remove-file(id)`, `attach(id)`, `query({ trigger, text })`, `pick(item)` · method `focus()`

## States and variants
Empty (Send disabled) · typing · files waiting · suggestions open · formatting shown · editing · disabled with notice · drag-over.

## Tokens
`border/input/default` → `border/info/default` on focus (as Input Field; never `border/default`, which is near black, F-065), `surface/container`, `text/default`, `text/inactive` (placeholder), `icon/inactive`, `space/2…12`, `radius/6`, label `md` regular.

## Behaviour
Files can be dropped or pasted. `@` opens people, `#` opens records; Up / Down / Enter choose, Esc closes. Formatting writes plain marks (`**bold**`, `_italic_`, `- item`), so a message stays text. Esc while editing cancels. On a phone the action row keeps four icons and Send on one line.

## Content
Placeholder names the conversation: *Message Field coordination*, *Reply in thread*. The read-only notice says why and what to do: *RFI-131 is closed. Reopen it to continue the conversation.*

## Open questions for design
- Marks as plain text versus a rich editor: the prototype stores text with marks. If production needs true rich text, the same shell can host a ProseMirror field.
- Voice notes for the field: not drawn.

## Acceptance (for promotion to the library)
- [ ] Figma component with the same props as variants/properties, variables bound, both modes
- [ ] `.vue`, `.stories.js` with UsageDocs, `README.md`, `.figma.js`; Code Connect published
- [ ] Verified in both themes at 1440 / 1024 / 390; no size change across states
- [ ] Used by at least one prototype through the library path; candidate folder deleted
