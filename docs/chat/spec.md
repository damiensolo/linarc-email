# Chat — spec

The rules the screens follow. Where a rule depends on an open question it names it (`00-plan.md` §6) and states the default. There is no PRD; the sources are the recording ([current-state.md](current-state.md)), the navigation decision (D-92, `../navigation/communication-ia.md`) and the Email module's rules where chat touches a record.

## 1. Conversations

| Kind | Named by | Belongs to | Who is in it | Created by |
|---|---|---|---|---|
| **Direct message** | The other people's names | No project (Q-C2) | 2 to 8 people, fixed once sent; adding someone starts a new one | Sending the first message |
| **Channel** | Its creator; can be renamed | One project | Members; open to the project's internal team unless private (Q-C7) | *New channel* |
| **Record conversation** | The record: its number and title | The record's project | The people on the record (assignee, reviewers, watchers) plus anyone added | The first message from the record or from Chat (Q-C8) |

A record has at most one conversation. Its header shows the record's type, number, title and current status, and *Open RFI-142*. The record shows the same conversation (§7).

## 2. The list

- Order: latest message first within each section. Sections: Direct messages, Channels, Records. A section collapses; its header keeps the unread count.
- A row shows: an avatar (the person's photo; stacked for a group; the module icon for a record; a channel mark), the name, the last message as "Carlos: Framing is stopped…" (or "You: …"), the time (today a time, this week a day, older a date), and on the right an unread count.
- **Unread** is bold with a count. A **mention** adds an @ mark. A **muted** conversation shows a muted icon and a dot in place of a count, and never adds to the badge.
- A record row shows the record number as a chip. The Records section has a filter by type (RFI, Submittal, Change order, Punch list item, Schedule activity).
- Views above the list: **All · Unread · Mentions**. Search matches conversation names and people first, then message text; results say which conversation a message is in.
- The project picker filters channels and record conversations (D-92 rule 5). Direct messages always show.
- A person not in a private channel never sees it, its name or a count of it.

## 3. The conversation

- **Day separators**: Today, Yesterday, then the date. Every message has a time; the full date and time is in a tooltip.
- **Grouping**: messages from one person within five minutes share one avatar and name.
- **System lines** (created, renamed, someone added or left, the record's status changed) are centred, muted and have no avatar. They are not messages and can't be replied to.
- **New divider**: a line labelled *New* above the first unread message. Opening a conversation scrolls there, not to the end. *Jump to latest* appears when the person has scrolled up and something arrives.
- **Opening reads it.** The count clears when the conversation is open and the window has focus. *Mark as unread* from a message sets it back.
- **A mention** of the reader is highlighted. Mentions offer project members; in a private channel or a conversation with a guest, mentioning someone who isn't a member asks to add them first.
- **Empty conversation**: says who is in it and what it is for, and puts the cursor in the composer. No fake first message.

## 4. A message

- Content: text with bold, italic, lists and links; files; record cards; mentions.
- **Hover (desktop) or long press (phone)** shows the actions: React, Reply in thread, More. More holds: Edit, Delete, Copy link, Pin, Mark as unread, and on a record conversation *Add to Q&A*; anywhere, *Create RFI* and *Create punch list item* (§7).
- **Reactions**: a row of emoji with counts under the message; the reader's own are marked. A tooltip lists who reacted.
- **Edit** your own message: the composer loads it in place; saved messages say *Edited*. **Delete** your own: confirm, then the message is replaced by *Message deleted*, and its thread stays (Q-C5).
- **Send states**: *Sending…* after 200 ms; *Not sent · Retry* on failure, kept in place with its text and files. No spinner covers the conversation (D-24).
- **Files**: images and video show as tiles, other files as rows with name, type and size (D-86). All open in the FileViewer over the conversation, with previous and next across the conversation's files.
- **Record card**: pasting or picking a record shows its type, number, title, status chip and who has it; the card opens the record. Status comes from `status.js`, never text typed in a template.
- **Pinned** messages are listed in the details panel. A pin shows a small mark on the message.

## 5. The composer

- One field that grows to eight lines, then scrolls. Placeholder "Message Field coordination".
- **Enter sends, Shift+Enter adds a line** on desktop. On a phone, Enter adds a line and the Send button sends.
- Actions under the field, left to right: **Attach** (Upload from computer, Take a photo, Linarc Drive, Attach a record), **Mention**, **Emoji**, **Format** (shows bold, italic, list, link), then **Send** at the right. Send is the only coloured control.
- Files can be dropped anywhere on the conversation or pasted. They wait as tiles inside the composer with a remove button and upload progress; a failed upload says so on its tile and offers Retry.
- Typing `@` opens people; typing `#` opens records (the SmartPicker's ranked list). Arrow keys and Enter pick.
- A draft is kept per conversation. A row with a draft shows *Draft:* in place of the last message.
- A person who can read but not write (a closed record's conversation, D-85) sees a line saying why in place of the composer.

## 6. Threads and details: the right panel

One panel, opened on demand, 400px on desktop and full screen on a phone. It holds a thread or the details, never both.

- **Thread**: the parent message, its replies, a composer. The parent in the conversation shows "3 replies · last reply 10:05" with the repliers' avatars. Replies don't appear in the main conversation. A thread reply to the reader counts as a mention.
- **Details**, in tabs: **About** (for a record: the record card and *Open*; for a channel: its description, who created it and when, private or not), **Members** (rows with photo, name, role, company; *Add people*; remove; an outside person is marked), **Files** (every file in the conversation with who sent it and when; images as a grid), **Pinned**.
- The header's actions open it: *Search in conversation*, *Files*, *Members* (with the count, "1 member"), and a More menu with Mute, Rename, Leave.

## 7. Chat and the record

- A record's screen has a **Chat** button with the conversation's unread count. It opens the conversation in a panel over the record (Q-C9). The panel is the same list of messages and the same composer as in Chat.
- **Add to Q&A** (RFI conversations): copies the message into the RFI's Q&A with its author, time and a link back. The message then shows *Added to Q&A*. Same action as the Email module's (D-49).
- **Create RFI / punch list item** from any message: opens the Email module's promote panel filled from the message and its files (D-77, D-80). The new record's conversation starts with a system line that links to the source message.
- **The record's status changes** appear in its conversation as system lines ("RFI-142 was answered").
- **Chat doesn't change a record.** Nothing typed in chat sets a status, an assignee or a date.
- Chat and Email are separate on a record. Email is for people outside Linarc and for anything contractual; chat is for the team. A message can't be turned into an email in this build.

## 8. Notifications

- The Chat icon counts unread direct messages, mentions and replies in threads the person is in, across every project (D-92). Channels without a mention never add to it.
- A mention the person hasn't read after a working day becomes an Update in Notifications. Chat never creates a Needs action item; only records do (D-55).
- **Mute** stops a conversation adding to the badge unless the person is mentioned.

## 9. Platform behaviour assumed, not built

Real-time delivery; push notifications on a phone; offline queueing (the prototype simulates *Not sent* from the sandbox); message retention and project export; company-wide message search; moving existing Collaboration topics (a topic with a module becomes that record's conversation, the rest become channels, members and files carried over).

## 10. Accessibility and input

- The list is a listbox, the conversation a log (`role="log"`, new messages announced politely). Message actions are reachable by keyboard: Tab to a message, then the same actions as hover.
- Every icon-only control has a tooltip and an accessible name. Touch targets are at least 44px on a phone.
- Nothing depends on colour alone: unread is bold and counted, a mention has a mark, a failed message says *Not sent*.
