<template>
  <!-- CANDIDATE 2026-11-04: proposed design-system component, see docs/components/ThreadList.md. Not a prototype-local widget.
       A compact list of conversations for a reading pane (the Email screen's Reading view): one row per thread with
       who wrote last, when, the subject, the first line of the last message, a paperclip when files are attached, and a
       `status` slot for one signal (a chip or a muted word; the host decides, status.js). Two layouts (D-67,
       2026-11-06): `preview` (three lines, the snippet under the subject) and `list` (one line: sender, subject, signal,
       time; the dense view, as a mail client's). An `unread` item reads bold (sender and subject), as a mail client.
       `selectable` (D-68) puts a Checkbox at the left of every row: ticking emits `check({ id, checked })` and never
       selects the row, so a thread can be read while others are ticked for a bulk action the host offers. The `list`
       layout has a column header as the DataGrid's (D-71): From (124px) · Subject · Time, sticky at the top of the
       scroll, with a select-all Checkbox (indeterminate while some rows are ticked) that emits `check-all(checked)`.
       `conversation` (2026-12-18, Chat): two lines for a chat list. A `leading` slot (an Avatar, a channel or record
       icon), the name and time, then the last message with what needs the reader: an unread `count` (a pill), an @
       mark for a `mention`, a muted icon, and *Draft:* before an unsent text. Unread is bold plus the count, never
       colour alone; a muted row shows a dot in place of the count.
       Rows are hairline-divided (D-17); the selected row carries surface/datatable/row-active (the grid's active row)
       and aria-selected; hover is surface/datatable/row-hover, as a grid row.
       Keyboard: a listbox; Up / Down move the selection, Home / End jump, Enter opens (`open`). Loading shows Skeleton
       rows in the final layout; empty shows `emptyText` as plain text (§3). Entries arrive resolved: no module data. -->
  <div class="tl-root flex min-h-0 w-full flex-col overflow-y-auto" :aria-busy="loading ? 'true' : null">
    <div v-if="loading" aria-hidden="true" class="flex flex-col">
      <template v-if="layout === 'list'">
        <div v-for="n in loadingRowCount" :key="n" class="flex h-space-40 items-center gap-space-12 border-b border-border-subtle px-space-16">
          <Skeleton size="sm" class="w-space-124" /><Skeleton size="sm" class="flex-1" /><Skeleton size="sm" class="w-space-40" />
        </div>
      </template>
      <template v-else>
        <div v-for="n in loadingRowCount" :key="n" class="flex flex-col gap-space-4 border-b border-border-subtle px-space-16 py-space-12">
          <div class="flex items-center justify-between gap-space-8"><Skeleton size="sm" class="w-space-124" /><Skeleton size="sm" class="w-space-40" /></div>
          <Skeleton size="sm" class="w-full" />
          <Skeleton size="sm" class="w-space-124" />
        </div>
      </template>
    </div>
    <p v-else-if="!items.length" class="m-0 px-space-16 py-space-16 font-label text-fontsize-14 leading-lineheight-20 text-text-subtle">{{ emptyText }}</p>
    <!-- list: a column header as the DataGrid's (D-71), sticky at the top of the scroll; the Checkbox ticks every row -->
    <div
      v-if="!loading && items.length && layout === 'list'"
      class="tl-head sticky top-0 z-10 flex h-space-40 shrink-0 select-none items-center gap-space-12 border-b border-border-subtle bg-surface-datatable-header px-space-16 font-label text-fontsize-12 font-semibold uppercase leading-lineheight-16 tracking-letterspacing-4 text-text-subtle"
      role="row"
    >
      <span v-if="selectable" class="tl-check flex shrink-0 items-center" role="columnheader">
        <Checkbox :value="allChecked" :indeterminate="someChecked && !allChecked" size="small" aria-label="Select all conversations" @input="$emit('check-all', $event)" />
      </span>
      <span class="w-space-124 shrink-0 truncate" role="columnheader">From</span>
      <span class="min-w-0 flex-1 truncate" role="columnheader">Subject</span>
      <span class="w-space-48 shrink-0 text-right" role="columnheader">Time</span>
    </div>
    <div v-if="!loading && items.length" ref="list" role="listbox" :aria-label="label" :aria-multiselectable="selectable ? 'true' : null" :aria-activedescendant="selectedId ? rowId(selectedId) : null" tabindex="0" class="flex flex-col outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-primary-focused" @keydown="onKey">
      <div
        v-for="item in items"
        :id="rowId(item.id)"
        :key="item.id"
        role="option"
        :aria-selected="item.id === selectedId ? 'true' : 'false'"
        :aria-checked="selectable ? (isChecked(item.id) ? 'true' : 'false') : null"
        :data-unread="item.unread ? 'true' : null"
        :data-checked="isChecked(item.id) ? 'true' : null"
        class="tl-row flex cursor-pointer border-b border-border-subtle px-space-16 font-label"
        :class="[
          item.id === selectedId ? 'bg-surface-datatable-row-active' : isChecked(item.id) ? 'bg-surface-datatable-row-hover' : 'hover:bg-surface-datatable-row-hover',
          layout === 'list' ? 'tl-row--list h-space-40 items-center gap-space-12' : layout === 'conversation' ? 'tl-row--conversation items-center gap-space-12 py-space-10' : 'tl-row--preview gap-space-12 py-space-10',
        ]"
        @click="$emit('select', item.id)"
        @dblclick="$emit('open', item.id)"
      >
        <!-- the checkbox (D-68): its click ticks, never selects; preview rows keep it on the first line -->
        <span v-if="selectable" class="tl-check flex shrink-0 items-center" :class="layout === 'list' ? '' : 'h-space-20'" @click.stop @dblclick.stop>
          <Checkbox :value="isChecked(item.id)" size="small" :aria-label="`Select ${item.subject}`" @input="$emit('check', { id: item.id, checked: $event })" />
        </span>
        <!-- list: one line -->
        <template v-if="layout === 'list'">
          <span class="w-space-124 shrink-0 truncate text-fontsize-14 leading-lineheight-20 text-text-default" :class="item.unread ? 'font-bold' : 'font-medium'">{{ item.from }}</span>
          <span class="min-w-0 flex-1 truncate text-fontsize-14 leading-lineheight-20 text-text-default" :class="item.unread ? 'font-bold' : ''">{{ item.subject }}</span>
          <slot name="status" :item="item" />
          <Paperclip v-if="item.hasAttachments" :size="14" :stroke-width="2" class="shrink-0 text-icon-inactive" aria-label="Has attachments" />
          <span class="w-space-48 shrink-0 text-right text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ item.time }}</span>
        </template>
        <!-- conversation: leading slot, name and time, last message with the unread signals -->
        <template v-else-if="layout === 'conversation'">
          <span v-if="$scopedSlots.leading" class="flex shrink-0 items-center"><slot name="leading" :item="item" /></span>
          <div class="flex min-w-0 flex-1 flex-col gap-space-2">
            <div class="flex items-baseline gap-space-8">
              <span class="min-w-0 flex-1 truncate text-fontsize-14 leading-lineheight-20 text-text-default" :class="item.unread ? 'font-bold' : 'font-medium'">{{ item.from }}</span>
              <span class="shrink-0 text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ item.time }}</span>
            </div>
            <div class="flex items-center gap-space-8">
              <span class="min-w-0 flex-1 truncate text-fontsize-12 leading-lineheight-16" :class="item.unread ? 'font-bold text-text-default' : 'text-text-subtle'"><span v-if="item.draft" class="font-bold text-text-default">Draft: </span>{{ item.subject }}</span>
              <BellOff v-if="item.muted" :size="14" :stroke-width="2" class="shrink-0 text-icon-inactive" aria-label="Muted" />
              <AtSign v-if="item.mention" :size="14" :stroke-width="2.5" class="shrink-0 text-icon-primary" aria-label="Mentions you" />
              <span v-if="item.count && item.muted" class="tl-dot shrink-0 rounded-radius-round bg-icon-inactive" :aria-label="`${item.count} unread`" />
              <span v-else-if="item.count" class="tl-count flex shrink-0 items-center justify-center rounded-radius-round bg-surface-primary px-space-4 text-fontsize-12 font-bold leading-lineheight-16 tabular-nums text-text-default-invert" :aria-label="`${item.count} unread`">{{ item.count > 99 ? '99+' : item.count }}</span>
            </div>
          </div>
        </template>
        <!-- preview: sender and time, subject, snippet with the signal -->
        <div v-else class="flex min-w-0 flex-1 flex-col gap-space-2">
          <div class="flex items-baseline gap-space-8">
            <span class="min-w-0 flex-1 truncate text-fontsize-14 leading-lineheight-20 text-text-default" :class="item.unread ? 'font-bold' : 'font-medium'">{{ item.from }}</span>
            <span class="shrink-0 text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ item.time }}</span>
          </div>
          <span class="truncate text-fontsize-14 leading-lineheight-20 text-text-default" :class="item.unread ? 'font-bold' : ''">{{ item.subject }}</span>
          <div class="flex items-center gap-space-8">
            <span class="min-w-0 flex-1 truncate text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ item.snippet }}</span>
            <Paperclip v-if="item.hasAttachments" :size="14" :stroke-width="2" class="shrink-0 text-icon-inactive" aria-label="Has attachments" />
            <slot name="status" :item="item" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { AtSign, BellOff, Paperclip } from '@development/linarc-icons';
import Checkbox from '@/components/Checkbox/Checkbox.vue';
import Skeleton from '~/candidates/Skeleton/Skeleton.vue';

let seq = 0;

export default {
  name: 'ThreadList',
  components: { AtSign, BellOff, Paperclip, Checkbox, Skeleton },
  props: {
    /** [{ id, from, time, subject, snippet, hasAttachments, unread? }] in display order; `conversation` rows also read count, mention, muted, draft. */
    items: { type: Array, default: () => [] },
    selectedId: { type: String, default: '' },
    /** `preview` (three lines), `list` (one line) or `conversation` (two lines with a leading slot, for chat). */
    layout: { type: String, default: 'preview', validator: (v) => ['preview', 'list', 'conversation'].includes(v) },
    /** A Checkbox per row; `checkedIds` says which are ticked (D-68). */
    selectable: { type: Boolean, default: false },
    checkedIds: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    loadingRowCount: { type: Number, default: 8 },
    emptyText: { type: String, default: 'No email matches.' },
    label: { type: String, default: 'Conversations' },
  },
  // select(id) · open(id) · check({ id, checked }) · check-all(checked)
  data() {
    seq += 1;
    return { uid: `tl-${seq}` };
  },
  computed: {
    allChecked() {
      return this.items.length > 0 && this.items.every((i) => this.isChecked(i.id));
    },
    someChecked() {
      return this.items.some((i) => this.isChecked(i.id));
    },
  },
  watch: {
    selectedId(id) {
      this.$nextTick(() => this.reveal(id));
    },
  },
  methods: {
    rowId(id) {
      return `${this.uid}-${id}`;
    },
    isChecked(id) {
      return this.checkedIds.includes(id);
    },
    reveal(id) {
      const el = id && document.getElementById(this.rowId(id));
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    },
    onKey(e) {
      const ids = this.items.map((i) => i.id);
      if (!ids.length) return;
      const i = ids.indexOf(this.selectedId);
      let next = null;
      if (e.key === 'ArrowDown') next = ids[Math.min(ids.length - 1, i + 1)];
      else if (e.key === 'ArrowUp') next = ids[Math.max(0, i - 1)];
      else if (e.key === 'Home') next = ids[0];
      else if (e.key === 'End') next = ids[ids.length - 1];
      else if (e.key === ' ' && this.selectable && this.selectedId) {
        e.preventDefault();
        this.$emit('check', { id: this.selectedId, checked: !this.isChecked(this.selectedId) });
        return;
      } else if (e.key === 'Enter' && this.selectedId) {
        e.preventDefault();
        this.$emit('open', this.selectedId);
        return;
      }
      if (next == null) return;
      e.preventDefault();
      if (next !== this.selectedId) this.$emit('select', next);
    },
  },
};
</script>

<style scoped>
/* The unread count is a pill at least as wide as it is tall; the muted dot is a quarter of it. */
.tl-count {
  min-width: var(--space-20);
  height: var(--space-20);
}
.tl-dot {
  width: var(--space-8);
  height: var(--space-8);
}
</style>
