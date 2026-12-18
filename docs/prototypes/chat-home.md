# Communication › Chat (`chat-home`)

- **Date:** 2026-12-17 (stand-in), rebuilt 2026-12-18
- **URL:** `/?p=chat-home` · a conversation `#chat-rfi-142` · a thread `#chat-field/cm-7` · details `#chat-field/details` · a new message `#new`
- **Status:** the redesign of the platform's Collaboration screen, built from [`../chat/`](../chat/00-plan.md) (D-95 to D-101). Not yet reviewed by design

The list (search, All · Unread · Mentions, direct messages, channels, record conversations), the conversation (messages, files, records, reactions, threads, edit, delete, pin, mark as unread, mentions, drafts, offline and Retry, Catch up), a right panel for a thread or the details, a new message, a new channel. A message can be added to an RFI's Q&A or become a field issue, a potential change order or a daily log entry. The same record conversation opens from the **Chat** button on `correspondence-context-rfi` (`#RFI-142/chat`) and from the header's Chat panel.

- **Screen:** `src/prototypes/chat-home/index.vue`. Module components: `src/modules/chat/components/` (ChatConversation, ChatDetails, ConversationAvatar, NewChannelModal). Data: `src/modules/chat/data/` (seed + session), resolved for the components in `src/modules/chat/view.js`.
- **Library:** Button, StatusChip, Avatar, Chip, Checkbox, HeaderToolIcon, InputV2, SelectV2, SegmentedControl, TabNavigation, ModalV2, Popover, Tooltip, AttachmentThumbnail.
- **Existing candidates:** ThreadList (new `conversation` layout), SlideOverPanel (new `flush`), RecipientField, SmartPicker (through AttachPickerModal), FileTiles, FileViewer, AiSummary, LoadRegion, Skeleton.
- **New candidates (7):** ChatMessage, ChatStream, MessageComposer, ReactionBar, RecordCard, EmojiMenu, and Menu extracted from RecipientField. Proposals in `../components/`.
- **Roles:** GC project manager (default), GC project engineer, Subcontractor (guest: only what they were added to, no New channel), General superintendent (new role `gc_super`).
- **Sandbox, Simulate event:** a message arrives, Carlos mentions you, go offline, back online.

Left out, on purpose or for later: search inside one conversation (the list's search covers message text); a status-change line written into a record conversation when its record moves; a stale mention arriving in Notifications as an Update; creating an RFI from a message (an RFI is raised from the RFI log, D-98); the Chat button on the submittal, change order and drawing screens (only the RFI has it); online status, typing and Seen (D-101).

- **Figma:** Documentation file, page `☉ Chat` ([6073:74](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/?node-id=6073-74)), section `App map — Communication · Chat` (`6073:1143`), plus `6087:2584` and `6092:4196`. Seventeen light-mode frames from library instances, text styles and bound variables, each with a label, numbered notes, pins and entry arrows: 01 the list, 02 a channel at the New line, 03 a thread, 04 Details › Members, 05 RFI-142, 06 Catch up, 07 message states; 08 New message, 09 New channel, 10 hover bar and More menu, 11 Add to Q&A, 12 Create a record; 13 the RFI's Chat panel, 14 a guest (Dave), 15 a closed record (RFI-131), 16–17 phone list and conversation. Avatars use the persona photos (Type=Image); channels and records use icon marks. Five UX flowcharts to the left (x −2560): Structure, Where Chat is reached from, Reading and replying, Starting a conversation, From chat to the record (mirrors `docs/chat/flows.md`). Not drawn yet: the seven new candidates as components on `_ ☉ Candidates` (the frames mark them `[candidate]`).

Checks: `scripts/interact-chat.mjs` (39 checks), `scripts/interact-communication-nav.mjs`, `scripts/smoke-chat-data.mjs`. Demo: [`../chat/demo-guide.md`](../chat/demo-guide.md). Flows: [`../chat/flows.md`](../chat/flows.md).
