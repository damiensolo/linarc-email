<template>
  <!-- Communication › Chat (D-92): just enough chat to test how people reach it and get back: the person's
       conversations in three groups, reading one, sending plain text. Files, reactions and search wait for a Chat spec.
       List and conversation side by side from 768px; below that the list, then the conversation with a way back. The
       hash names the conversation (#chat-rfi-142), so a panel row, a link and a reload open it. -->
  <AppShell screen="chat" title="Chat">
    <template #content>
      <div class="flex h-full min-h-0 overflow-hidden rounded-radius-6 border border-border-subtle bg-surface-container">
        <nav class="flex min-h-0 w-full shrink-0 flex-col overflow-y-auto border-border-subtle py-space-12 md:w-1/3 md:border-r" :class="current ? 'hidden md:flex' : ''" aria-label="Conversations">
          <section v-for="g in groups" :key="g.id" class="pb-space-16">
            <h2 class="m-0 px-space-16 pb-space-4 font-label text-fontsize-12 font-bold uppercase leading-lineheight-16 tracking-letterspacing-4 text-text-subtle">{{ g.label }}</h2>
            <ThreadList :items="g.items" :selected-id="current ? current.id : ''" :label="g.label" @select="open" />
          </section>
          <p v-if="!groups.length" class="m-0 px-space-16 font-label text-fontsize-14 leading-lineheight-20 text-text-subtle">No conversations yet in this project.</p>
        </nav>

        <section v-if="current" class="flex min-h-0 min-w-0 flex-1 flex-col font-label" :aria-label="current.title">
          <header class="flex h-space-64 shrink-0 items-center justify-between gap-space-12 border-b border-border-subtle px-space-20">
            <span class="flex min-w-0 items-center gap-space-8">
              <HeaderToolIcon type="back" class="md:hidden" aria-label="All conversations" @click="open('')" />
              <span class="flex min-w-0 flex-col">
                <span class="truncate text-fontsize-16 font-bold leading-lineheight-24 text-text-default">{{ current.title }}</span>
                <span class="truncate text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ about }}</span>
              </span>
            </span>
            <Button v-if="current.recordId" :label="`Open ${current.recordId}`" color-scheme="secondary" variant="outline" size="small" @onClick="openRecord" />
          </header>
          <ol ref="stream" class="m-0 flex min-h-0 flex-1 list-none flex-col gap-space-16 overflow-y-auto p-space-20" aria-label="Messages">
            <li v-for="m in messages" :key="m.id" class="flex gap-space-12">
              <Avatar :img="m.sender.avatarUrl || undefined" :full-name-initials="m.sender.initials" color="auto" :color-seed="m.sender.name" :aria-label="m.sender.name" size="sm" shape="circle" class="shrink-0" />
              <div class="min-w-0">
                <span class="text-fontsize-14 font-bold leading-lineheight-20 text-text-default">{{ m.sender.name }}</span>
                <span class="pl-space-8 text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ m.when }}</span>
                <p class="m-0 break-words text-fontsize-14 leading-lineheight-20 text-text-default">{{ m.text }}</p>
              </div>
            </li>
          </ol>
          <form class="flex shrink-0 items-end gap-space-8 border-t border-border-subtle p-space-16" @submit.prevent="send">
            <InputV2 v-model="text" class="min-w-0 flex-1" size="large" :placeholder="`Message ${current.title}`" :aria-label="`Message ${current.title}`" />
            <Button label="Send" color-scheme="primary" variant="solid" size="medium" :is-disabled="!text.trim()" @onClick="send" />
          </form>
        </section>
        <p v-else class="m-0 hidden flex-1 p-space-20 font-label text-fontsize-14 leading-lineheight-20 text-text-subtle md:block">Select a conversation to read it here.</p>
      </div>
    </template>
  </AppShell>
</template>

<script>
import Avatar from '@/components/Avatar/Avatar.vue';
import Button from '@/components/Button/Button.vue';
import HeaderToolIcon from '@/componentsV2/HeaderToolIcon/HeaderToolIcon.vue';
import InputV2 from '@/componentsV2/InputV2/InputV2.vue';
import ThreadList from '~/candidates/ThreadList/ThreadList.vue';
import AppShell from '~/modules/app/AppShell.vue';
import { chatItem } from '~/modules/app/communication';
import { currentRoute, go } from '~/modules/app/router';
import { inScope, projectLabel } from '~/modules/app/scope';
import { CHAT_KINDS, conversationsFor, markChatRead, sendChat } from '~/modules/chat/data';
import { ROLES, currentRole, setRole, getRecord, getPerson, RECORD_SCREEN } from '~/modules/correspondence/data';
import { personView } from '~/modules/correspondence/view';
import { eventsSandbox } from '~/modules/notifications/data';

export default {
  name: 'ChatHome',
  prototype: {
    title: 'Communication › Chat',
    roles: () => ({ options: ROLES.map((r) => ({ value: r.id, label: r.label })), value: currentRole().id, set: setRole }),
    events: eventsSandbox,
  },
  components: { AppShell, Avatar, Button, HeaderToolIcon, InputV2, ThreadList },
  data() {
    return { role: currentRole(), id: currentRoute().id || '', text: '' };
  },
  computed: {
    conversations() {
      return conversationsFor(this.role).filter((c) => inScope(c.projectId));
    },
    groups() {
      return CHAT_KINDS.map((k) => ({ ...k, items: this.conversations.filter((c) => c.kind === k.id).map((c) => chatItem(c, this.role, this.$moment)) })).filter((g) => g.items.length);
    },
    current() {
      return this.conversations.find((c) => c.id === this.id) || null;
    },
    about() {
      const c = this.current;
      const people = c.memberIds.filter((id) => id !== this.role.personId).map((id) => (getPerson(id) || {}).name);
      return [c.recordId ? (getRecord(c.recordId) || {}).title : '', projectLabel(c.projectId), c.kind === 'direct' ? '' : people.join(', ')].filter(Boolean).join(' · ');
    },
    messages() {
      return this.current.messages.map((m) => ({ ...m, sender: personView(m.senderId), when: this.$moment(m.sentAt).format('D MMM, HH:mm') }));
    },
  },
  created() {
    this.read();
  },
  mounted() {
    this.toEnd();
  },
  methods: {
    /** Opening reads it (the header badge drops); the hash follows in place so Back leaves Chat, not a conversation. */
    open(id) {
      this.id = id;
      this.text = '';
      const url = new URL(window.location.href);
      url.hash = id;
      window.history.replaceState(window.history.state, '', url);
      this.read();
      this.toEnd();
    },
    read() {
      if (this.current) markChatRead(this.current.id, this.role);
    },
    toEnd() {
      this.$nextTick(() => {
        const el = this.$refs.stream;
        if (el) el.scrollTop = el.scrollHeight;
      });
    },
    send() {
      if (!this.current || !this.text.trim()) return;
      sendChat(this.current.id, this.role, this.text);
      this.text = '';
      this.toEnd();
    },
    openRecord() {
      const r = getRecord(this.current.recordId);
      go(RECORD_SCREEN[r && r.type] || 'rfi', this.current.recordId);
    },
  },
};
</script>
