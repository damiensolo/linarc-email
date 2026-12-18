<template>
  <!-- What the top nav's Email and Chat icons open (D-92): a panel over the current page, so a glance never costs the
       person their place. Sections from the host, most relevant first ("About RFI-142" on a record, then unread, then
       recent); a row opens the item in Communication; the footer opens the whole section. Rows are the ThreadList
       candidate. Notifications has its own drawer (NotificationsDrawer.vue) and follows the same rule. -->
  <SlideOverPanel :open="open" :title="title" size="md" @close="$emit('close')" @opened="fetch" @closed="$emit('closed')">
    <LoadRegion :load="load" @retry="fetch">
      <template #skeleton>
        <ThreadList :items="[]" loading :loading-row-count="4" />
      </template>
      <div class="flex flex-col gap-space-24">
        <section v-for="s in sections" :key="s.id" :aria-labelledby="`comm-${s.id}`">
          <h3 :id="`comm-${s.id}`" class="m-0 pb-space-8 font-label text-fontsize-12 font-bold uppercase leading-lineheight-16 tracking-letterspacing-4 text-text-subtle">{{ s.label }}</h3>
          <!-- A click opens the row at once; arrow keys only move the selection and Enter opens it. -->
          <div class="-mx-space-16" @click="onRowClick">
            <ThreadList :items="s.items" :layout="layout" :label="s.label" :selected-id="selectedId" @select="selectedId = $event" @open="$emit('open', $event)">
              <!-- Chat rows carry who or what the conversation is (docs/chat/screens.md §3) -->
              <template v-if="layout === 'conversation'" #leading="{ item }"><ConversationAvatar :avatar="item.avatar" /></template>
            </ThreadList>
          </div>
        </section>
        <p v-if="!sections.length" class="m-0 font-label text-fontsize-14 leading-lineheight-20 text-text-subtle">{{ emptyText }}</p>
      </div>
    </LoadRegion>
    <template #footer>
      <div><slot name="footer-start" /></div>
      <Button :label="`Open ${title}`" color-scheme="primary" variant="text" size="small" @onClick="$emit('open-all')" />
    </template>
  </SlideOverPanel>
</template>

<script>
import Button from '@/components/Button/Button.vue';
import SlideOverPanel from '~/candidates/SlideOverPanel/SlideOverPanel.vue';
import LoadRegion from '~/candidates/LoadRegion/LoadRegion.vue';
import ThreadList from '~/candidates/ThreadList/ThreadList.vue';
import { createLoad } from '~/candidates/LoadRegion/createLoad';
import { mockRequest } from '~/modules/mock/request';
import ConversationAvatar from '~/modules/chat/components/ConversationAvatar.vue';

export default {
  name: 'CommunicationPanel',
  components: { Button, SlideOverPanel, LoadRegion, ThreadList, ConversationAvatar },
  props: {
    open: { type: Boolean, default: false },
    title: { type: String, required: true },
    /** () => [{ id, label, items: ThreadList items }] in display order; empty sections left out */
    source: { type: Function, required: true },
    emptyText: { type: String, default: '' },
    /** ThreadList layout of the rows: `preview` (email) or `conversation` (chat). */
    layout: { type: String, default: 'preview' },
  },
  data() {
    return { load: createLoad({ label: this.title.toLowerCase() }), sections: [], selectedId: '' };
  },
  beforeDestroy() {
    this.load.destroy();
  },
  methods: {
    onRowClick(e) {
      if (e.detail <= 1 && e.target.closest('[role="option"]') && this.selectedId) this.$emit('open', this.selectedId);
    },
    fetch() {
      this.selectedId = '';
      this.load.run(
        (signal) => mockRequest(() => this.source(), { signal }),
        (sections) => {
          this.sections = sections;
        },
      );
    },
  },
};
</script>
