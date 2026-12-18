# Chat — screens, states and component map

One screen, `chat-home`, with states; plus the conversation on a record and the header panel. Nav position: Communication › Chat (D-92). Rules: [spec.md](spec.md). Stage: all **planned** except where noted.

## 1. Layout

Desktop (1024px and up): the list, the conversation, and a right panel only when a thread or the details are open.

```
┌ Communication: Email · Chat · Notifications ─────────────────────────────────────────┐
│ ┌ List 320 ───────────┐ ┌ Conversation ───────────────────────┐ ┌ Panel 360 ───────┐ │
│ │ Chat    [New message]│ │ ▣ RFI-142 Lead-lined partition      │ │ Thread        ✕ │ │
│ │ [Search            ] │ │   In review · 3 members  ⌕ ▤ 👥 ⋯  │ │ Carlos  07:15    │ │
│ │ All · Unread · Mentions│ ├─────────────────────────────────────┤ │ Concrete pump… │ │
│ │ DIRECT MESSAGES    2 │ │            ── Yesterday ──           │ │ ── 2 replies ── │ │
│ │ ◉ Carlos Reyes  09:49│ │ ◉ Carlos Reyes 14:30                 │ │ ◉ Sarah 07:20   │ │
│ │   I can move the… (2)│ │   We have the track down on both…    │ │   Gate 2 is…    │ │
│ │ ◉ Sarah Jenkins  Thu │ │            ── Today ──               │ │                 │ │
│ │ CHANNELS             │ │ ──────────── New ────────────        │ │                 │ │
│ │ # Field coordination │ │ ◉ Sarah Jenkins 09:55                │ │                 │ │
│ │ RECORDS       [Type▾]│ │   @Alex Morgan Kenji answered by…    │ │                 │ │
│ │ ▣ RFI-142       @ (1)│ │   👍 2                               │ │ [Reply…       ] │ │
│ │   Sarah: @Alex Kenji…│ ├─────────────────────────────────────┤ │                 │ │
│ │                      │ │ [Message RFI-142                   ] │ │                 │ │
│ │                      │ │  📎  @  ☺  Aa                 [Send] │ │                 │ │
│ └──────────────────────┘ └─────────────────────────────────────┘ └─────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

- **768 to 1023px:** the list and the conversation; the panel opens over the conversation.
- **Below 768px:** one at a time: the list, then the conversation with a back button, then the panel full screen. The composer stays above the keyboard; actions are 44px.
- The list's width is adjustable on desktop (SplitPane) and remembered.
- One container level and hairlines, as the Email reading view (`../5-ui-patterns.md`). The only coloured controls are *New message* and *Send*.

## 2. States of `chat-home`

The hash names the conversation and, after a slash, an open message's thread (`#chat-rfi-142/cm-10`), so every state can be opened by link and captured by `yarn shot`.

| # | State | What it shows | Build step |
|---|---|---|---|
| 1 | List, nothing open | Sections, unread, mention, muted and draft rows; right side says to pick a conversation | 3 |
| 2 | List: Unread · Mentions · search results · no results | The same rows filtered; search results grouped as conversations and messages | 3 |
| 3 | Direct message open | Day separators, grouped messages, the New divider | 3 |
| 4 | Channel open | System lines, a mention, a thread summary, reactions | 3, 4 |
| 5 | Record conversation open | The record's chip and status in the header, *Open RFI-142*, a status-change system line | 3, 5 |
| 6 | Composer: files waiting, upload failed, mention list, record list, formatting shown | Each composer state | 3 |
| 7 | Message: hover actions, More menu, editing, deleted, sending, not sent | Each message state | 4 |
| 8 | Thread panel | Parent, replies, composer | 4 |
| 9 | Details panel: About · Members · Files · Pinned | For a channel and for a record | 4 |
| 10 | New message | The conversation area with a *To* field and an empty conversation | 4 |
| 11 | New channel | A compact modal: name, description, people, Private | 4 |
| 12 | Empty conversation · conversation with an outside person · read-only (closed record) | The three special headers and composer lines | 4, 5 |
| 13 | File open | FileViewer over the conversation | 3 |
| 14 | Promote: Add to Q&A · Create RFI | The message's result line; the promote panel | 5 |
| 15 | Catch up | The AI summary above the New divider | 6 |
| 16 | Loading, slow, failed | Skeleton rows in the list and the conversation; error with Retry (D-24) | 3 |
| 17 | Phone: list · conversation · panel · composer with the keyboard | 390px | 3, 4 |

## 3. Other surfaces

| Surface | Change | Build step |
|---|---|---|
| Header Chat panel (`CommunicationPanel.vue`, D-92) | Rows become the list's rows; *About RFI-142* first on a record; unread next | 5 |
| `correspondence-context-rfi` | A **Chat** button with the unread count opens the record's conversation in a SlideOverPanel; *Add to Q&A* writes to the Q&A tab | 5 |
| Notifications | A stale mention arrives as an Update | 5 |

## 4. Component map

Counts: 16 existing, 3 extended, 5 candidates. That is more candidates than the last Email screen needed. Chat is a new kind of interaction for the design system (a message, a stream, a composer), and each of the five is useful outside Chat: comments on a record, RFI Q&A, daily log notes.

**Existing, used as they are**

| Element | Component |
|---|---|
| Shell, module nav | `AppShell`, the Communication rail |
| List and conversation split | Plain flex: the list is 320 wide. SplitPane was not used: it sizes its end pane, and here the fixed pane is at the start (F-064) |
| Search field | InputV2 with the search icon (P-058) |
| All · Unread · Mentions | SegmentedControl `md` |
| Avatars | Avatar (`xs` to `md`, photo or initials) |
| Record status | StatusChip from `status.js` |
| Buttons, header actions | Button, HeaderToolIcon, Tooltip |
| File tiles and rows | AttachmentThumbnail (P-048), DropArea for the drop state |
| File viewing | FileViewer (candidate) |
| Picking a record, a Drive file | SmartPicker (candidate, figma) |
| *To* field of a new message, people in a new channel | RecipientField (candidate, figma), people only |
| New channel, delete confirmation | ModalV2 `sm` |
| Conversation on a record | SlideOverPanel (candidate, figma) |
| Loading and errors | LoadRegion, Skeleton, LoadStatus, InlineNotice |
| Catch up | AiSummary (candidate, figma) |
| Emoji | **EmojiMenu (new candidate)** in a Popover. The library EmojiPicker is a legacy modal with its own colours (F-062); its emoji list is reused |

**Extended** (a P-row each, or a note on the candidate)

| Element | Component | Change |
|---|---|---|
| Conversation rows | ThreadList (candidate) | A `conversation` layout: leading avatar or icon slot, unread count, mention mark, muted and draft states. Its `preview` layout already has sender, time and first line |
| Rich text in the composer | — | **Not done.** MessageComposer is a growing text field that writes plain marks (bold, italic, list, link); a compact TextEditorV2 turned out to be a different component (D-100, F-063) |
| Message More menu | Menu | **Done:** extracted to `src/candidates/Menu/`; RecipientField and the Notifications card still carry their own rows |
| A conversation on a record | SlideOverPanel (candidate) | `flush`: no body padding or scroller, for content with its own scroller and fixed footer |
| Add to Q&A, Create a record | AddToQaPanel, PromotePanel (Email module) | `source="chat"` for the copy; PromotePanel `types` to leave out the RFI |

**Candidates to propose** (`docs/components/<Name>.md` before building)

| Candidate | What it is | Why it isn't an existing component | Reuse beyond Chat |
|---|---|---|---|
| **ChatMessage** | One message: avatar, name, time, body slot, files, record card, reactions, thread summary, hover action bar; grouped, own, edited, deleted, sending, failed, highlighted | ThreadStream entries are email-shaped: a header with recipients, a delivery signal, a collapsed body. No hover actions, grouping or reactions | Comments on any record, RFI Q&A entries, daily log notes |
| **ChatStream** | The scrolling list of messages: day separators, system lines, the New divider, *Jump to latest*, keeps the reading position when older messages load, announces new ones | No library list manages scroll position or dividers | Any activity or comment stream; could replace FeedTimeline |
| **MessageComposer** | The field, the action row, waiting files, Send and its disabled and sending states; `compact` for threads and panels | The Email composer is a screen-level composition (D-38), not a component | Thread replies, record comments, RFI Q&A, the Email quick reply |
| **ReactionBar** | Emoji chips with counts, the reader's own marked, an add button | Chip has no count-and-toggle form | Comments anywhere |
| **RecordCard** | A record in a line or a card: module icon, number, title, status chip, who has it, Open | Email's linked items are a text row; NotificationItem is a notification | Email's linked items, Notifications, search results |

Not candidates: day separators and system lines (parts of ChatStream), the mention list (SelectV2ListItem rows in a Popover, as RecipientField's typeahead), the unread count (check Tag and the nav badge in step 1 before drawing anything new).

Possible later, depends on Q-C6: an online dot on Avatar (an extension, not a candidate).

## 5. Sandbox

- Roles: `gc_pe`, `gc_pm`, `gc_super` (new), `guest_sub`.
- *Simulate*: a message arrives in the open conversation; a mention arrives elsewhere; sending fails (offline). These use the existing events control, not a notice inside the screen.
- Records: the record picker opens any conversation by id.
