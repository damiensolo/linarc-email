# Chat — plan, open questions and decisions

Module **Chat** (slugs `chat-*`), part of Communication with Email and Notifications (D-92). It replaces the platform's **Collaboration** screen. Companions: [current-state.md](current-state.md) (what the platform does today, from the recording), [spec.md](spec.md) (the rules the screens follow), [status-model.md](status-model.md), [screens.md](screens.md) (screens, states and the component map), [build-brief.md](build-brief.md) (the instructions for the build sessions). Nothing here is built yet except the `chat-home` stand-in. Proposed decisions in §7 become D-rows in `../4-decisions.md` when the user confirms them.

## 0. What the platform does today, and what changes

Full review: [current-state.md](current-state.md).

| Today (Collaboration) | In this plan |
|---|---|
| Flat list of topic names; no unread mark, people, time or search | **Replaced.** Rows with who, the last message, the time and an unread count; search; All · Unread · Mentions |
| A module select above the list (RFI, Change Order, Scheduler…) | **Replaced** by a record-type filter inside the list, and by showing each record's conversation on the record |
| Topics, many auto-named after a record or a file | **Kept and made visible.** Two kinds: *channels* (people name them) and *record conversations* (named by the record, linked both ways) |
| No direct messages | **New.** One-to-one and small group messages |
| Replies in a permanent third column | **Kept as threads** in a right panel that opens only when used |
| Attach through a modal and the system dialog; View leaves the screen | **Replaced.** Drop, paste or pick in the composer; files open in the viewer over the conversation |
| Attachments and Members replace the conversation | **Moved** to a details panel beside the conversation |
| Toolbar with colour, highlight and tables | **Reduced** to bold, italic, lists and links, hidden until asked for; mentions and record links added |
| Creation shown as a message from the creator | **Replaced** by a system line |
| Not found: mentions, reactions, edit and delete, mute, pins, send states, a phone layout | **New** |

## 1. Problem and bets

**Problem.** Collaboration stores conversations but doesn't help anyone keep up with them. People can't see what is new, can't message one person, and can't tell which record a topic is about. So the quick questions that hold up work on site go to text messages and WhatsApp, where the project loses them.

**Bets**, each tested by one part of the build:

1. **People come back when the list tells them what is new.** Unread counts, mentions and the last message on every row, and a Chat badge that counts only what is addressed to the person (D-92). *The conversation list.*
2. **A conversation is worth more next to the record it is about.** The RFI's conversation opens on the RFI and in Chat, shows the RFI's status, and a message can become a Q&A entry, an RFI or a punch list item. General chat tools can't do this. *Record conversations.*
3. **Field people will use it if sending a photo takes one step.** Camera and drop in the composer, large touch targets, and a message that says plainly when it hasn't gone. *The composer and the phone layout.*
4. **Chat stays quick, and anything that matters gets moved to the record.** Chat doesn't become the record. A decision made in chat is promoted with its source kept. *Message actions.*

## 2. Scope

In:

- **Conversation list:** search, All · Unread · Mentions, sections for direct messages, channels and record conversations, a record-type filter, muted and unread states.
- **Conversation:** day separators, grouped messages, system lines, a "New" divider, mentions, reactions, files, record cards, edit and delete, send states (sending, failed with Retry).
- **Composer:** one growing field, Enter to send; attach by drop, paste, upload, *Take a photo* (D-87) or *Linarc Drive* (D-88); mention a person; link a record; emoji; formatting on request; a draft kept per conversation.
- **Threads** in a right panel. **Details** in the same panel: about, members, files, pinned.
- **Starting a conversation:** a new message to one or more people; a new channel (name, people, private or not).
- **Record conversations:** the same conversation in Chat and on the record (RFI first), the record's status in the header, *Add to Q&A* and *Create RFI / punch list item* from a message (the Email module's promote, D-77 / D-80).
- **The header Chat panel** (D-92) updated to the new rows.
- **Catch up:** an AI summary of the unread part of a long conversation (AiSummary candidate).

Out, with the reason:

- **Voice and video calls, voice notes, screen sharing:** a different product; nothing to land on here.
- **Online status, typing indicators, read receipts:** need a real-time service and are unreliable on site. See Q-C6.
- **Message search across the whole company, retention and legal export:** platform policy; described in `spec.md` §9, not built.
- **Bots, integrations, scheduled messages, custom emoji:** not needed to test the bets.
- **Announcements:** the Project module has Bulletin. See Q-C10.

## 3. Personas

The people and records are the Email module's, so a conversation about RFI-142 here is about the same RFI there.

| Persona | Job in Chat | Role in the sandbox |
|---|---|---|
| General Superintendent (Carlos Reyes) | On a phone, on site. Says what is blocked, sends photos, answers in a line. Needs it to work with one hand and poor signal | `gc_super` (new: the field view is the point of bet 3) |
| GC Project Engineer (Alex Morgan) | At a desk. Follows record conversations, chases answers, moves what matters into the RFI | `gc_pe` |
| GC Project Manager (Sarah Jenkins) | Between meetings. Reads what is addressed to her, catches up on channels, decides | `gc_pm` |
| Subcontractor PM (Dave Miller, guest) | Sees only the conversations he was added to. Always marked as outside the company | `guest_sub` |
| Architect, owner's representative | Email, not chat, in this build (Q-C3) | — |

## 4. Demo flows and client test tasks

**Flow 1: what is new.** Any page as Alex → the Chat icon shows a count (direct messages and mentions only) → the panel → open Chat → the list: Carlos (2 unread), RFI-142 (a mention) → *Unread* shows both → open Carlos; the "New" divider marks where to start → reply.
- **Task 1.** "You've been in a meeting for an hour. Find out who needs you." Success: uses the badge or Unread, names both conversations, under one minute.

**Flow 2: a question from site.** `chat-home` at 390px as Carlos → *New message* → Alex → *Take a photo* → type one line → send. Then with the sandbox set to offline: the message shows *Not sent* and *Retry*.
- **Task 2.** "Framing is stopped at the imaging suite. Tell Alex and show him." Success: photo and text sent in under 30 seconds with no help.

**Flow 3: the conversation on the record.** RFI-142 as Alex → *Chat* → the same messages as in Chat → Sarah's message "Kenji answered by email" → *Add to Q&A* → the entry appears on the RFI with a link back to the message.
- **Task 3.** "Sarah says the architect answered. Put the answer where the project will find it in a year." Success: promotes the message, doesn't copy and paste.

**Flow 4: a channel for a crew.** As Sarah → *New channel* → "Level 3 framing", add Carlos and Dave → Dave's row and the header say he is from Miller Drywall → a thread under Carlos's morning message → mute the channel.
- **Task 4.** "Set up a place for the Level 3 framing crew, including the drywall sub. Who can read it?" Success: creates it with people in one pass and can say that Dave is external and sees only this channel.

**Interview.** "What do you use today for a quick question on site? What would have to be true for you to ask it here? Which conversations would you never want outside email?"

## 5. Success measures

Per session: completion without help on Tasks 1 and 2 (target five of six); time to send a photo from a phone; whether anyone copies text by hand in Task 3; whether participants can say who can read a channel; unprompted mentions of record conversations.

After launch: share of project members who send a message each week; messages with a file sent from a phone; record conversations with a promoted message; median time from a mention to a reply.

## 6. Open questions

**Answered 2026-12-18: every default below is confirmed** (the user, "go with all the recommended defaults"). Recorded as D-95 to D-101 in `../4-decisions.md`. The table stays as the record of what was asked.

| # | Question | Changes | Owner | Default |
|---|---|---|---|---|
| Q-C1 | What do we call a named conversation: **Channel** or keep **Topic**? | Copy everywhere | Product | **Channel.** People know it from Slack and Teams. Existing topics that people named become channels; topics tied to a record become record conversations |
| Q-C2 | Do direct messages belong to a project? | The list, the project filter | Product | **No.** A direct message is between people and shows in every project. Channels and record conversations belong to one project |
| Q-C3 | Can people outside the company (subcontractors, architect, owner) use Chat? | Members, labels, the guest role | Product, Security | **Subcontractor guests yes**, only where they were added, always marked. A conversation with an outside person says so in its header. Architect and owner stay on email |
| Q-C4 | May we drop text colour, highlight and tables from the composer? | Composer | Product | **Yes.** Old messages that use them still display |
| Q-C5 | Edit and delete: any limits? Is chat part of the project record? | Message menu, deleted state | Product, Legal | **Edit your own at any time**, marked *Edited*. **Delete your own**, leaving *Message deleted*. Nothing is removed from the project's export |
| Q-C6 | Online status, typing and "Seen"? | Avatar, stream | Product, Engineering | **None in this build.** Rows show role and company, which matter more across companies |
| Q-C7 | Who can create a channel, and can people browse channels they aren't in? | New channel, the list | Product | **Any internal project member** creates one. Channels are open to the project's internal team unless marked private. Guests never browse |
| Q-C8 | What creates a record conversation today? The recording shows topics named after files and activities | The list, empty conversations | Product | **The first message creates it**, so the list has no empty record conversations |
| Q-C9 | Where does chat sit on a record: a tab beside Email, or a panel? | RFI, submittal and change order screens | Design | **A panel opened from a Chat button** in the record's header, so it works over any tab (SlideOverPanel, D-34) |
| Q-C10 | *Feeds* is a filter value in Collaboration, and Project has *Bulletin*. Do either become part of Chat? | Scope | Product | **Neither.** Left as they are until someone explains what Feeds holds |
| Q-C11 | Is *Catch up* (AI summary of unread messages) wanted in the first test? | Stream | Product | **Yes, last in the build order**, so it can be dropped without touching anything else |

## 7. Proposed decisions

Confirmed 2026-12-18 and numbered in `../4-decisions.md`: D-95 (name), D-96 (three kinds), D-97 (one conversation, two places), D-98 (chat is not the record), D-99 (one panel), D-100 (the composer), D-101 (the other defaults).

- **Collaboration becomes Chat**, under Communication (extends D-92). The word *Collaboration* leaves the product.
- **Three kinds of conversation:** direct message, channel, record conversation. One list, one conversation layout for all three.
- **A record conversation is one conversation in two places:** Chat and the record. Neither is a copy.
- **Chat is not the record.** Decisions are promoted to the record with a link to the message; chat is never the only place an answer lives.
- **One panel on the right** for a thread or for details, never both, never permanent.
- **The composer is one field.** Formatting, files, mentions and records are actions under it; nothing opens a modal to attach a file.

## 8. Build order

Steps and their checks are in [build-brief.md](build-brief.md). In short:

0. **Done 2026-12-18.** This folder.
1. Confirm §6 and §7. Candidate proposals and backlog rows.
2. Data: kinds, messages, threads, files, reactions, mentions, record links, system lines, send states; seed every state.
3. The list, the conversation and the composer, phone to desktop.
4. Threads, reactions, edit and delete, the details panel, new message and new channel, mute.
5. Record conversations on the RFI, record cards, promote from a message, the header panel.
6. Catch up.
7. Demo guide and walkthrough script.

Each step ends with `yarn verify`, `yarn shot` in both themes at three widths, its interaction script, and its frames on the Figma app map (F-036).
