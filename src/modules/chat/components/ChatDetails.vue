<template>
  <!-- A conversation's details in the right panel (docs/chat/spec.md §6): About, Members, Files, Pinned. Library parts
       and candidates only. Beside the conversation, never in place of it: a person reads messages and checks who is
       in the channel at the same time (what the Collaboration screen could not do, docs/chat/current-state.md §15). -->
  <div class="flex min-h-0 flex-1 flex-col">
    <!-- Four short tabs that fit the panel: no sideways scroll. Only Members carries its count. -->
    <div class="shrink-0 px-space-16 pt-space-8">
      <TabNavigation v-model="tab" :tabs="tabs" aria-label="Conversation details" />
    </div>
    <div class="flex min-h-0 flex-1 flex-col gap-space-16 overflow-y-auto p-space-16 font-label text-fontsize-14 leading-lineheight-20 text-text-default">
      <!-- About -->
      <template v-if="tab === 'about'">
        <RecordCard v-if="record" :code="record.code" :title="record.title" :kind="record.kind" :status-label="record.statusLabel" :status="record.status" :holder="record.holder" @open="$emit('open-record', record.id)">
          <template #icon><FileText :size="20" :stroke-width="1.75" /></template>
        </RecordCard>
        <p v-if="conversation.description" class="m-0">{{ conversation.description }}</p>
        <dl class="m-0 flex flex-col gap-space-8">
          <div v-for="row in facts" :key="row.label" class="flex flex-col">
            <dt class="text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ row.label }}</dt>
            <dd class="m-0 flex items-center gap-space-4"><Lock v-if="row.lock" :size="14" :stroke-width="1.75" class="text-icon-inactive" aria-hidden="true" />{{ row.value }}</dd>
          </div>
        </dl>
      </template>

      <!-- Members -->
      <template v-else-if="tab === 'members'">
        <ul class="m-0 flex list-none flex-col p-space-0" :aria-label="`${members.length} members`">
          <li v-for="m in members" :key="m.id" class="flex items-center gap-space-12 border-b border-border-subtle py-space-8">
            <Avatar :img="m.avatarUrl || undefined" :full-name-initials="m.initials" color="auto" :color-seed="m.name" size="sm" shape="circle" class="shrink-0" aria-hidden="true" />
            <span class="flex min-w-0 flex-1 flex-col">
              <span class="truncate font-bold">{{ m.name }}<span v-if="m.id === role.personId" class="font-normal text-text-subtle"> (you)</span></span>
              <span class="truncate text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ m.role }} · {{ m.company }}<template v-if="m.external"> · {{ externalLabel }}</template></span>
            </span>
            <Button v-if="canManage && m.id !== role.personId" label="Remove" color-scheme="secondary" variant="text" size="small" :aria-label="`Remove ${m.name}`" @onClick="remove(m.id)" />
          </li>
        </ul>
        <div v-if="canManage" class="flex flex-col gap-space-8">
          <RecipientField v-model="adding" label="Add" :contacts="candidates" :internal-domains="internalDomains" :organization-name="organizationName" :allow-unknown="false" unknown-message="{email} isn't on this project. Only people on the project can be added." placeholder="Name" />
          <div class="flex justify-end">
            <Button label="Add people" color-scheme="secondary" variant="outline" size="small" :is-disabled="!adding.length" @onClick="add" />
          </div>
        </div>
        <p v-else-if="conversation.kind === 'direct'" class="m-0 text-fontsize-12 leading-lineheight-16 text-text-subtle">A direct message keeps its people. To include someone else, start a new message with them.</p>
      </template>

      <!-- Files -->
      <template v-else-if="tab === 'files'">
        <FileTiles v-if="files.length" :files="files" :label="`${files.length} files`" @open="openFiles" @download="downloadFile" />
        <p v-else class="m-0 text-text-subtle">No files yet. Files sent in this conversation show here.</p>
      </template>

      <!-- Pinned -->
      <template v-else>
        <ul v-if="pinned.length" class="-mx-space-16 m-0 flex list-none flex-col p-space-0">
          <li v-for="p in pinned" :key="p.id" class="border-b border-border-subtle pb-space-8">
            <ChatMessage :message="p" :mentions="names" />
            <div class="flex justify-end px-space-16">
              <Button label="Show in conversation" color-scheme="primary" variant="text" size="small" @onClick="$emit('reveal', p.id)" />
            </div>
          </li>
        </ul>
        <p v-else class="m-0 text-text-subtle">Nothing pinned. Pin a message from its More menu to keep it here.</p>
      </template>
    </div>
    <FileViewer :open="viewer.open" :files="viewer.files" :index.sync="viewer.index" @close="closeFiles" @download="downloadFile" />
  </div>
</template>

<script>
import Avatar from '@/components/Avatar/Avatar.vue';
import Button from '@/components/Button/Button.vue';
import TabNavigation from '@/componentsV2/TabNavigation/TabNavigation.vue';
import ChatMessage from '~/candidates/ChatMessage/ChatMessage.vue';
import FileViewer from '~/candidates/FileViewer/FileViewer.vue';
import RecipientField from '~/candidates/RecipientField/RecipientField.vue';
import RecordCard from '~/candidates/RecordCard/RecordCard.vue';
import FileTiles from '~/modules/correspondence/components/FileTiles.vue';
import { fileViewing } from '~/modules/correspondence/fileViewing';
import { PROJECT, getPeople, getPerson } from '~/modules/correspondence/data';
import { CHAT_ACCESS, CHAT_MEMBER } from '~/modules/app/status';
import { projectLabel } from '~/modules/app/scope';
import { FileText, Lock } from '@development/linarc-icons';
import { addMembers, removeMember, chatPeople } from '../data';
import { memberView, conversationFiles, messageView, mentionNames, recordView, asRecipient } from '../view';

export default {
  name: 'ChatDetails',
  components: { Avatar, Button, TabNavigation, ChatMessage, FileViewer, RecipientField, RecordCard, FileTiles, FileText, Lock },
  mixins: [fileViewing],
  props: {
    conversation: { type: Object, required: true },
    role: { type: Object, required: true },
    /** The tab to open on: about | members | files | pinned. */
    start: { type: String, default: 'about' },
  },
  // open-record(id) · reveal(messageId) · left
  data() {
    return { tab: this.start, adding: [], externalLabel: CHAT_MEMBER.external.label };
  },
  computed: {
    members() {
      return this.conversation.memberIds.map(memberView);
    },
    files() {
      return conversationFiles(this.conversation, this.$moment);
    },
    pinned() {
      return this.conversation.messages.filter((x) => x.pinned && !x.deleted && !x.system).map((x) => ({ ...messageView(x, this.conversation, this.role, this.$moment), thread: null, reactions: [], note: null }));
    },
    names() {
      return mentionNames(this.conversation);
    },
    record() {
      return this.conversation.recordId ? recordView(this.conversation.recordId) : null;
    },
    tabs() {
      return [
        { id: 'about', label: 'About' },
        { id: 'members', label: `Members (${this.members.length})` },
        { id: 'files', label: 'Files' },
        { id: 'pinned', label: 'Pinned' },
      ];
    },
    /** People change in a channel or a record conversation, by the internal team; a direct message keeps its people. */
    canManage() {
      return this.role.internal && this.conversation.kind !== 'direct' && !this.conversation.readOnly;
    },
    candidates() {
      return chatPeople(this.role).filter((p) => !this.conversation.memberIds.includes(p.id)).map(asRecipient);
    },
    internalDomains() {
      return [...new Set(getPeople().filter((p) => !p.guest).map((p) => p.email.split('@')[1].toLowerCase()))];
    },
    organizationName() {
      return PROJECT.gc;
    },
    facts() {
      const c = this.conversation;
      const rows = [];
      if (c.kind !== 'direct') rows.push({ label: 'Project', value: projectLabel(c.projectId) });
      if (c.kind === 'channel') rows.push({ label: 'Who can open it', value: c.private ? `${CHAT_ACCESS.private.label}: only its members` : 'Anyone on the internal project team', lock: !!c.private });
      if (c.createdById) rows.push({ label: 'Created', value: `${(getPerson(c.createdById) || {}).name} · ${this.$moment(c.createdAt).format('D MMM YYYY')}` });
      if (c.external) rows.push({ label: 'Outside people', value: `Includes people outside ${PROJECT.gc}. They see only this conversation.` });
      if (c.kind === 'record') rows.push({ label: 'Also on the record', value: `The same conversation opens from ${c.title}'s Chat button.` });
      return rows;
    },
  },
  watch: {
    start(tab) {
      this.tab = tab;
    },
  },
  methods: {
    add() {
      addMembers(this.conversation.id, this.role, this.adding.map((r) => r.id).filter(Boolean));
      this.adding = [];
    },
    remove(id) {
      removeMember(this.conversation.id, this.role, id);
    },
  },
};
</script>
