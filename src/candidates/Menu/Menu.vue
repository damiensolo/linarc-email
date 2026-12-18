<template>
  <!-- CANDIDATE 2026-12-18: proposed design-system component, see docs/components/RecipientField.md § Chip menu (the
       Figma Menu and Menu Item drawn on `_ ☉ Candidates`). Not a prototype-local widget.
       The rows of a context or overflow menu: a label, an optional leading icon, Default / Hover / Disabled. The host
       places it (a Popover `variant="card"`); this is only the list. Extracted when Chat became the third screen with
       a menu (RecipientField's chip menu and the Notifications card's More menu still carry their own rows).
       Keyboard: Up / Down move, Home / End jump, Enter or Space picks; the first row takes focus when mounted. -->
  <div ref="menu" class="flex min-w-full flex-col py-space-4" role="menu" :aria-label="label" @keydown="onKey">
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      role="menuitem"
      :disabled="item.disabled"
      :title="item.disabled ? item.hint : null"
      class="flex w-full items-center gap-space-8 whitespace-nowrap border-0 bg-transparent px-space-12 py-space-8 text-left font-label text-fontsize-14 leading-lineheight-20 focus-visible:bg-surface-subtle focus-visible:outline-none"
      :class="item.disabled ? 'cursor-default text-text-inactive' : 'text-text-default hover:bg-surface-subtle'"
      @click="$emit('select', item.id)"
    >
      <component :is="item.icon" v-if="item.icon" :size="16" :stroke-width="1.75" class="shrink-0 text-icon-inactive" aria-hidden="true" />
      <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
    </button>
  </div>
</template>

<script>
export default {
  name: 'Menu',
  props: {
    /** [{ id, label, icon?: component, disabled?, hint?: why it is disabled }], at most eight. */
    items: { type: Array, default: () => [] },
    /** Accessible name of the menu. */
    label: { type: String, default: 'Actions' },
    autofocus: { type: Boolean, default: true },
  },
  // select(id)
  mounted() {
    if (this.autofocus) this.$nextTick(() => this.rows()[0] && this.rows()[0].focus());
  },
  methods: {
    rows() {
      return [...this.$refs.menu.querySelectorAll('[role="menuitem"]:not(:disabled)')];
    },
    onKey(e) {
      const rows = this.rows();
      const i = rows.indexOf(document.activeElement);
      const to = { ArrowDown: Math.min(rows.length - 1, i + 1), ArrowUp: Math.max(0, i - 1), Home: 0, End: rows.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      rows[to].focus();
    },
  },
};
</script>
