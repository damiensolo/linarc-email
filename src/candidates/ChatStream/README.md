# ChatStream (candidate)

The scrolling list of a conversation: day separators, system lines, the *New* line where reading stopped, and the way back to the latest message. It keeps the reader's place when messages arrive.

Proposal, API and open questions: [docs/components/ChatStream.md](../../../docs/components/ChatStream.md). Built 2026-12-18 for Chat (`docs/chat/`).

```js
import ChatStream from '~/candidates/ChatStream/ChatStream.vue';
```

Props and slots only; no module data and no imports from `src/prototypes/` (see `src/candidates/README.md`).
