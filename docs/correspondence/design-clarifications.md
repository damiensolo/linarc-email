# Email: design clarifications for developers

Answers to the design team's review questions on the Email prototype. One section per question: the answer, the rule to build, and where to see it. Answered: 4 of 11.

| # | Question | Answer | Decision |
|---|---|---|---|
| 1 | Does Overdue mean they missed our reply date, or that we owe a reply? | They missed the date we gave them. It is never said of a reply we owe. | D-82 |
| 2 | What does the thread's Delivery tab show? | The last message we sent, one row per recipient, then the event history. | D-83 |
| 3 | What is the bounce notice, and the Phase 1 resend step? | A notice under the failed message with one action. Phase 1 resends to a corrected address; Phase 2 also updates the contact. | D-84 |
| 4 | On a closed RFI or Submittal, is Compose hidden or disabled? | Disabled, with a tooltip. One line replaces the reply box. A Resolved thread is not closed and keeps its reply box. | D-85 |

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
