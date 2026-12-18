# Chat today: the Collaboration screen

What the platform's chat does now, from a screen recording made on 2026-12-18 (113 seconds, project *Multi Family Housing*, signed in as Thomas Cole, PM). Eleven frames are in [`reference/`](reference/). The recording covers the desktop web screen only. It doesn't show a phone, a second person replying, how people are told about a new message, editing or deleting a message, or what a topic looks like from its record.

## What it is

The screen is called **Collaboration** and sits in the Project module. Its unit is the **topic**: a named conversation with members, messages, replies and files.

| Part | What it does today | Frame |
|---|---|---|
| Topic list | A flat list of topic names, newest first. Nothing else on a row: no people, no last message, no time, no unread mark | 01 |
| Module filter | A select beside the page title: All, Change Order, Feeds, Project, Punchlist Item, RFI, Scheduler, Submittals and more. It narrows the list to topics that belong to that kind of record | 02 |
| Add Topic | A modal with one unlabelled field. The creator is the only member | 06 |
| Conversation | Messages with a small avatar, name and date. The first message is always "*name* got created." | 01 |
| Composer | A toolbar (bold, italic, underline, text colour, highlight, emoji, attach, link, table) above a text area, and a send icon | 01, 09 |
| Replies | A reply icon on hover opens a third column, **Replies**, with its own full composer. The message then shows "1 Replies" | 05 |
| Attach a file | Paperclip, then a modal with a drop area, then the system file dialog, then Confirm. The file waits under the text area until the message is sent | 04 |
| View a file | The file's menu has Download and View. View replaces the whole screen | 07 |
| Attachments | The header's paperclip and count replace the conversation with a drop area and the topic's files | 08 |
| Members | "1 members" replaces the conversation with a card for each member | 11 |
| Add members | A modal with a table of people (name, title, company) and checkboxes | 10 |
| Rename | A pencil beside the title opens a modal with one field | — |

## What gets in the way

**Finding the conversation**

1. A row is only a name. People can't tell which topics have something new, who is in them or when they were last used. There is no unread count anywhere.
2. There is no search. The recorded project has more than twenty topics.
3. Many topics are named after a record or a file ("Conduits, Boxes & Risers", "Images.jpeg", "Download.jpg"). The row doesn't say which record it belongs to, and nothing in the conversation links back to it.
4. Changing the filter leaves the old conversation open. In frame 03 the list shows Scheduler topics while the pane still shows *Scoping Wall*, which isn't in the list.
5. There are no direct messages. Asking one person a question means creating a topic and adding them.

**Reading**

6. The topic's creation is shown as a message its creator wrote. A new topic looks like it already has a message.
7. Older messages show a date with no time, and today's show a time with no date. There are no day separators.
8. Message text is small and the pane is otherwise empty. An empty topic doesn't say what to do next.
9. Replies take a third of the screen even when there are none, and the reply column repeats the whole toolbar.

**Writing**

10. The toolbar offers text colour, highlight and a table grid, which chat rarely needs, and has no way to mention a person or link a record.
11. Clicking the link tool with no text selected shows a red error over the composer ("Please add text to add link").
12. Attaching one file takes four steps and two dialogs. Nothing shows that a file can be dropped or pasted into the message.
13. The text area has no placeholder and a manual resize handle.

**Files and people**

14. Viewing a file leaves the conversation. Coming back means closing the viewer and finding the place again.
15. The Attachments and Members views replace the conversation, so a person can't read messages and check who is in the topic at the same time.
16. A new topic has one member. Adding people is a second task behind an unlabelled icon.
17. The people table has no search. Member cards cut the surname ("Thomas C") and show a checkbox with no visible action.

**Presentation**

18. Three accents compete: orange (Add Topic, send), blue (title, buttons) and navy (avatars). The title looks like a link and isn't one.
19. Header actions are unlabelled icons. "1 members" is wrong for one person.
20. Success messages appear over the composer ("Topic Added Successfully") and cover the place the person types next.
21. The module filter is a select above a list, which our own pattern rules out for tables (D-30).

## What is worth keeping

- **Conversations tied to records.** A topic per RFI, change order, punch list item or schedule activity is the thing a general chat tool can't offer. It needs to be visible and linked, not hidden in a name.
- **Replies under a message.** Keeps a busy channel readable.
- **A file list per conversation.** People look for "the photo Carlos sent" by conversation.
- **Explicit membership.** Projects mix companies, so who can read a conversation has to be clear.

## What this changes in the stand-in we built

The `chat-home` screen (D-92) was built to test navigation. Measured against the recording:

| The stand-in assumed | The recording shows | So the redesign |
|---|---|---|
| Three short groups: direct messages, project channels, record conversations | One project holds twenty or more topics, most tied to a record or file | Needs search, an Unread view and a filter by record type; groups collapse |
| Record conversations are one group among three | They are most of what exists today | Treats them as the main case: record chip on the row, the record's status in the header, and the same conversation on the record itself |
| Plain text, no replies, no files | Replies, files and a file list already exist | Must keep all three, or it is a step back for current users |
| Direct messages exist | They don't | Direct messages are new for the platform and need product rules (who can message whom, across projects) |
| Members are fixed | People add and remove members | Needs a details panel with members, and people chosen when a conversation is created |
| Rows show sender, time and a first line (ThreadList) | Rows show a name only | The row design is right; it needs an avatar, an unread count and a mention mark |
