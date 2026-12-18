<template>
  <!-- CANDIDATE 2026-12-18: proposed design-system component, see docs/components/RecordCard.md. Not a prototype-local widget.
       A record shown where it is talked about (a chat message, a conversation's About, later an email's linked items
       and search results): the module icon (slot), its number and kind, its title, ONE status signal (a StatusChip the
       host resolved from the status vocabulary) and who has it. The whole card is one button that opens the record.
       `layout="card"` is two lines in a hairline box; `layout="line"` is one line with no box, for a header or a list.
       Holds no module data: every value arrives resolved. -->
  <button
    type="button"
    class="rc-root group flex w-full min-w-0 items-center gap-space-12 border-0 bg-transparent p-space-0 text-left font-label focus-visible:outline focus-visible:outline-2 focus-visible:outline-border-primary-focused"
    :class="layout === 'card' ? 'rc-root--card rounded-radius-6 border border-solid border-border-subtle px-space-12 py-space-8 hover:bg-surface-subtle' : 'rounded-radius-4'"
    :aria-label="`Open ${code}${title ? `: ${title}` : ''}`"
    @click="$emit('open')"
  >
    <span v-if="$slots.icon" class="flex shrink-0 items-center text-icon-inactive" aria-hidden="true"><slot name="icon" /></span>
    <span class="flex min-w-0 flex-1" :class="layout === 'card' ? 'flex-col gap-space-2' : 'items-baseline gap-space-8'">
      <span class="flex min-w-0 items-baseline gap-space-8">
        <span class="shrink-0 text-fontsize-14 font-bold leading-lineheight-20 text-text-default" :class="layout === 'line' ? 'group-hover:underline' : ''">{{ code }}</span>
        <span v-if="kind && layout === 'card'" class="shrink-0 text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ kind }}</span>
      </span>
      <span v-if="title" class="min-w-0 truncate text-fontsize-14 leading-lineheight-20" :class="layout === 'card' ? 'text-text-default' : 'text-text-subtle'">{{ title }}</span>
      <span v-if="holder && layout === 'card'" class="truncate text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ holder }}</span>
    </span>
    <StatusChip v-if="statusLabel" :label="statusLabel" :status="status" fill-style="outline" type="default" :removable="false" class="shrink-0" />
  </button>
</template>

<script>
import StatusChip from '@/components/StatusChip/StatusChip.vue';

export default {
  name: 'RecordCard',
  components: { StatusChip },
  props: {
    /** The record's number: "RFI-142". */
    code: { type: String, required: true },
    title: { type: String, default: '' },
    /** The kind in words: "RFI", "Change order". Card layout only. */
    kind: { type: String, default: '' },
    /** The status label and the StatusChip `status` it maps to (resolved by the host from the status vocabulary). */
    statusLabel: { type: String, default: '' },
    status: { type: String, default: 'neutral' },
    /** Who has it: "With Kenji Takahashi". Card layout only. */
    holder: { type: String, default: '' },
    layout: { type: String, default: 'card', validator: (v) => ['card', 'line'].includes(v) },
  },
  // open
};
</script>
