# EmojiMenu (candidate)

Choosing an emoji in place: six common ones first, the full searchable list behind *More emoji*. Used for reactions and in the composer.

Proposal, API and open questions: [docs/components/EmojiMenu.md](../../../docs/components/EmojiMenu.md). Built 2026-12-18 for Chat (`docs/chat/`).

```js
import EmojiMenu from '~/candidates/EmojiMenu/EmojiMenu.vue';
```

Props and slots only; no module data and no imports from `src/prototypes/` (see `src/candidates/README.md`).
