# MessageComposer (candidate)

Where a message is written: one field that grows, with attach, mention, emoji and formatting under it, files waiting to send, and Send. It replaces the platform's permanent rich-text toolbar.

Proposal, API and open questions: [docs/components/MessageComposer.md](../../../docs/components/MessageComposer.md). Built 2026-12-18 for Chat (`docs/chat/`).

```js
import MessageComposer from '~/candidates/MessageComposer/MessageComposer.vue';
```

Props and slots only; no module data and no imports from `src/prototypes/` (see `src/candidates/README.md`).
