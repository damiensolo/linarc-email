<template>
  <!-- CANDIDATE 2026-12-18: proposed design-system component, see docs/components/ReactionBar.md § EmojiMenu. Not a prototype-local widget.
       Picking an emoji without a modal: a row of the ones used most, a search field and the full set by category in a
       fixed-height scroller, for a Popover beside the control that opened it. The library's EmojiPicker is a modal on
       the legacy Modal (F-062); this reads the same emoji data (`AllEmojiList`) so the set stays one.
       `quickOnly` shows just the row (a reaction from a message's hover bar) with a More button that opens the rest. -->
  <div class="em-root flex flex-col font-label" :class="expanded ? 'em-root--full' : ''" role="group" :aria-label="label">
    <div class="flex items-center gap-space-2 p-space-8">
      <button v-for="e in quick" :key="e" type="button" :class="CELL" :aria-label="`${e}`" @click="$emit('select', e)">{{ e }}</button>
      <Button v-if="!expanded" class="ml-space-4" color-scheme="secondary" variant="minimal" size="small" native-type="button" tooltip="More emoji" aria-label="More emoji" @onClick="expanded = true">
        <template #leftIcon><Plus aria-hidden="true" /></template>
      </Button>
    </div>
    <template v-if="expanded">
      <div class="px-space-8 pb-space-8">
        <InputV2 v-model="query" size="small" placeholder="Search emoji" aria-label="Search emoji" />
      </div>
      <div class="em-scroll overflow-y-auto px-space-8 pb-space-8">
        <section v-for="g in groups" :key="g.category" :aria-label="g.category">
          <h4 class="m-0 py-space-4 text-fontsize-12 font-bold leading-lineheight-16 text-text-subtle">{{ g.category }}</h4>
          <div class="flex flex-wrap gap-space-2">
            <button v-for="e in g.emojis" :key="e.unique_id" type="button" :class="CELL" :title="aliasOf(e)" :aria-label="aliasOf(e)" @click="$emit('select', e.unicode)">{{ e.unicode }}</button>
          </div>
        </section>
        <p v-if="!groups.length" class="m-0 py-space-8 text-fontsize-14 leading-lineheight-20 text-text-subtle">No emoji matches "{{ query }}".</p>
      </div>
    </template>
  </div>
</template>

<script>
import Button from '@/components/Button/Button.vue';
import InputV2 from '@/componentsV2/InputV2/InputV2.vue';
import { emojiBySearch, emojiList } from '@/components/EmojiPicker/AllEmojiList';
import { Plus } from '@development/linarc-icons';

export default {
  name: 'EmojiMenu',
  components: { Button, InputV2, Plus },
  props: {
    /** The row of most-used emoji. */
    quick: { type: Array, default: () => ['👍', '✅', '👀', '🙏', '🎉', '❤️'] },
    /** Start with only the row; a More button opens search and the full set. */
    quickOnly: { type: Boolean, default: false },
    label: { type: String, default: 'Emoji' },
  },
  // select(emoji)
  data() {
    return { query: '', expanded: !this.quickOnly, CELL: 'em-cell flex items-center justify-center rounded-radius-4 border-0 bg-transparent p-space-0 text-fontsize-18 leading-lineheight-24 hover:bg-surface-subtle focus-visible:bg-surface-subtle focus-visible:outline-none' };
  },
  computed: {
    groups() {
      const list = this.query.trim() ? emojiBySearch(this.query.trim()) : emojiList();
      const by = new Map();
      list.forEach((e) => by.set(e.category, [...(by.get(e.category) || []), e]));
      return [...by.entries()].map(([category, emojis]) => ({ category, emojis }));
    },
  },
  methods: {
    aliasOf(e) {
      return String(Array.isArray(e.alias) ? e.alias[0] : e.alias).replace(/_/g, ' ');
    },
  },
};
</script>

<style scoped>
/* A cell is a square of space-32; the full set is eight across and scrolls inside a fixed height, so the popover
   never changes size while the person searches. */
.em-cell {
  width: var(--space-32);
  height: var(--space-32);
}
.em-root--full {
  width: calc(var(--space-32) * 8 + var(--space-2) * 7 + var(--space-16));
}
.em-scroll {
  height: calc(var(--space-124) * 2);
}
</style>
