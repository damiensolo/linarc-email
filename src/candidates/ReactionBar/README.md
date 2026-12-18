# ReactionBar (candidate)

Reactions on a message or comment: each emoji with its count, the reader's own marked, and a button to add one. An acknowledgement without a reply.

Proposal, API and open questions: [docs/components/ReactionBar.md](../../../docs/components/ReactionBar.md). Built 2026-12-18 for Chat (`docs/chat/`).

```js
import ReactionBar from '~/candidates/ReactionBar/ReactionBar.vue';
```

Props and slots only; no module data and no imports from `src/prototypes/` (see `src/candidates/README.md`).
