# Notifications: app map and flow charts

The picture is the **Notifications** page of the Documentation file ([`4187:3492`](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4187-3492)), rebuilt on 2026-12-17 in the format of the Custom Forms page: flow charts on the left, app map on the right. This file is its text. When a screen, state or flow changes, update both (F-036).

## App map: 28 frames in six levels

Each frame has a number, a title, the component or route it is built with, numbered pins and a *What is going on here* card. Orange dashed arrows are state changes, blue arrows open another page.

| Level | Frames | Person |
|---|---|---|
| 1 · Bell → Drawer → Views ([`4187:3493`](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4187-3493)) | 01 The bell · 02 Drawer, Needs action · 03 Waiting · 04 Updates · 05 All, one card snoozed · 06 Empty, snoozed, loading, error | Alex, project engineer |
| 2 · One card and what you can do with it ([`6009:2816`](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=6009-2816)) | 07 Card states · 08 More menus · 09 Assign · 10 Mark as critical · 11 Change severity · 12 After the change, history open | Alex; 11 and 12 Sarah, project manager |
| 3 · A Critical arrives while you work ([`6009:2837`](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=6009-2837)) | 13 Banner · 14 Drawer after Acknowledge · 15 The failed message · 16 Update contact and resend · 17 Resolved by the record | Alex |
| 4 · All notifications ([`4187:3494`](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4187-3494)) | 18 The page · 19 Rows ticked · 20 My team · 21 Watching, with a card open | Sarah |
| 5 · Preferences → Cover ([`6009:2878`](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=6009-2878)) | 22 Preferences · 23 Cover is on · 24 What the covering person sees | Sarah; 24 Alex |
| 6 · On a phone, and as a guest ([`6009:2899`](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=6009-2899)) | 25 Menu · 26 Drawer · 27 All notifications · 28 A guest's drawer | Alex; 28 Dave, guest |

## Flow charts

1. **Information architecture.** Four ways in: the bell (drawer: Needs action, Waiting, Updates, All → card → main action, Acknowledge, More), the banner, the rail (All notifications: My responsibilities, My team, Watching → card in a side panel) and the drawer footer (Preferences: preset, matrix, quiet hours, cover).
2. **Product model.** Something happens → is a step owed? No: an Update, never counted. Yes: one item → confirmed critical? Critical (acknowledge within 4 hours) or Important → shown to each person by their part in it → record done? Yes: resolved for everyone, kept 30 days. No: reminders update the same card.
3. **Who gets it.** First yes wins: can't see the record → not shown; your step → Needs action; no owner and you are the fallback → Needs action; covering → Needs action; you asked → Waiting; Critical and you are the project manager → Project oversight; you follow it → Watching; else not shown. Only the three Needs action results count on the bell.
4. **Daily triage.** Bell → drawer → acknowledge a new Critical → read a card → do it now (main action, finish on the record, the item resolves) · someone else's job (Assign) · later (Snooze, still on the bell).
5. **When a Critical arrives.** Banner → main action (thread, Update contact and resend, resolved) · Acknowledge (clock stops, item stays) · Close (clock runs; not seen in 4 hours → the fallback is told).
6. **Raise and lower severity.** Mark as critical needs a reason. Only the project manager can change it back: outcome, reason, a review date for Accepted risk. Owner, due date and history stay.
7. **Out of office cover.** Who and when → the preview splits covered and not covered → Start cover → in both lists → ends on the date or with End cover.
8. **What a card can say.** Five independent values: `severity`, `workStatus`, `timing`, `engagement`, `presentation` (`status-model.md`).

## Where the prototype differs from the map

- **My team can show a Confidential item to someone who is not on it.** The map and `spec.md` §3 leave it out; `teamItems()` (`src/modules/notifications/data/items.js`) filters by the teammate's access, not the viewer's, so Alex sees Sarah's SUB-088 bounce.
- **A resolved *Delivery failed* card** still offers *Update contact and resend* and says the response can't arrive. The map draws *Open thread* without that line (frames 07, 17).
