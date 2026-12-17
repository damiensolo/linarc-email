# Linarc Email — demo guide and script

For whoever runs the demo for clients and leadership, and for the team member who has to explain how the prototype system works. Everything here runs on the prototype in this repo; nothing sends real mail.

## 1. The pitch in one minute

Construction decisions get made in email, and that email lives outside the project record: in personal inboxes, with files too large to attach, with no link to the drawing revision or the RFI it was about, and with no proof of who received what and when. When a claim arrives, the PM rebuilds the story by hand from Outlook. When an email needs to become an RFI, someone re-types it.

Linarc already has Email: an Email tab on every RFI, Submittal and Change Order, and a project Email screen. This project **upgrades that Email**, it does not replace it. Every field and behaviour people have today stays. On top, three bets we want to test with clients:

1. **Context beats a mailbox.** Send from the drawing pin or the RFI you are looking at, and the record and its revision are pinned for you.
2. **Escalation is one step.** Promote an email to a formal RFI with five pre-filled fields while the email stays visible.
3. **Recipients should not have to log in, and mail can't carry the files.** A secure link opens on a phone, shows the pinned revision, streams a 45 MB video, and takes a reply.

And one operating assumption, stated out loud: PMs keep reading mail in Outlook or Gmail. Linarc holds the record. Every message and notification can be answered by replying from any mail client, and forwarded or direct mail to the project address lands in the project. The demo proves that too.

## 2. Before the demo (10 minutes)

Checklist:

- `yarn dev` in the repo. The app is at `http://localhost:5173` (or the port Vite prints; this guide assumes it). Open `/?p=correspondence-context-dwg`.
- Browser window at 1440 wide, light theme. The sandbox bar at the top is **not part of the product**: say so once, then use it. It holds the screen picker, the record picker, **Viewing as** (role), **Simulate inbound email**, **Reset demo data**, and a menu with Theme, simulated loading speed and the screen's Figma frame. `?chrome=0` hides the bar if you want a clean recording; the gear in the top nav brings it back.
- Click **Reset demo data** so every thread is in its starting state (it also clears files attached in earlier runs). The button shows only once something has changed; on a fresh browser there is nothing to reset.
- Have one small photo or PDF on the desktop to drop into Compose in step 5.
- Have a phone ready for Act 1, or use the browser's device mode at 390 wide. The secure link page URL is `/?p=correspondence-portal#tk-marcus-a302`.
- Know the four threads the script touches: `THR-1042` (the clash; Dave has answered, so it needs action and no reply date is running), `THR-1039` (promoted to RFI-142; Kenji's emailed answer arrived this morning and waits for *Add to Q&A*, so it needs action), `THR-1031` (bounced, so it needs action and reads Delivery failed; Confidential; not Overdue, because the message never arrived), `THR-1050` (mail to the project address, unmatched). Of the other eight, seven are resolved threads from the last month, there so the list and its views look real, and `THR-1025` waits on Valerie Chen for the countersigned PCO-019 directive, asked for by 13 Oct: the one Overdue thread (12 threads at reset). Overdue always means they missed the reply date we gave them (D-82).
- Know the three roles in **Viewing as**: GC project manager (sees everything, including cost), GC project engineer (no cost, no Confidential thread they are not on), Subcontractor (guest) (own threads only, no notes, no Delivery, no Promote).
- Decide what to skip. The full script is about 25 minutes without the optional acts (Act 2b and the hybrid moment add 8). Act 2 alone is 10 and carries the strongest moments.
- The script below is also a test: `node scripts/demo-correspondence-walkthrough.mjs <port> <out-dir>` clicks through it as written and asserts every **Point at** (100 checks). Run it after any change to the Email screens; the counts in the steps are the counts at that point in the demo, not at reset.

What not to say: the Drawings sheet and the RFI screens are **stand-ins** for those products. Review the email behaviour on them, not the sheet viewer or the RFI form. The AI summary and the AI-drafted question are mocked text. The sandbox bar is ours, not the product's.

## 3. The script

Format per step: **Do** (the click), **Say** (the talk track), **Point at** (what the audience should see), **Why** (the value you are proving). Keep the talk track short and let the screen do the work.

### Opener (2 min)

**Say.** "This is Linarc's Email, upgraded. Everything you can do today is still here. I'll show you three things on top: sending from where the work is, turning an email into an RFI in one step, and getting an answer from someone who will never log in. And I'll show you that none of it asks your PM to stop using Outlook."

**Do.** Stay on the Drawings sheet. **Point at** the sheet, the single markup cloud at Grid B-4.

### Act 1 · From the drawing to a consultant's phone (7 min)

1. **Do.** Click the cloud at Grid B-4. **Point at** the popover: the markup's text, its author and time, two actions. **Say.** "Alex found a duct clashing with the acoustic cove this morning. The markup already carries the sheet, the revision and the grid."
2. **Do.** Click **Email about this markup**. **Point at** the panel: *Linked record* `A-302 · Rev 3`, the cropped markup preview under it. **Say.** "The record and the revision are pinned. If Rev 4 is issued tomorrow, this message still points at Rev 3, and says so. Nobody will argue about which drawing we meant." **Why.** Bet 1: context captured without a change of habit; the immutable revision pin.
3. **Do.** Click into **To**. **Point at** the list: the sheet's suggested recipients first (the architect, the HVAC sub, the structural engineer), each with avatar, email and company. Type `ken` and press Enter. **Point at** the chip: amber, because Studio West is outside Vanguard. **Say.** "Suggested first, then everyone else already on the project. Anyone outside the company shows amber, so you see at a glance who's external before you send." Optional, if the room likes keyboards: type `dave` + Tab, then Backspace twice (select, remove), or right-click a chip for View contact, Move to Cc, Show email address. Or type `design`: the **Design team** distribution list is one chip (*Design team · 2*, amber: both are outside Vanguard); right-click it for **Show members**.
4. **Do.** In **To**, type `mar` and pick **Marcus Vance · Acoustix Consultants**; he appears as an amber chip. Then type `p.ortiz@acme-glazing.com` and press Enter. **Point at** the line in the list: *p.ortiz@acme-glazing.com isn't in the project directory. Only people on the project can be emailed; add them in My Team › Guests first.* The text stays and nothing is created; clear it. **Say.** "Marcus is the acoustic consultant, already set up as a guest user. Recipients are people on the project, as today. We built adding someone from here by address and took it out for this version; if that comes up in your day, tell us." **Why.** D-60: deferred until customer discovery says the friction is real.
5. **Do.** Under the message, click the **paperclip** (*Attach file*) and pick your photo or PDF. **Point at** the chip it becomes (name and size, ✕ to remove) and the four tools beside the paperclip (**Take a photo**, a link, a cloud-drive file, a record; a photo from the device carries its file time on the chip and the tiles, *Taken <date>, <time>*, D-80). Nothing is attached by default from a drawing; a record's PDF comes in step 14. Then hover the **ⓘ** beside *Attachments* and read it. **Say.** "Any file type, previewed before you send. Today's limit is 20 MB; the help centre tells you to put bigger files in cloud storage and paste a link. Here anything over 20 MB, like a 45 MB site walk video, goes by secure link automatically. Nothing is refused."
6. **Do.** Type one line in **Message**. If anyone asks about formatting, **Point at** the toolbar: text style, bold to strikethrough, colour and highlight, alignment, lists, emoji, link and table (the design system's Text Editor; files go in Attachments, not the editor). Click **Send**. **Point at** the acknowledgement: *Sent with A-302 · Rev 3 at Grid B-4 · Corridor 3E pinned* and **Open in Email**. **Say.** "Sent, pinned, and already a thread in the project." Optional: before sending, **Point at** the **Type** select and *Numbered C-0041 on send* at the top of Compose; pick **Notice** › **Delay notice** to show a letter filled from a template with the project letterhead (D-78), then **Discard draft** to get back to the plain message.
7. **Do.** On the phone (or at 390), open `/?p=correspondence-portal#tk-marcus-a302`. **Point at** sender, project, "Response requested by", the pinned markup with *View the full sheet*, the **Files** tiles (the markup and the 45 MB video, *By secure link*), the reply box. Tap the video tile: it plays full screen; close it. **Say.** "This is what Marcus opens from his mail. No account, no password. He sees exactly which spot on which revision, he plays the video right here, and he answers here or just replies to the email. Both land in the thread." **Why.** Bet 3.
8. **Do.** First tap **Received, I'll answer by then** under the files (the date reads Monday 19 Oct, the date Alex asked for). **Point at** *Sent: received, answering by Monday 19 Oct* and the reply box still there. **Say.** "Most consultants can't answer on the spot. One tap tells Alex it arrived and when to expect it, and the thread waits until then." Then type a reply and **Send**. **Point at** *Reply sent*. Then back on the desktop, open `Communication › Email`: the top row is the clash thread, now from Marcus Vance. Click it, then **Open thread** in the pane header. **Point at** Marcus's reply as an entry, the thread back in **Needs action**, and on the **Delivery** tab *Streamed Site_Walk_Corridor3E_Grid_B4.mp4 from the secure link*. **Say.** "His answer is in the project, with the time it arrived, and we know he watched the video."

### Act 2 · From an email to a formal RFI (10 min)

9. **Do.** Click the **Email** icon in the top nav, then **Open Email** at the bottom of its panel (works from any page). It opens in the **Reading pane** view (D-65). **Point at** the Views pane: All 13 (12 plus the one you sent in Act 1), Needs action 4, Waiting 2 (the one you sent and the PCO-019 thread), Overdue 1 (red), Unmatched 1; the object-type checkboxes; the conversation list with one chip per row only where something is owed or late (five chips: three Needs action, a red Delivery failed on SUB-088, a red Overdue on PCO-019), and three rows in bold: unread for the PM (Kenji's answer, Ray's mail, Elena's reply on RFI-139). **Say.** "This is today's project Email screen with triage added. One signal per status: a chip only where you need to act, a red one only when something failed or someone is late. Overdue means they missed the reply date we gave them; what we owe is Needs action." Click **Overdue**, then **Needs action** in the Views pane. **Point at** the Filter button's badge reading 1. **Say.** "The views and the filter panel are the same thing; nothing in the pane fights the grid." Click the clash thread's row (`THR-1042`, from Marcus Vance since step 8): it opens in the pane on the right; drag the divider. Flip the middle pane's **Preview · List** control to show the one-line layout: **Point at** its column header (From · Subject · Time, as the table's) and tick the header checkbox: the four rows are ticked and the bar reads *4 selected* with Mark as unread, Mark as read, Mark resolved and Delete. **Say.** "Select all works as in the table; the actions are only what you can do with email." Click the header checkbox again to clear them, then flip back to **Preview**. Click the **List** icon in the toolbar's view switcher to show the table with the Status, Response due and Linked record columns, and the **Owner**, **Letter** (the correspondence number and type, D-78) and **Files** (searchable, D-79) columns; tick two rows and **Point at** the selection toolbar: Delete, Mark as unread, Mark as read, Mark resolved, nothing else (no cut or paste on email). Untick them, then back to **Reading pane**; the thread is still open. Optional: **Point at** Drafts (2) and Deleted (1) at the end of the Views pane. **Say.** "Drafts and the bin are where a mail client has them; a deleted email can always be restored."
10. **Do.** Click **Open thread** in the pane header. **Point at** the title bar (subject, thread id, Needs action), the **Summary** with the AI chip. Hover the chip. **Say.** "Three messages or more and you get a summary. It's labelled AI, with the disclaimer, and every bullet has a Source." Click a **Source**. **Point at** the highlighted message. **Say.** "Nothing in the summary is unsourced." **Why.** AI the way a legal reviewer would accept it (D-44). Then **Point at** the files on Alex's first message and click the markup tile. **Point at** the viewer: zoom, **→** to the video, **Download**, Esc to close. Open Apex's sketch on Dave's message: the PDF opens in place. **Say.** "Every file opens where you're reading, with the others from the same message one arrow away." **Why.** Files are part of the record, not a download chore (D-45).
11. **Do.** Scroll to the yellow **Internal team note**. **Say.** "Sarah told Alex to hold off on the $4,200 reply. Apex never sees this." Prove it: in **Viewing as**, pick *Subcontractor (guest)*. **Point at** the note gone, the Delivery tab gone, Promote gone. Switch back to *GC project manager*. **Why.** The visibility model (D-41), shown rather than claimed.
12. **Do.** On **Dave's** message (Marcus's reply offers Promote too, with nothing pre-filled), click **Promote to record**. **Point at** the panel beside the thread with Dave's message highlighted behind it; **Record type** (RFI; Field issue, Potential change order and Daily log entry are the other targets, D-77, D-80); the five fields; the **Drafted by AI** chip on the Question; **Create RFI** disabled. **Say.** "Five fields, pre-filled from the email. The question is drafted from Dave's words, and it says so. You can't create until you've at least looked at it." Click into the Question, change a word. **Point at** the chip turning into *Edited* and the button enabling. **Say.** "Once a person has edited it, it's theirs." **Why.** Bet 2, with the human in the loop.
13. **Do.** Click **Create RFI**. **Point at** the confirmation *RFI-143 created · Open RFI-143*, the event row in the thread, the status now **Waiting on them**, the Linked items panel showing RFI-143. **Say.** "The thread didn't go anywhere. It is now the RFI's email."
14. **Do.** Click **Open RFI-143**. **Point at** the RFI as the product draws it: Type, Due and Status in the title bar with **Route**, the RFI's main action, on its right; **Details · Q&A · Workflow · Email**; Activity and Watchers on the right. On **Details**, the question, the proposed solution, custom details and linked items. Open **Email**: the same thread, Dave's message marked *In Q&A · Step 1*, and **Compose** at the top of the tab (it shows only here, so nobody thinks they're composing an RFI). Click **Compose**. **Point at** *Linked record RFI-143*, To pre-filled with Elena (she has the ball on the Respond step), the subject carrying the RFI's name, Response due = the step's due date, **Attach a PDF of RFI-143** checked. **Say.** "This is today's Email tab, upgraded, and it knows the workflow: who has the ball, when it's due." Close the panel with its ✕ (nothing is sent; the draft is kept until Discard). **Why.** Parity first, then the delta (D-40, D-48).

### Act 2b · The architect answers by email; the RFI closes (6 min, optional)

A. **Do.** Open RFI-142 in the record picker (`#RFI-142`). **Point at** the **Email** tab's count, then open it: Kenji's reply from this morning, sent from Outlook to the thread's reply address with his PDF, **Add to Q&A** in its header, and *Reply received* at the top of Activity. **Say.** "Kenji answered from Outlook, like he always does." (To land a reply live instead, **Simulate inbound email** sends one as Kenji to *Reply to THR-1039*.)
B. **Do.** On the **Email** tab, click **Add to Q&A** on Kenji's message. **Point at** the panel beside the thread: *Response* (he has the ball), the text without "Best regards, Kenji" and the line saying what was left out, his PDF ticked. Click **Add as Step 3**. **Point at** the thread's event *Added to RFI-142 Q&A as Step 3* and the message now *In Q&A · Step 3*. Open **Q&A**: Step 3 with *From email · View message*. **Say.** "Today someone retypes this. Here the answer is on the record in one click, linked to the email it came from, and nothing was sent to anyone." **Why.** D-49: email reaches the formal record without retyping.
C. **Do.** Click **Route**. **Point at** the dialog: *Review · Sarah Jenkins, Vanguard Construction Group · due …*. Route. **Point at** the status *Answered* and the tab bar now offering **Reject · Revise · Approve**.
D. **Do.** Click **Revise**. **Point at** *Notify them by email* already ticked (Kenji is outside Vanguard). Revise. **Point at** *Returned for revision to Kenji…, by email* and **Open in Email**; on **Workflow**, Respond is *Returned*; in **Activity**, *Returned for revision · emailed* next to the email rows. **Say.** "Sending it back is also the email to the architect. One action, and the record says it happened."
E. **Do.** **Route**, **Approve**, **Close**. **Point at** *Closed*, **Compose** disabled with its tooltip. **Say.** "Closed RFIs don't send email, as today." 

### Act 3 · Mail that arrives on its own, and mail that failed (5 min)

15. **Do.** Back on `Communication › Email`, click **Simulate inbound email** in the sandbox bar. Pick *Ray Castellano · SunState Drywall & Framing*, destination *Project address · rmc-04@mail.linarc.io*, subject "Door frames waiting on reader box size", a line of body, the photo attachment. Click **Receive**, then the **Open** link that appears in the sandbox bar (*Received on THR-… (Unmatched)*). **Say.** "Ray didn't reply to anything. He emailed the project address from his phone. It's here, with his photo, and it's Unmatched." **Point at** the photo tile (click it to show it full screen) and *No linked items* in the right panel. **Why.** The hybrid model: mail finds the project without anyone logging in.
16. **Do.** Back on `Communication › Email`, **Point at** the Views pane: Unmatched is now 2. The row actions live in the table, so click the **List** icon in the view switcher, then the **Unmatched** segment (*2 of 15 threads*: the Act 1 email and Act 2b's revision email count too). Click **Link to record** on Ray's row, choose `SUB-088`, **Link**. **Point at** the row leaving Unmatched (*1 of 15 threads*) and, on **All**, the subject gaining the record prefix. **Say.** "One click to put it on the submittal. From now on it's on SUB-088's Email tab." Prove it: click **Submittals** in the top nav, then the **Email** tab. **Point at** Ray's mail under *Email about SUB-088* beside the voltage-mismatch thread, the *Needs action* count on the tab, and **Compose** at the top (SUB-088 pinned, To = Kenji, the PDF attached). **Say.** "Submittals and change orders have the same Email tab as RFIs; the sub's email lives with the submittal." Back to `Communication › Email`.
17. **Do.** Click the **Needs action** segment, then **Open** on `THR-1031` (SUB-088). **Point at** the Confidential chip, the red **Delivery failed** chip, the notice with the SMTP reason, **Update contact and resend**. **Say.** "Valerie's mailbox was migrated. Today you'd see a red icon and hover for the error. Here the notice tells you what happened and offers the fix." Click it, **Point at** the corrected address pre-filled, click **Update and resend**. **Point at** the confirmation (*Contact updated and message resent to vchen@riversidehealth.org. Response due is now 19 Oct.*), the resent message, the notice gone, and the **Delivery** tab with *Contact updated* and *Sent*. **Say.** "The first send never reached her, so she was never late. The reply date starts again now that it has arrived." **Why.** A warning that guides, and the delivery record a claim will need. Then **Point at** the title bar: the thread waits on Valerie again, the **Owner** select reads Sarah Jenkins, *Follow up: 17 Oct*, and **Send reminder** has appeared. Click it. **Point at** the modal: *To Valerie Chen*, the due date, the wording prefilled (*Reminder: we're still waiting on your reply…*), *Reminders sent 0*. Click **Send reminder**. **Point at** the reminder on the thread marked *Reminder* and, on **Delivery**, *Reminder sent · Reminder 1 sent via the Linarc relay*. **Say.** "Chasing is one click, it's counted, and the count is what you show the owner when the claim comes." Optional: **Mark resolved** closes a thread by hand and **Reopen** brings it back; the **Owner** select hands it to a colleague, and so does writing *@Alex* in an internal note.

### The hybrid moment (2 min, optional but strong)

18. **Do.** **Simulate inbound email** again. Pick *Alex Morgan · Vanguard (team, from their own mailbox)*, destination *Reply to THR-1042*, a line of body. **Receive**, **Open**. **Point at** Alex's reply as an outbound message, relayed to the thread's guests, the thread in **Waiting on them**, and the Delivery tab's *Reply received … from the sender's own mailbox* and *Relayed to the thread's guests*. **Say.** "Alex answered from Outlook. He never opened Linarc. The thread, the guests and the record all got it anyway. That is the whole model: your inbox stays your inbox; Linarc keeps the record."

### Close (2 min)

**Say.** "Three things to react to: sending from the drawing with the revision pinned, promote with the drafted question, and the secure link for people and files that don't fit in mail. Which of those did you notice first? And honestly: would you triage here, or in Outlook with the notifications?" Then show the Figma page (menu › Figma) if designers are in the room: "Every screen you saw is also an editable map in the design system, built from the same components."

**Do.** Click **Reset demo data** before the next audience.

## 4. Why it is valuable (the talking points, with their evidence)

| Claim | What to show | Where it comes from |
|---|---|---|
| Nothing you have today is lost | Compose fields: From, To and Cc (now with chips, typeahead and Bcc; recipients already on the project, as today), Subject, rich text, attachments, Attach record PDF; delivery status; auto-threaded replies | Help centre parity table, `00-plan.md` §0; D-40, D-46, D-60 |
| Files open where you read them | Attachment tiles on every message, the composer and the secure link page; the full-screen viewer (image zoom, PDF, video, previous / next, Download); opens from the link recorded on Delivery | D-45; P-048 |
| Email becomes part of the record | Linked record column; the thread on the RFI's Email tab; Link to record on unmatched mail | Spec §4, §9 |
| The revision can't be argued about | The pin `A-302 · Rev 3` and the superseded note on `S-201 Rev 1` | Spec §5; DrawingPinPreview |
| Escalation without re-typing | Promote: five pre-filled fields, the drafted question, one click to an RFI (or a field issue, a PCO or a daily log entry) | Spec §8; D-37, D-77, D-80 |
| AI you can defend | The chip, the disclaimer, Source on every bullet, Create disabled until reviewed, chip gone once edited | D-44 |
| Nothing internal leaks | The guest role: no notes, no cost, no Delivery, no Promote; the link page shows only its own thread | D-39, D-41 |
| Proof when a claim comes | The Delivery tab: sent, bounced, link opened, file downloaded, resent, contact updated | Status model, audit events |
| Your inbox stays your inbox | Simulate inbound: a team member's Outlook reply relayed to the guests; mail to the project address | D-42 (hybrid model) |

Competitive framing, to validate rather than assert: Procore Correspondence, Autodesk Build and Fieldwire also attach email to projects. What they do not do together is the drawing pin with an immutable revision, the one-step promote with a drafted question, and the zero-login page for large files. Listen for which one the client names unprompted.

## 5. How the system works (for the team)

The prototype is not a mock-up. It is a working front end on the real design system, built by a repeatable method. The layers, top to bottom:

1. **The module docs** in `docs/correspondence/`: `00-plan.md` (bets, scope, test tasks, questions, decisions, build order), `spec.md` (the facts each screen needs), `status-model.md` (every status label and tone, one signal per value), `screens.md` (one row per screen with persona, nav, pattern, states, stage). The `spec-to-prototype` skill reads exactly these four files. Standing rules live in `CLAUDE.md`, `docs/5-ui-patterns.md` and `docs/4-decisions.md`.
2. **The data layer** in `src/modules/correspondence/data/`: people (team and guest users), records (drawings, RFIs, submittals, COs), threads, secure links, and `actions.js`, the only place that writes. Everything a person changes goes through the **demo session** (`src/modules/session.js`), overlays the static data, survives a reload, and shows on every screen. **Reset demo data** clears it. Statuses come from `src/modules/app/status.js`; a template never contains a status string.
3. **The screens** in `src/prototypes/correspondence-*/`: Vue 2.7 Options API, plain JS, design-system components imported from the sibling library's source (`@/componentsV2/*`, `@/components/*`). Tokens only, no hex, no raw spacing; `yarn check` enforces it. Navigation is in-document (`router.js`), so the shell never blanks; data loads through `LoadRegion` with the 200 ms skeleton rule, honest slow and error states, and the sandbox's latency switch to review them.
4. **The candidates** in `src/candidates/`: components the design system lacked (SlideOverPanel, ThreadStream, AiSummary, DrawingPinPreview, FileViewer, RecipientField; since the Reading view, ViewsPane, ThreadList and SplitPane), each with a proposal in `docs/components/`, a README, and a row in the backlog. They are built as they will ship (props and slots, no page data), drawn in Figma for the design iteration, and only then promoted into the library.
5. **The Figma map** on the Documentation file's Email page: editable library instances of every screen, numbered labels, arrows for navigation and state change, hotspots on what was clicked. Every text has a style and every colour, padding, gap and radius is bound to a variable. The design review happens there, not on screenshots.
6. **Verification**: `yarn verify` (conventions plus build), `yarn shot <slug>` (light and dark at 1440, 1024 and 390, console errors, overflow), the data smoke test, one interaction script per screen under `scripts/` that drives every demo flow and asserts the result, and one walkthrough per demo guide (`demo-correspondence-walkthrough.mjs`, `demo-notifications-walkthrough.mjs`) that runs the guide as written. Every step ends green before it is recorded.
7. **The record**: one `docs/prototypes/<slug>.md` per screen (components, gaps, verification, design flags), a dated finding in `docs/findings-log.md` for anything that broke or surprised, and the decision register for anything decided.

Sandbox controls that make the demo possible without a backend: the role switcher (`prototype.roles`), the record picker (`prototype.records`), **Simulate inbound email** (`prototype.inbound`: a guest's reply, a team member's reply from their own mailbox, or mail to the project address, with an optional attachment), simulated latency, and the theme toggle.

To add a screen: a row in `screens.md`; a pattern from `5-ui-patterns.md`; data in `data/` and writes in `actions.js`; copy `src/prototypes/_blank/`; register it in `router.js` and `nav.js`; pass 1 with existing components, pass 2 with candidates; `yarn verify` and `yarn shot`; the interaction script; the record; the Figma frame.

## 6. Questions you will get

- **"Is this replacing our email?"** No. It upgrades the Email tab and the Email screen you have, and it is built so a PM can keep working in Outlook. The thread forms either way.
- **"Does the AI send anything?"** Never. It drafts and summarises, it is labelled, and nothing it writes leaves the project or lands in a record until a person edits or confirms it.
- **"What does a subcontractor see?"** Only threads they are on, never internal notes or cost. Switch the role and show it.
- **"What about files over 20 MB?"** They go by secure link; the recipient streams or downloads without an account, and the open is recorded.
- **"How long does a link live?"** 30 days, revocable by the sender, and an expired page offers a new link to the same address.
- **"Is the drawing viewer real?"** No, it's a stand-in. The compose-from-markup flow is the thing being tested.
- **"How much of this is real code?"** All of the front end runs on the production design system's components. The backend is simulated; the data model, statuses and actions are written to map onto the product's.

## 7. Known limits, so you are not surprised

- The sheet and the RFI detail are stand-ins. The AI content is mocked. No real mail is sent or received; **Simulate inbound email** stands in for the mail server.
- Send enables about half a second after you stop typing in the rich-text editor (the product's editor debounces its value).
- The editor's text-style select offers Normal Text and headings; Figma also draws a font and size picker, which the editor doesn't have yet (P-049).
- The sample files are placeholders: the two site photos are the design system's sample photo, so the "door frame" photo doesn't show a door frame. Files you attach stay in this browser until **Reset demo data**.
- The FileViewer is a candidate not yet drawn in Figma. The Compose and composer frames match the prototype's tool row and pickers since 2026-10-28 (Email page, Level 4).
- In Figma, the Project module's side nav has no Email rail and its top nav has no Drawings or RFIs tools, so those frames select the nearest item or none. Those are design-system gaps logged for the team (F-010).
- The modal variant of Promote and the proof-pack export were cut from the MVP on purpose (the Email screen's Download is the correspondence log CSV, D-79, not the proof pack). They are listed as follow-ups in the spec. Of the portal's quick-response buttons, only *Received, I'll answer by then* was built (D-73).

## 8. Quick reference

| Screen | URL | Records |
|---|---|---|
| Email screen | `/?p=correspondence-list` (Reading pane; `#list` opens the table) | — |
| Email thread | `/?p=correspondence-thread#THR-1042` | `THR-1042`, `THR-1039`, `THR-1031`, `THR-1050` |
| RFI stand-in | `/?p=correspondence-context-rfi#RFI-143` | `RFI-143`, `RFI-142` |
| RFI list stand-in | `/?p=correspondence-rfi-list` | — |
| Submittal stand-in | `/?p=correspondence-context-sub#SUB-088` (`#SUB-088/email` opens its Email tab) | `SUB-088` |
| Change order stand-in | `/?p=correspondence-context-co#PCO-019` | `PCO-019` |
| Drawings stand-in | `/?p=correspondence-context-dwg#A-302-Rev3` | `A-302-Rev3`, `S-201-Rev1` |
| Secure link page | `/?p=correspondence-portal#tk-marcus-a302` | `tk-marcus-a302`, `tk-kenji-rfi142`, `tk-expired` |

Useful URL switches: `?theme=dark`, `?latency=slow|fail|fail-once`, `?chrome=0`.

Scripts: `yarn verify`, `yarn shot <slug>`, `node scripts/smoke-correspondence-data.mjs`, `node scripts/interact-correspondence-<list|reading|mail|thread|rfi|rfi-list|dwg|portal|composer|triage|records|groups|link|letters|export|field>.mjs <port> <out-dir>`, `node scripts/shot-record-footer.mjs <port> <out-dir>` (the record Email tabs' sticky composer footer, F-051), `node scripts/shot-views-pane.mjs <port> <out-dir>` (the Views pane's collapsible sections, D-81), `node scripts/latency-correspondence-list.mjs <port>`, and the guide itself: `node scripts/demo-correspondence-walkthrough.mjs <port> <out-dir>` (100 checks).

Figma: Documentation file, page Email (`4084:9896`): Levels 1–3 plus **Level 4 · Compose** (`4237:4926`: the compose panel from the Email screen and from an RFI, full screen, the thread composer's states, the Attach link, cloud drive, record and Discard modals); library `_ ☉ Candidates` page for the candidates (FileViewer not drawn yet).

Docs: `docs/correspondence/` (plan, spec, status model, screens), `docs/prototypes/` (one record per screen), `docs/components/` (candidate backlog), `docs/4-decisions.md` (D-34 onwards; the Reading view is D-65), `docs/findings-log.md` (F-003 onwards).

## 9. Notifications (added 2026-10-26): the second thing this app demonstrates

The same prototype now carries the Notifications upgrade (`docs/notifications/`, D-52): the bell on every screen, a drawer, a banner when a Critical arrives, a full page and preferences. It reads the Email data, so everything above is also its demo data. Run it after Act 3, or on its own. The stakeholder overview and the full standalone Notifications demo script are in `../notifications/overview-and-demo.md`; the acts below are the short form.

### Act 4 · What needs me, and why (8 min)

Start on **Communication › Email** as *GC project engineer* (Alex).

1. **The bell.** Point at the count and its colour: *2 need action, 1 critical, 1 not acknowledged* (a reply owed to Dave, and Kenji's emailed answer to file on RFI-142). Say: today's drawer is a stream of 1,300 unread events; this one counts obligations, and only mine.
2. **Open the drawer.** Critical first: *Respond RFI-142*. Read the reason line aloud: *Critical because the lead-lined partition answer is due today and Carlos Reyes confirmed on site that framing at Grid D-7 has stopped.* Then the evidence quote, *Acknowledge by 11:45 · then Carlos Reyes is told*, and *Waiting on Kenji Takahashi, AIA* (the question is Kenji's to answer; Alex follows it up).
3. **Acknowledge it.** The card stays Critical and Due today; the header turns to *1 critical, acknowledged*; the deadline line goes. Ask the room: is it dealt with? (No. Acknowledgment is awareness, never resolution.)
4. **Tabs.** Needs action: *Reply to Dave Miller* (no due chip: the date on that thread was the one Alex gave Dave, and Dave met it), and Kenji's answer to add to RFI-142's Q&A. Waiting: RFI-143 on Elena, RFI-139 on Sarah (*Waiting on Sarah Jenkins*). Switch the sandbox role to *GC project manager*: RFI-139's review is Sarah's Needs action, the same obligation seen from the other side; the Critical sits under *Project oversight* and is not in her count.
5. **Snooze** (More › *Snooze until next Monday*) on Dave's reply as Alex: it leaves Needs action, the subtotal says *1 snoozed · still in your count*, the bell stays at 2.

### Act 5 · A Critical arrives while you work (4 min)

On **Drawings › Sheet** as Alex, open Compose and type a line. In the sandbox bar: **Simulate event › Critical: Alex's email to Kenji about RFI-142 bounces**. The bar appears under the top nav, the draft is untouched, the bell reads *2 critical, 1 not acknowledged*. Click *Acknowledge* on the bar: it goes, the item stays in the drawer. Later, *Update contact and resend* on the thread resolves it; the drawer's All view keeps it as Resolved.

### Act 6 · Triage at scale, handing over, changing a Critical (6 min)

As Sarah, bell › *View all* (**Notifications › All notifications**): scopes *My responsibilities · My team · Watching*, views cross-linked with the Filter panel, checkboxes only on rows she may acknowledge → *Acknowledge 3*. A row opens its card with *View history*. Then *Preferences*: the preset sets delivery only; locked cells say *Set by Vanguard Construction Group policy*; under *Out of office: cover* choose Alex: the preview says what he will cover and what stays with her (the Confidential thread). *Start cover*; as Alex the drawer shows *Covering for Sarah Jenkins*. Finally, from *Watching*, RFI-142 › More › *Change severity…*: an outcome, a required reason, and the card now reads *Was Critical · Condition resolved …*; History shows *Severity changed*. Switch to Alex: the option reads *Change severity (project manager only)*, disabled; hover it for *Only a project manager can change a Critical item*.

### Talking points

- **Obligations, not events.** One card per obligation; a reminder adds a history row, never a card (Simulate event › Reminder shows it).
- **Explainable counts.** The bell says what it counts; snoozed stays in the total; watching and oversight are never counted.
- **Acknowledge ≠ resolve.** The source record resolves an item; nothing in Notifications closes an RFI.
- **Email and Notifications are one.** A thread's Needs action, Overdue and Delivery failed and an RFI's step are the same obligations in the drawer, on the Email screen and on the record.
- **Critical is explained, not shouted.** The reason, the evidence, the acknowledgment clock and the fallback are on the card; only a project manager can change it, with a reason that is kept.

### Questions you will get

- *Can I turn Critical off?* Only its optional channels; a mandatory delivery policy is per event family (the locked cells), and the obligation itself never goes away.
- *What about finance and safety events?* The catalog is in the preferences' Advanced disclosure; this prototype shows only events whose records exist here (Email, RFIs, drawings).
- *Where is the phone?* The drawer is a full-width sheet at 390 and the bell is a row in the hamburger drawer; a bottom tab is the proposal's open question.

### Quick reference (Notifications)

| Where | What |
|---|---|
| Any Email screen | the bell (count and critical state), the drawer, the banner |
| `?p=notifications-list` | the full page: scopes, views, bulk Acknowledge, a row's card |
| `?p=notifications-preferences` | preset, matrix, quiet hours, cover |
| Sandbox › Simulate event | a Critical bounce, a reminder, a reassignment, a cover start (no remount: a draft survives) |
| Figma | Documentation file › **Notifications** page (`4187:3492`): 28 annotated frames and eight flow charts; the list is in `../notifications/flows.md` |
| Scripts | `demo-notifications-walkthrough.mjs` 80/80 (every step of `../notifications/overview-and-demo.md` §6 as written) · `interact-notifications-drawer.mjs` 32/32 · `interact-notifications-list.mjs` 16/16 · `interact-notifications-prefs.mjs` 16/16 · `smoke-notifications-data.mjs` |
