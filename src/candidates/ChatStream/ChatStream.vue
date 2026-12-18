<template>
  <!-- CANDIDATE 2026-12-18: proposed design-system component, see docs/components/ChatStream.md. Not a prototype-local widget.
       The scrolling body of a conversation or a comment thread. It renders the rows the host gives it, oldest first:
         { type: 'message', id, own?, … }  → the `message` slot (the host renders a ChatMessage)
         { type: 'day', id, label }         → a day separator ("Today")
         { type: 'system', id, text, time } → a centred muted line nobody wrote ("Carlos Reyes created this channel")
         { type: 'new', id }                → the "New" divider above the first unread message
         { type: 'custom', id }             → the `custom` slot (a summary above the New divider)
       and owns the scroll: on a new conversation (`anchorKey`) it opens at the New divider, else at the end; when a
       row arrives it follows only if the reader is at the end or wrote it, otherwise it keeps their place and offers
       *Jump to latest*. Padding is inside the scroller (F-051). The list is a `log`, so arrivals are announced politely.
       Loading shows Skeleton messages in the final layout (D-24); empty shows the `empty` slot. -->
  <div class="relative flex min-h-0 flex-1 flex-col">
    <div ref="scroller" class="cs-scroller relative flex min-h-0 flex-1 flex-col overflow-y-auto py-space-12" @scroll.passive="onScroll">
      <ol v-if="loading" class="m-0 flex list-none flex-col gap-space-16 p-0 px-space-20" aria-hidden="true">
        <li v-for="n in 4" :key="n" class="flex gap-space-12">
          <Skeleton shape="circle" class="h-space-32 w-space-32 shrink-0" />
          <div class="flex flex-1 flex-col gap-space-8">
            <Skeleton size="sm" class="w-space-124" />
            <Skeleton size="sm" class="w-full" />
          </div>
        </li>
      </ol>
      <div v-else-if="!items.length" class="mt-auto px-space-20 pb-space-8 font-label text-fontsize-14 leading-lineheight-20 text-text-subtle">
        <slot name="empty">{{ emptyText }}</slot>
      </div>
      <!-- mt-auto: a short conversation sits at the bottom, next to the composer -->
      <ol v-else class="m-0 mt-auto flex list-none flex-col p-0" role="log" aria-live="polite" :aria-label="label">
        <li v-for="item in items" :key="item.id" :data-row="item.type">
          <div v-if="item.type === 'day'" class="flex items-center gap-space-12 px-space-20 pb-space-4 pt-space-12" role="separator" :aria-label="item.label">
            <span class="flex-1 border-t border-border-subtle" aria-hidden="true" />
            <span class="font-label text-fontsize-12 font-bold leading-lineheight-16 text-text-subtle">{{ item.label }}</span>
            <span class="flex-1 border-t border-border-subtle" aria-hidden="true" />
          </div>
          <p v-else-if="item.type === 'system'" class="m-0 px-space-20 py-space-4 text-center font-label text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ item.text }}<template v-if="item.time"> · {{ item.time }}</template></p>
          <div v-else-if="item.type === 'new'" ref="newMark" class="flex items-center gap-space-12 px-space-20 py-space-4" role="separator" aria-label="New messages">
            <span class="flex-1 border-t border-border-primary" aria-hidden="true" />
            <span class="font-label text-fontsize-12 font-bold leading-lineheight-16 text-text-primary-link">New</span>
          </div>
          <slot v-else-if="item.type === 'custom'" name="custom" :item="item" />
          <slot v-else name="message" :item="item" />
        </li>
      </ol>
    </div>
    <div v-if="behind" class="pointer-events-none absolute inset-x-0 bottom-space-8 flex justify-center">
      <Button class="pointer-events-auto shadow-light-200" :label="behind === 1 ? '1 new message' : `${behind} new messages`" color-scheme="secondary" variant="outline" size="small" @onClick="toEnd(true)" />
    </div>
  </div>
</template>

<script>
import Button from '@/components/Button/Button.vue';
import Skeleton from '~/candidates/Skeleton/Skeleton.vue';

/** Within this many pixels of the end, the reader counts as "at the end" and the list follows new rows. */
const NEAR_END = 80;

export default {
  name: 'ChatStream',
  components: { Button, Skeleton },
  props: {
    /** Rows, oldest first (see the header comment). */
    items: { type: Array, default: () => [] },
    /** Changes when another conversation is shown: the scroll starts over (New divider, else the end). */
    anchorKey: { type: String, default: '' },
    loading: { type: Boolean, default: false },
    emptyText: { type: String, default: 'No messages yet.' },
    label: { type: String, default: 'Messages' },
  },
  data() {
    return { atEnd: true, behind: 0 };
  },
  computed: {
    messageCount() {
      return this.items.filter((i) => i.type === 'message').length;
    },
  },
  watch: {
    anchorKey() {
      this.behind = 0;
      this.$nextTick(this.start);
    },
    loading(now) {
      if (!now) this.$nextTick(this.start);
    },
    messageCount(now, before) {
      if (now <= before) return;
      const last = [...this.items].reverse().find((i) => i.type === 'message');
      if (this.atEnd || (last && last.own)) this.$nextTick(() => this.toEnd());
      else this.behind += now - before;
    },
  },
  mounted() {
    this.start();
  },
  methods: {
    /** Open at the New divider (a little above it), else at the end. */
    start() {
      const el = this.$refs.scroller;
      if (!el) return;
      const mark = this.$refs.newMark && this.$refs.newMark[0];
      if (mark) el.scrollTop = Math.max(0, mark.offsetTop - el.clientHeight / 3);
      else el.scrollTop = el.scrollHeight;
      this.onScroll();
    },
    toEnd(smooth = false) {
      const el = this.$refs.scroller;
      if (!el) return;
      const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollTo({ top: el.scrollHeight, behavior: smooth && !calm ? 'smooth' : 'auto' });
      this.behind = 0;
      this.atEnd = true;
    },
    /** Bring one message into view (a link to a message, a summary's source). */
    reveal(id) {
      const row = this.$refs.scroller && this.$refs.scroller.querySelector(`[data-message-id="${id}"]`);
      if (row) row.scrollIntoView({ block: 'center' });
    },
    onScroll() {
      const el = this.$refs.scroller;
      this.atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_END;
      if (this.atEnd) this.behind = 0;
    },
  },
};
</script>
