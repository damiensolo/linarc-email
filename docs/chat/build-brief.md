# Chat — build brief for Claude Code

Instructions for the sessions that build the Chat redesign in this repo. Start a session with: *"Follow `docs/chat/build-brief.md`, step N."* One step per session; each step leaves the app working and verified.

## The goal

Replace the `chat-home` stand-in with a chat people on a construction project would choose over text messages: quick to read, one step to send a photo from site, and tied to the records the conversation is about. It must look and behave like the rest of Communication (Email, Notifications) and be built from the design system, with the new parts written as reusable candidates.

## Read first, every session

1. `CLAUDE.md` (always-on rules) and the `spec-to-prototype` skill (the workflow; this brief only adds what is specific to Chat).
2. `docs/chat/00-plan.md` §6 and §7. **If a question that changes your step has no confirmed answer, build to its default and say so in your closing reply.** Stop and ask only if the default can't work.
3. `docs/chat/spec.md`, `status-model.md`, and your step's rows in `screens.md`.
4. `docs/5-ui-patterns.md`, `docs/navigation/communication-ia.md`, `docs/components/README.md`.
5. The Email reading view as the model for layout and density: `src/prototypes/correspondence-list/` and its record in `docs/prototypes/`.

`docs/chat/current-state.md` and `reference/` show the screen being replaced. Read them once to know what current users expect; don't copy anything from them.

## Rules specific to Chat

- **Keep the slug `chat-home`** and its hash links (`#chat-rfi-142`); the header panel, the router and `scripts/interact-communication-nav.mjs` depend on them. That script must still pass after every step.
- **People and records come from the Email module's data** (`~/modules/correspondence/data`). Don't add a second set of people or RFIs. Chat's own data stays in `src/modules/chat/data/`; what a person does goes through `src/modules/session.js`.
- **Seed every state** in `screens.md` §2 so each can be opened by link, without the sandbox (a drawn state that needs the sandbox reads as missing). Dates relative to `TODAY`. Mark the file `// PLACEHOLDER DATA`.
- **Messages read like a job site**: short, specific, about real work (deliveries, inspections, a stopped crew, a missing answer). No filler text.
- **Candidates are built as they will ship**: props and slots, no chat data inside, no imports from `src/prototypes/` or `src/modules/chat/`. ChatMessage must work for a record comment with no reactions and no thread.
- **No real-time tricks.** No timers that fake typing or arrivals. New messages come from the person or from the sandbox's Simulate control.
- **No sandbox affordances inside the screen** (offline, simulate, role): they go in the sandbox bar.
- **The conversation never goes blank**: opening a conversation keeps the list in place; loading follows D-24 through `createLoad` and LoadRegion.
- **Phone first for the composer and the message actions.** Check 390px before 1440px.
- **Copy**: sentence case, "1 member", no "successfully". Sending a message shows the message, not a toast.

## Steps

### Step 1. Confirm and propose

- Put §6's open questions to the user (the ones still at their default), record the answers in `00-plan.md`, and add the confirmed §7 decisions to `docs/4-decisions.md`.
- Check the component map in `screens.md` §4 against the library and the Figma V3.2 component list (EmojiPicker tokens and dark theme, Tag or badge for counts, TextEditorV2's tiptap hooks, ContextMenu and MenuBox against the Figma Menu). Correct the map where it is wrong.
- Write the five proposals from `docs/components/_template.md` (ChatMessage, ChatStream, MessageComposer, ReactionBar, RecordCard) and add their rows to `docs/components/README.md` at `proposed`. Note the ThreadList and TextEditorV2 extensions and the Menu extraction.
- No screen code. Done when the proposals are written and the user has seen the list of defaults taken.

### Step 2. Data

- Extend `src/modules/chat/data/`: the three kinds (spec §1); messages with `parentId` for threads, files, reactions, mentions, record links, system lines, edited and deleted, delivery state; pins; mute; drafts; channel access and description.
- Session actions: send, retry, edit, delete, react, pin, mark unread, mute, create channel, create direct message, add and remove members, promote.
- Add the superintendent role (`gc_super`, Carlos Reyes) to the roles the Chat screen offers.
- Add the status-model values to `src/modules/app/status.js`.
- Seed: at least eight direct messages, six channels (one private, one with a guest, one muted) and ten record conversations across RFIs, submittals and change orders, so search, filters and collapsing have something to do; one long conversation for Catch up; one of every message state.
- Write `scripts/smoke-chat-data.mjs` (counts per role, the guest sees only their conversations, the badge matches D-92, every action). Done when it and `yarn verify` pass and the stand-in still renders.

### Step 3. The list, the conversation, the composer

- States 1 to 6, 13, 16 and the phone states in `screens.md` §2.
- Build ChatMessage (without reactions and thread summary yet), ChatStream and MessageComposer as candidates; extend ThreadList and TextEditorV2. Pass 1 with existing components first, as the skill says.
- Done when: `yarn verify`; `yarn shot chat-home` and `chat-home#chat-rfi-142` clean in both themes at 1440, 1024 and 390; `scripts/interact-chat.mjs` covers open, read clears the count, send with Enter, attach by the picker, mention, search, Unread, back on a phone; each `?latency=` case; the frames for these states are on the Figma app map.

### Step 4. Depth

- States 7 to 12: message actions, edit, delete, send failure and Retry, reactions (ReactionBar), threads and details in the right panel, new message, new channel, mute, the outside-person and read-only headers.
- Extract Menu. Run the state-change check on every new interactive candidate (no size change at rest, focus or pressed).
- Done as step 3, with the script extended and the new frames in Figma.

### Step 5. Chat and the record

- RecordCard; the record conversation's header; the Chat button and panel on `correspondence-context-rfi`; Add to Q&A; Create RFI and punch list item through the existing promote panel; status-change system lines; the header Chat panel's rows; the stale-mention Update in Notifications.
- Done when a message promoted in Chat appears in RFI-142's Q&A with a working link back, in both directions, after a reload; the Email and Notifications interaction scripts still pass.

### Step 6. Catch up

- AiSummary above the New divider of a long unread conversation, with its evidence line pointing at messages; loading and failed states. Remove cleanly if Q-C11 is answered no.

### Step 7. Demo

- `docs/chat/demo-guide.md` from the four flows in `00-plan.md` §4, quoting copy from the UI, and `scripts/demo-chat-walkthrough.mjs` that runs it as written.
- `docs/chat/flows.md` describing the Figma app map.

## Figma, every step

- A **Chat** page in the Documentation file (`9ANM41f3QwNjt27Sl08i8O`) in the format of the Notifications page (the reference for app maps): light-mode frames as library instances, numbered labels with the route line, labelled arrows, every text style and variable bound (F-055). Update frames in the same step that changes what they show (F-036).
- Candidates are drawn on the library file's `_ ☉ Candidates` page with variables bound. **Ask before publishing a library.**

## Closing reply for each step

Say: the URL (`/?p=chat-home` and the hashes worth opening), what passed and what didn't with the output, the component count (existing, extended, candidates), which defaults were built against, the Figma frames added or changed, and what needs a decision. Add a `docs/findings-log.md` entry for anything that broke or surprised you, when it happens.
