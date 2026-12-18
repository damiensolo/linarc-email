<template>
  <!-- CANDIDATE 2026-12-18: proposed design-system component, see docs/components/ReactionBar.md. Not a prototype-local widget.
       Reactions under a message or a comment: one pill per emoji with its count; the reader's own are marked (a primary
       outline and tint, plus aria-pressed, so it is never colour alone); a pill toggles the reader's reaction; the
       tooltip says who reacted. `addable` ends the row with an add button that opens the EmojiMenu's quick row.
       Pills are 24 high and never change size when toggled (tabular numbers). -->
  <div class="flex flex-wrap items-center gap-space-4" role="group" :aria-label="label">
    <button
      v-for="r in reactions"
      :key="r.emoji"
      type="button"
      class="rb-pill flex items-center gap-space-4 rounded-radius-round border border-solid px-space-8 font-label text-fontsize-12 leading-lineheight-16 tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-border-primary-focused"
      :class="r.mine ? 'border-border-primary bg-surface-primary-muted text-text-default' : 'border-border-subtle bg-transparent text-text-subtle hover:bg-surface-subtle'"
      :aria-pressed="r.mine ? 'true' : 'false'"
      :aria-label="`${r.emoji} ${r.count}${r.who ? `: ${r.who}` : ''}`"
      :title="r.who"
      :disabled="disabled"
      @click="$emit('toggle', r.emoji)"
    >
      <span class="text-fontsize-14 leading-lineheight-16" aria-hidden="true">{{ r.emoji }}</span>
      <span>{{ r.count }}</span>
    </button>
    <span v-if="addable && !disabled" ref="add" class="flex">
      <button type="button" class="rb-pill flex items-center rounded-radius-round border border-solid border-border-subtle bg-transparent px-space-8 text-icon-inactive hover:bg-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-border-primary-focused" aria-label="Add a reaction" title="Add a reaction" :aria-expanded="open ? 'true' : 'false'" @click="open = !open">
        <SmilePlus :size="14" :stroke-width="1.75" aria-hidden="true" />
      </button>
    </span>
    <Popover :open="open" :anchor="$refs.add" placement="top-start" variant="card" :offset="4" @close="open = false">
      <EmojiMenu quick-only @select="pick" />
    </Popover>
  </div>
</template>

<script>
import Popover from '@/componentsV2/Popover/Popover.vue';
import EmojiMenu from '~/candidates/EmojiMenu/EmojiMenu.vue';
import { SmilePlus } from '@development/linarc-icons';

export default {
  name: 'ReactionBar',
  components: { Popover, EmojiMenu, SmilePlus },
  props: {
    /** [{ emoji, count, mine, who?: "Alex Morgan and Sarah Jenkins" }] in the order they were first used. */
    reactions: { type: Array, default: () => [] },
    addable: { type: Boolean, default: true },
    disabled: { type: Boolean, default: false },
    label: { type: String, default: 'Reactions' },
  },
  // toggle(emoji)
  data() {
    return { open: false };
  },
  methods: {
    pick(emoji) {
      this.open = false;
      this.$emit('toggle', emoji);
    },
  },
};
</script>

<style scoped>
.rb-pill {
  height: var(--space-24);
}
</style>
