# Communication: how people reach Email, Chat and Notifications

Decision D-92, 2026-12-17. Built in this prototype; Chat is a simple stand-in until it has its own spec.

## The structure

**Three header icons for quick access, and one Communication module as the full workspace behind them.**

```
Header (every page)      project picker … Email · Chat · Notifications | Help · Profile
Main menu                Column 1: Portfolio, Project, Scheduler · column 2: Communication (Email, Chat, Notifications), Documentation · Financials & Controls · Field, Quality & Safety (D-93); wider with one-line descriptions (D-94, main-menu.md)
Communication (module)   project picker = filter: current project | All projects
├─ Email                 list, reading pane, thread
├─ Chat                  direct messages · project channels · record conversations
└─ Notifications         Needs action · Waiting · Updates · All · Preferences
```

Email tabs on RFIs, submittals and change orders stay. They show the same conversations, for that record only.

## The rules

1. **An icon opens a panel over the page.** It never takes people away from their work. One panel at a time.
2. **On a record, what is about that record comes first** ("About RFI-142"), then unread, then recent.
3. **A message opens in Communication; a notification opens the record** where the work gets done.
4. **The back button goes back to where you came from (D-102).** A thread or conversation opened from a record has the standard back button, named for the record ("Back to RFI-142", the record number only); opened from the Email list, the same button goes up to the list. List screens have no back control. Moving on inside Communication is navigating Communication: the way back to the record is then the browser's Back. (Until 2026-12-18 a "Back to RFI-142" link sat in the title bar of every Communication screen; it read as a breadcrumb and gave a thread two back controls.)
5. **Communication opens on the project in hand.** All projects is one choice away in the project picker. Items from another project say so.

## What the badges count

| Icon | Question | Counts | Cleared by |
|---|---|---|---|
| Email | What's new to read? | Unread email | Opening it |
| Chat | Who is talking to me? | Unread direct messages and @mentions, not busy channels | Opening it |
| Notifications | What do I owe? | Items that need my action; turns orange for a critical item | Doing the work |

All three count every project.

The profile avatar shows the person's photo, not the blue icon, so the only colour in the header's right side is the counts. A person without a photo keeps the icon.

**Email notifications are part of Notifications only when someone owes something:** a reply, an overdue answer, a failed delivery, mail with no record. Ordinary new mail stays on the Email icon. Merging everything would bury what is owed under what is merely new.

## The flow

```mermaid
flowchart LR
  P[Any page, e.g. RFI-142] --> E[Email icon] --> EP[Email panel]
  P --> C[Chat icon] --> CP[Chat panel]
  P --> N[Bell] --> NP[Notifications panel]
  P --> M[Main menu › Communication] --> CM
  EP -- pick an email --> CM[Communication, that item open]
  CP -- pick a conversation --> CM
  EP -- Open Email --> CM
  CP -- Open Chat --> CM
  NP -- View all --> CM
  NP -- the card's action --> R[The record where the work is done]
  CM -- Back to RFI-142 --> P
```

## Clicks

| Task | Before | Now |
|---|---|---|
| See new email | 1–2, leaves the page | 1, stays on the page |
| Open a specific new email | 2–3 | 2 |
| See what I owe | 1 | 1 |
| Open the full Email page | 1–2 | 2 |
| Return to the record | Browser Back | 1 |

On a phone the header icons are rows in the menu, with their counts, which adds one tap.

## What moved

| Before | Now |
|---|---|
| Announcements icon (Linarc product news) | Help › What's new |
| Support chat icon | Help › Contact support, so it isn't confused with team chat |
| Project › Communication | The Communication module |
| Main menu › Project › Collaboration | Main menu › Communication |

## Open questions

- **Notes.** "Collaboration" was described as "Communications & Notes". Proposed: Notes move to Project › Information. *Product to confirm.*
- **Accent and icon.** Violet is proposed because no menu section uses it; the module icon is a stand-in. The tile says "Comms" because the full word doesn't fit. *Design to confirm.*
- **Email icon in the design system.** Added in code (P-073), not yet drawn in the Figma header component.
- **Chat.** Who can start a channel, whether guests take part, files and search. Planned in [`../chat/00-plan.md`](../chat/00-plan.md) (2026-12-18); its §6 lists these as Q-C1 to Q-C11 with defaults. *Product to confirm.*

## Where it lives in code

Modules, side navs and menu: `src/modules/app/nav.js`. Icons, panels and the way back: `AppShell.vue`, `CommunicationPanel.vue`, `router.js`. Project filter: `scope.js`. Badges and panel contents: `communication.js`. Check: `scripts/interact-communication-nav.mjs`.
