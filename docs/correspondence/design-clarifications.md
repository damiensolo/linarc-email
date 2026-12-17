# Email: design clarifications for developers

Answers to the design team's review questions on the Email prototype. One section per question: the answer, the rule to build, and where to see it. Answered: 10 of 11.

| # | Question | Answer | Decision |
|---|---|---|---|
| 1 | Does Overdue mean they missed our reply date, or that we owe a reply? | They missed the date we gave them. It is never said of a reply we owe. | D-82 |
| 2 | What does the thread's Delivery tab show? | The last message we sent, one row per recipient, then the event history. | D-83 |
| 3 | What is the bounce notice, and the Phase 1 resend step? | A notice under the failed message with one action. Phase 1 resends to a corrected address; Phase 2 also updates the contact. | D-84 |
| 4 | On a closed RFI or Submittal, is Compose hidden or disabled? | Disabled, with a tooltip. One line replaces the reply box. A Resolved thread is not closed and keeps its reply box. | D-85 |
| 5 | Which layout is final for the files under a message? | A tile each with the name and size below, for sent and received messages. | D-86 |
| 6 | What happens after *Take a photo*, and which icon? | The device's own camera opens; the photo comes back as a chip, then a tile once sent. Camera icon. | D-87 |
| 7 | What is the Phase 1 picker with Linarc Drive only? | *Choose from Linarc Drive*: one list of the drive's files, no drive checkboxes or groups, its own empty state. | D-88 |
| 9 | What replaces *Mark resolved* once a thread is resolved, and which buttons stay? | *Reopen* takes its place. Owner, Follow up and the rest stay; Send reminder goes. The reply box stays. | D-89 |
| 10 | What are the List table's final columns? | Subject, Linked record, Files, From, Owner, Status, Response due, Follow up, Delivery, Last activity, Cost impact, then the row action. Letter is Phase 2. | D-90 |
| 11 | What are the dark-theme colours for the chips, the Overdue count and the shaded message? | The same variables in Dark mode. Amber text changes to yellow/400 to pass contrast; the Overdue count's colour class is fixed. | D-91 |

Code paths are under `src/modules/correspondence/` unless they start with `src/`. Frame numbers are on the [Email page](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4084-9896) of the Documentation file. The demo clock is Friday 16 October 2026.

---

## 1. Overdue means they are late, not us

Frame 01 showed one row (SUB-088) as both Needs action and Overdue.

**Rule**

- Response due is the date we ask the recipient to reply by. It is set on our outgoing message.
- Timing (On track, Due today, Overdue) exists only while the thread is **Waiting on them**. In any other status there is none and the cell shows "—". Compare by calendar day.
- So every Overdue thread is Waiting, and no thread is both Needs action and Overdue.

| Event | Status after | Response due |
|---|---|---|
| We send (compose or reply) | Waiting on them | Starts: the date entered, else the default counted from today |
| We send a reminder | Waiting on them | Unchanged |
| They reply | Needs action | Met, no timing |
| Our message bounces | Needs action, with Delivery failed | Not running: the ask never arrived |
| *Update contact and resend* | Waiting on them | Restarts from today with the working days the first send allowed (at least 1) |
| Promote to a record | Waiting on them | The record's due date |
| Recipient promises a date on the secure link page | Waiting on them | The promised date |
| Mark resolved | Resolved | None |
| Reopen | Needs action if the last message is theirs, else Waiting on them | If Waiting, the earlier date runs again |

Default, in project working days: 3 (plain email, drawing), 7 (RFI), 10 (submittal), 14 (change order). A reply uses the thread's first linked record. A reply we owe has no due date; the team's own target is *Follow up*, which never turns red.

**On screen**

- Email table: Response due shows a red "Overdue · 13 Oct" chip, a yellow Due today chip or the plain date, on Waiting rows only.
- Reading view: one signal per row, the first that applies of Delivery failed, Overdue, Needs action, Follow up.
- *Send reminder* is offered only while Waiting. The CSV export leaves Response due empty otherwise.
- Resend confirmation: "Contact updated and message resent to {email}. Response due is now {date}."
- Notifications: "Response from {name}" (we wait) carries the Due today or Overdue chip. "Reply to {name}" (we owe) carries none. A bounced thread has only the Delivery failed card until it is resent.

**See it**

- Threads: THR-1031 (SUB-088) Needs action · Delivery failed. THR-1025 (PCO-019) Waiting · Overdue 13 Oct. THR-1042 Needs action, no timing.
- Code: `data/threads.js` (`responseDueOf`, `slaFor`), `data/actions.js` (send, resend, promote, receive), `emailColumns.js`, `components/ReadingView.vue` (`signalFor`), `src/modules/notifications/data/items.js`.
- Figma: [the rule note](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5881-12096), [frame 01](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4090-93).
- Checks: `node scripts/smoke-correspondence-data.mjs` fails if a thread that is not Waiting has a timing. `node scripts/smoke-notifications-data.mjs` covers the cards.

**Not built:** a Response due field in the reply composer (a reply always takes the default), and the Response due chip on a record's Email tab. The RFI log's own Overdue is a record due date and is not covered here.

---

## 2. The Delivery tab

**Asked:** the tab sits beside Linked items in the thread's right panel but was never drawn. Needed: one row per recipient, the "Sent by" row and the reminder count.

**Answer:** it is drawn (frames 32 to 34) and the prototype matches. The tab had been built as an event log only; it now opens with the last message.

**Rule**

- Internal roles only. A guest has no Delivery tab.
- **Last message** is the last message we sent on the thread. A reminder or a resend counts. The block is hidden if we have sent nothing.
  - "Sent by {sender} · {time}".
  - One row per recipient: name, company, "Cc" or "Bcc" when it applies, then the state and its time.
  - "Reminders sent: {n} · last {time}", only when n is 1 or more. n counts every reminder on the thread.
- **History** is every delivery event on the thread, newest first: label, actor, time and one line of detail. IP, browser and file hash appear only under a row's *Details*.
- Times read "15 Oct, 09:12".

| State | Shown as | Its time |
|---|---|---|
| Delivered | Word | When we sent it |
| Link opened | Word | The recipient's latest open |
| Files downloaded | Word | The recipient's latest download |
| Delivery failed | Red chip, then "{address}: {server reason}" | The bounce |
| Sending | Word | None |

The tab has no actions. *Update contact and resend* stays on the failed message; after it, the last message is the resend and the row reads Delivered. The Email table's Delivery column is the weakest state in this block.

**See it**

- THR-1042: two recipients (Dave Miller, Files downloaded; Sarah Jenkins, Cc, Delivered) and four history rows. THR-1031: Delivery failed. THR-1025 after *Send reminder*: the count.
- Code: `view.js` (`deliverySummary`, `deliveryRows`), `src/prototypes/correspondence-thread/index.vue` (`DeliveryList`), labels in `src/modules/app/status.js` (`DELIVERY`, `AUDIT_EVENT`).
- Figma: [32, the thread with the tab open](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5891-12336), [33, Delivery failed](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5892-12558), [34, after a reminder](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5892-12629).
- Checks: `node scripts/interact-correspondence-thread.mjs` and `node scripts/interact-correspondence-triage.mjs`, with the dev server running.

**Not built:** the prototype works out each recipient's time from the history events. Production should read it from its per-recipient delivery record.

---

## 3. Bounce notice and resend

**Asked:** draw the notice under a message that bounced, and the Phase 1 resend step. Only Phase 2's *Update contact and resend* was described.

**Rule**

- The action is for internal roles only; a guest sees the notice without it.
- The notice sits under the failed message, after its files: "Delivery failed", then "{address}: {server reason}", with the action at the right.
- **Phase 1:** the action is *Resend*. It opens *Resend message*: the failed address and reason, then *Email address*, pre-filled when the directory holds another address for the person. *Resend* sends the same message and files to that address. The contact is not changed.
- **Phase 2:** the action is *Update contact and resend*. Same modal; it also saves the address to the contact in the project directory.
- After either: the notice goes, the resend shows as a new message, the thread is Waiting on them and Response due restarts (rule 1).

| | Phase 1 | Phase 2 |
|---|---|---|
| Action and modal title | Resend · Resend message | Update contact and resend |
| Field | Email address | New email address |
| Button | Resend | Update and resend |
| Confirmation | "Message resent to {email}. Response due is now {date}." | "Contact updated and message resent to {email}. Response due is now {date}." |
| History | Resent | Contact updated, Resent |

**See it**

- Thread THR-1031: `?p=correspondence-thread-phase1#THR-1031` (Phase 1), `?p=correspondence-thread#THR-1031` (Phase 2).
- Code: `data/actions.js` (`updateContactAndResend`, `updateContact`), `components/FixContactModal.vue` (`update-contact`), `src/candidates/ThreadStream/ThreadStream.vue` (the notice).
- Figma: [35, the notice](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5894-12572), [36, Resend message](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5894-12621), [37, Update contact and resend](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5894-12697).

**Not built:** a bounce on one of several recipients resends to that recipient only in production; the seeded bounces each have one recipient.

---

## 4. Closed record: Compose and the reply box

**Asked:** is Compose hidden or disabled on a closed RFI or Submittal, what does the tooltip say, and what replaces the reply box? Label 13 says a closed RFI can't send email, but frame 06 shows a reply box on a resolved RFI thread, and no closed state was drawn.

**Rule**

- A record is closed when its status is Closed, or Rejected for an RFI. A closed record can't send email.
- On the record's Email tab, *Compose* stays visible but disabled, with the tooltip "Closed RFIs can't send email" ("Rejected RFIs…", "Closed submittals…", "Closed change orders…").
- Under each thread, the reply box gives way to one muted line: "{code} is closed, so email can't be sent from it. Replies that arrive still show here."
- The thread screen and the Email screen's reading pane show the same line when every record the thread links is closed. A thread with an open record, or with none, replies as before.
- A **Resolved** thread is not a closed record. It keeps its reply box, and replying reopens it (rule 1). Frame 06 is correct.
- Inbound replies still land on the thread. *Add to Q&A* and the workflow moves are gone on a closed RFI.

**See it**

- Closed RFI-131 with two Resolved threads: `?p=correspondence-context-rfi#RFI-131` (Email tab), `?p=correspondence-thread#THR-1028`.
- Code: `view.js` (`closedRecordOf`, `closedReplyText`), `components/record/RecordEmailTab.vue`, `src/prototypes/correspondence-context-rfi/index.vue`, `components/ReadingPane.vue`, `src/prototypes/correspondence-thread/index.vue`.
- Figma: [38, the closed Email tab with the tooltip](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5897-12643), [06, the reading pane on RFI-131](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4284-6270), [label 13](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4128-3491).
- Checks: `node scripts/interact-correspondence-thread.mjs` (the line and the disabled Compose), `node scripts/interact-correspondence-rfi-list.mjs` (the Closed view).

**Not built:** reopening a closed record. When it reopens, the reply box comes back by the same rule.

---

## 5. Files on a message

**Asked:** three layouts were drawn for the files under a message: name and size as link rows (frame 02), grey tiles with no size (frame 05), and a tile with the name and size below (frame 22). Which is final, for sent and received messages?

**Answer:** frame 22's tile, everywhere. Frames 02 and 05 are redrawn to match.

**Rule**

- One tile per file, in a row that wraps, 12px apart. Sent and received messages look the same.
- The tile is the library's AttachmentThumbnail (Figma "Image Links Thumbnail"), 88px square:
  - Type=Image when the file has a displayable preview (an image, or a video's poster frame).
  - Type=File otherwise: the file glyph and the extension.
- Under the tile, 88px wide, 12px text:
  - The name on one line, truncated, with the full name in its tooltip.
  - The size, "1.8 MB".
  - "By secure link" when the file went by link, and "Taken 16 Oct, 08:12" for a camera photo. Each goes on its own line, only when it applies.
- Click the tile to open the file in the viewer, which steps through that message's files. Hover or focus shows *Download* and *Open*.
- The same tile appears in the reading pane, an RFI's question and Q&A files, and the secure link page.
- Before sending, files are removable chips in the composer ("name · size", details in a tooltip). Once sent, they become tiles.

**See it**

- THR-1042: `?p=correspondence-thread#THR-1042`. Alex's message has a PNG with a preview and an MP4 by secure link. Dave's reply has a PDF, which shows the glyph.
- Code: `src/candidates/ThreadStream/ThreadStream.vue` (the message files), `components/FileTiles.vue` (the same tile in other places), `components/AttachmentChips.vue` (before sending), `view.js` (`fileView`, `thumbnailUrl`).
- Figma: [02, the thread](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4093-741), [05, the reading pane](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4283-8170), [22, a received file beside the composer's PDF chip](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4238-4463). Their labels carry the rule.

**Not built:** real previews for PDFs. The prototype uses the glyph unless a sample file has a thumbnail.

---

## 6. Take a photo

**Asked:** draw what happens after *Take a photo*, and replace the placeholder icon. The button was also missing from the tool rows in frames 15 and 22.

**Rule**

- *Take a photo* is the second tool in every tool row, after *Attach file*: the thread composer, an internal note, the Compose panel, and a record's Email tab. Icon: Camera (Figma `camera 1-24px`). Tooltip: "Take a photo".
- Tapping it opens the device's camera. This is a system screen, so we don't draw it.
  - On a phone or tablet, the camera app opens.
  - On a desktop, it opens the file picker, showing images only.
  - Cancel returns to the draft with nothing added.
- The photo comes back as a removable chip: "IMG_5120_Site_Photo.jpg · 3.2 MB". Its tooltip reads "3.2 MB · taken 16 Oct, 08:12". The capture time is the file's own timestamp.
- Once sent, the photo is a tile like any file (rule 5), with "Taken 16 Oct, 08:12" under the size.
- Build: an `<input type="file" accept="image/*" capture="environment">` behind the button. There is no in-app camera.

**See it**

- Any composer, for example `?p=correspondence-thread#THR-1042`. On a desktop it opens the file picker; use a phone for the camera.
- Code: `components/MessageTools.vue` (`tools`, the `data-photo-input` input), `data/actions.js` (`newAttachment` keeps `takenAt`), `components/AttachmentChips.vue` (the tooltip), `src/candidates/ThreadStream/ThreadStream.vue` (the "Taken" line).
- Figma: [39, the four steps](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5904-12666). The camera icon is in every tool row, including [15](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4238-3853), [17](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4238-5973) and [22](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4238-4463).
- Checks: `node scripts/interact-correspondence-field.mjs`, with the dev server running.

**Not built:** the photo's location, and a camera inside the app (for example, several shots in a row). The system camera gives one photo per tap.

---

## 7. Linarc Drive picker (Phase 1)

**Asked:** draw the Phase 1 picker, which shows only Linarc Drive: its title, file list and empty state. Frame 19 shows Phase 2, with a checkbox and a group for each drive.

**Rule**

| | Phase 1 (frames 40, 41) | Phase 2 (frame 19) |
|---|---|---|
| Tool tooltip and modal title | Choose from Linarc Drive | Choose from cloud drive |
| Description | Files in this project's Linarc Drive. A pick is sent as a copy. | Files in Linarc Drive and the project's connected drives. A pick is sent as a copy. |
| Drive checkboxes | None | One per drive, Linarc Drive first |
| List | One list, no headings | Grouped by drive |

- Each row has a checkbox, the file name, "{folder} · {date}" on a second line, and the size on the right. A file over 20 MB adds "· by secure link".
- Search covers the file name and folder. Picks show as chips above the list, with "1 selected" before them. The button reads *Attach*, then *Attach 2* for two picks.
- **Empty drive:** the list holds one line, "No files in Linarc Drive yet. Files added to the project's Drive show here." *Attach* stays disabled.
- **No match:** "No files match "{q}". Try a word from the file name or folder." Both phases use this line.
- A pick is copied into the message as a file and is sent like any attachment.

**See it**

- `?p=correspondence-thread-phase1#THR-1042`: the cloud tool in the reply box. `?p=correspondence-thread#THR-1042` shows Phase 2.
- Code: `components/MessageTools.vue` (`linarcOnly`, `driveLabel`), `data/cloud.js` (`pickerCloudFiles(limit, { linarcOnly })`), `src/candidates/SmartPicker/SmartPicker.vue` (`noItemsText`, `searchHint`). The Phase 1 screen provides `emailPhase1` (`src/prototypes/correspondence-thread/index.vue`).
- Figma: [40, the list](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5911-12823), [41, empty](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5911-12948), [19, Phase 2](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4238-7737).
- Checks: `node scripts/interact-correspondence-composer.mjs`, with the dev server running. Its Phase 1 block checks the title, the list and the no-match line.

**Not built:** folders you can browse into. Phase 1 is one searchable list, and the folder is only a second line on each row. The empty drive is drawn only: the seed always has files.

---

## 9. After Mark resolved

**Asked:** what replaces *Mark resolved* once a thread is resolved, and which buttons stay? Only the unresolved state was drawn (frames 23 and 24).

| | Thread page (title bar) | Reading pane (icon buttons) |
|---|---|---|
| Replaced | *Mark resolved* → *Reopen* (outline button) | circle-check → rotate-ccw, tooltip "Reopen" |
| Stays | Owner select, *Follow up* | *Follow up*, *Mark as unread*, *Delete*, *Open thread* |
| Goes | *Send reminder*: nothing is owed | *Send reminder* |

**Rule**

- *Mark resolved*: the status reads **Resolved**, the follow-up date clears, and the stream gains "Marked resolved by {name}". Acknowledgement: "Marked resolved. Nothing is owed on this thread."
- *Reopen*: the status follows the last message again: **Needs action** if it came in, **Waiting on them** if we sent it. The stream gains "Reopened by {name}"; acknowledgement "Reopened."
- The reply box stays (D-85). Sending a reply, or a new inbound message, reopens the thread by itself; no *Reopen* click is needed.
- In the list a Resolved row shows no chip. Only internal roles see *Mark resolved* and *Reopen*; a deleted thread shows neither.

**See it**

- `?p=correspondence-thread#THR-1019` (seeded Resolved; THR-1028 is on closed RFI-131, so it shows the closed line instead of a reply box), or *Mark resolved* on `#THR-1042`. The Email screen's reading pane shows the same.
- Code: `data/actions.js` (`resolveThread`, `reopenThread`), `src/prototypes/correspondence-thread/index.vue` (title-bar actions), `components/ReadingPane.vue` (icon buttons).
- Figma: [42, thread page](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5913-12912), [43, reading pane](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5913-13285), [23](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4366-9159), [24](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4367-9422).

**Not built:** an undo on the acknowledgement. *Reopen* is the way back.

---

## 10. List table columns

**Asked:** update frame 01's table to the final columns. It used layers from another screen; Owner sat outside the frame, Delivery was missing, and the Letter column (Phase 2) was shown.

**Columns, in order** (from `emailColumns.js`; widths in px)

| # | Column | Width | Shows |
|---|---|---|---|
| | Select | 40 | checkbox and row number |
| 1 | Subject | 300 | frozen left; bold while unread |
| 2 | Linked record | 160 | codes and revisions, or "—" |
| 3 | Files | 200 | every file name on the thread (searchable) |
| 4 | From | 230 | "Name · Company"; bold while unread |
| 5 | Owner | 150 | a name, or "Unassigned" |
| 6 | Status | 140 | the triage chip |
| 7 | Response due | 160 | a chip only for Overdue or Due today; otherwise the date as muted text, "—" when none |
| 8 | Follow up | 120 | the team's date, or "—" |
| 9 | Delivery | 140 | the weakest delivery state, a word |
| 10 | Last activity | 130 | "16 Oct, 10:22" |
| 11 | Cost impact | 110 | cost roles only (D-41) |
| | Action | 130 | frozen right: Open · Link to record · Edit · Restore |

**Rule**

- **Phase 1** has no Letter column, no *Notices* quick filter and no Letter type filter field.
- **Phase 2** adds *Letter* (150, "C-0040 · General") after Subject, with the *Notices* quick filter (D-78).
- At 1440px the table scrolls sideways: Subject and the action stay put. Hidden columns (views, read state, attachments, visibility, object type, record, company, last-activity bucket) are filters only.

**See it**

- Phase 1: `?p=correspondence-list-phase1#list`. Phase 2: `?p=correspondence-list#list`.
- Code: `src/modules/correspondence/emailColumns.js` (`emailColumns(onAction, role, { phase1 })`, `emailQuickFiltersPhase1`), `src/prototypes/correspondence-list-phase1/index.vue`.
- Figma: [01, the table at scroll 0](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4090-93), [01b, scrolled right](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5914-13534).

**Fixed in Figma:** the column layers are renamed `Col/<header>` and put in code order at code widths. Letter and an empty leftover column are gone, Follow up is added, and Response due shows "—" as text, not a grey chip.

---

## 11. Dark theme colours

**Asked:** give dark-theme colours for the status chips, the Overdue count and the shaded incoming message. Every frame was light.

**Answer:** use the same variables; their Dark mode gives the colours. Only one value was wrong: amber text. Dark-mode contrast, measured over the dark container #131313 (WCAG AA needs 4.5:1 for the 12px chip label):

| Element | Fill variable → Dark | Text variable → Dark | Contrast |
|---|---|---|---|
| Needs action (amber) | surface/warning/low-subtle → yellow-alpha/200 | text/warning/low → **yellow/400** (was yellow/600) | 7.8:1 (was 4.1) |
| Overdue, Delivery failed (red) | surface/error/subtle → red-alpha/200 | text/error/default → red/400 | 5.4:1 |
| Resolved (green) | surface/success/subtle → green-alpha/200 | text/success/default → green/400 | 7.6:1 |
| Waiting on them (grey) | surface/warning/neutral-subtle → white-alpha/100 | text/warning/neutral → zinc/400 | 5.5:1 |
| Due today (orange) | surface/warning/medium-subtle → orange-alpha/200 | text/warning/medium → orange/400 | 6.1:1 |
| Overdue count (Views) | surface/error/subtle | text/error/default | 5.1:1 |
| Shaded message | surface/primary/muted → slate/800 #282e38 | text/default → zinc/50 | 13.1:1 |

**Rule**

- Build with the variables, never a hex colour, and the theme follows. Chips are StatusChip `fillStyle="outline"` (Figma Style=Subtle).
- The Overdue count's text class is `text-text-error`. `text-text-error-default` matches no class, so the number showed white.
- Light mode is unchanged.

**See it**

- `?p=correspondence-list&theme=dark#reading` (chips, Overdue count) and `?p=correspondence-thread&theme=dark#THR-1042`.
- Code: library `tokens/src/mapped/Dark.json` → `src/styles/tokens.css` (P-072); `src/candidates/ViewsPane/ViewsPane.vue` (`countClass`).
- Figma: variables in the design system file (`mapped`, Dark). Dark frames: [44, list table](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5923-13902), [45, reading pane](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5923-14017), [46, shaded message](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=5923-14227).

**Not built:** the design system library is not published yet, so the Documentation file still shows the old amber until it is.

**Still failing contrast** (proposals, not changed):

- The AI chip, which is Phase 2: in Dark, miscellaneous/fills/violet is violet/200, a light pastel by design, under violet/500 text, 3.05:1. It needs its own pair (for example violet/900 fill with violet/300 text, 5.9:1), because the fill is shared with other components.
- Three chips fail in light mode: amber 2.64:1, orange 3.11:1, red 3.95:1.
