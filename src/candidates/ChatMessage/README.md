# ChatMessage (candidate)

One message in a conversation: who wrote it, when, what they wrote, and what was done with it (files, records, reactions, a thread, the record it became). It lets a reader scan a stream by person and act on one message without leaving it.

Proposal, API and open questions: [docs/components/ChatMessage.md](../../../docs/components/ChatMessage.md). Built 2026-12-18 for Chat (`docs/chat/`).

```js
import ChatMessage from '~/candidates/ChatMessage/ChatMessage.vue';
```

Props and slots only; no module data and no imports from `src/prototypes/` (see `src/candidates/README.md`).
