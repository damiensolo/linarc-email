<template>
  <!-- A conversation's messages and its composer (docs/chat/spec.md §3 to §5): the ChatStream of ChatMessages, and the
       MessageComposer under it. One component for every place a conversation shows: the Chat screen, a thread in the
       right panel (`parentId`), and a record's Chat panel. It reads the conversation it is given and writes through
       the chat data module; the host decides what a thread, a record or a promote opens. -->
  <div class="relative flex min-h-0 flex-1 flex-col">
    <ChatStream ref="stream" :items="items" :anchor-key="`${conversation.id}/${parentId || ''}`" :loading="loading" :label="`Messages in ${conversation.title}`">
      <template #empty>
        <slot name="empty">{{ emptyText }}</slot>
      </template>
      <template #custom>
        <!-- Catch up (spec, Q-C11): what was said while the reader was away, above the New divider -->
        <div class="px-space-20 py-space-12">
          <AiSummary title="Catch up" :groups="conversation.summary.groups" :evidence="conversation.summary.evidence" @trace="reveal($event[0])" />
        </div>
      </template>
      <template #message="{ item }">
        <ChatMessage
          :message="item"
          :grouped="item.grouped"
          :mentions="names"
          :self-name="selfName"
          :actions="actionsFor(item)"
          :menu="menuFor(item)"
          :reactable="!conversation.readOnly"
          :active="activeId === item.id"
          :highlighted="highlightId === item.id || editingId === item.id"
          @activate="activeId = activeId === item.id ? '' : item.id"
          @action="(id, el) => onAction(id, item, el)"
          @react="react(item.id, $event)"
          @open-thread="$emit('open-thread', item.id)"
          @retry="retry(item)"
          @note-action="$emit('open-record', item.note.recordId)"
        >
          <template v-if="item.files.length" #files>
            <FileTiles :files="item.files" :label="`${item.files.length} ${item.files.length === 1 ? 'file' : 'files'}`" @open="openFiles" @download="downloadFile" />
          </template>
          <template v-if="item.records.length" #records>
            <div class="cc-records flex flex-col gap-space-4">
              <RecordCard v-for="r in item.records" :key="r.id" :code="r.code" :title="r.title" :kind="r.kind" :status-label="r.statusLabel" :status="r.status" :holder="r.holder" @open="$emit('open-record', r.id)">
                <template #icon><FileText :size="20" :stroke-width="1.75" /></template>
              </RecordCard>
            </div>
          </template>
        </ChatMessage>
      </template>
    </ChatStream>

    <p v-if="status" class="m-0 px-space-20 pb-space-4 font-label text-fontsize-12 leading-lineheight-16 text-text-subtle" role="status">{{ status }}</p>
    <MessageComposer
      ref="composer"
      v-model="text"
      :placeholder="placeholder"
      :pending="pendingTiles"
      :attach-options="attachOptions"
      :suggestions="suggestions"
      :enter-sends="enterSends"
      :has-attachments="recordIds.length > 0"
      :editing="!!editingId"
      :send-label="parentId ? 'Reply' : 'Send'"
      :compact="compact"
      :notice="notice"
      @send="send"
      @cancel="cancelEdit"
      @files="addFiles"
      @remove-file="removeFile"
      @attach="picker = $event"
      @query="onQuery"
      @pick="onPick"
    >
      <template v-if="recordIds.length" #attachments>
        <Chip v-for="r in attachedRecords" :key="r.id" :label="r.code" size="small" fill-style="outline" type="default" removable @remove="recordIds = recordIds.filter((id) => id !== r.id)" />
      </template>
      <template #suggestion="{ item }">
        <Avatar v-if="item.person" :img="item.person.avatarUrl || undefined" :full-name-initials="item.person.initials" color="auto" :color-seed="item.person.name" size="xs" shape="circle" class="shrink-0" aria-hidden="true" />
        <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
      </template>
    </MessageComposer>

    <Popover :open="!!reactFor" :anchor="reactAnchor" placement="top-end" variant="card" :offset="4" @close="reactFor = ''">
      <EmojiMenu quick-only @select="react(reactFor, $event)" />
    </Popover>
    <AttachPickerModal :visible="picker === 'drive'" title="Linarc Drive" description="Files in this project's Linarc Drive. A pick is sent as a copy." :items="driveItems" noun="files" placeholder="Search by file name or folder" search-hint="Try a word from the file name or folder." @pick="addDrive" @close="picker = ''" />
    <AttachPickerModal :visible="picker === 'record'" title="Attach a record" description="The record shows in the message with its status and opens from there." :items="recordItems" :kinds="recordKinds" noun="records" placeholder="Search by code or title" @pick="addRecords" @close="picker = ''" />
    <ModalV2 :is-visible="!!deletingId" title="Delete this message?" content="It is replaced by “Message deleted” for everyone. Replies to it stay." primary-label="Delete" secondary-label="Cancel" size="sm" @onPrimaryClick="confirmDelete" @closeModal="deletingId = ''" />
    <FileViewer :open="viewer.open" :files="viewer.files" :index.sync="viewer.index" @close="closeFiles" @download="downloadFile" />
  </div>
</template>

<script>
import Avatar from '@/components/Avatar/Avatar.vue';
import Chip from '@/components/Chip/Chip.vue';
import ModalV2 from '@/componentsV2/ModalV2/ModalV2.vue';
import Popover from '@/componentsV2/Popover/Popover.vue';
import AiSummary from '~/candidates/AiSummary/AiSummary.vue';
import ChatMessage from '~/candidates/ChatMessage/ChatMessage.vue';
import ChatStream from '~/candidates/ChatStream/ChatStream.vue';
import EmojiMenu from '~/candidates/EmojiMenu/EmojiMenu.vue';
import FileViewer from '~/candidates/FileViewer/FileViewer.vue';
import MessageComposer from '~/candidates/MessageComposer/MessageComposer.vue';
import RecordCard from '~/candidates/RecordCard/RecordCard.vue';
import AttachPickerModal from '~/modules/correspondence/components/AttachPickerModal.vue';
import FileTiles from '~/modules/correspondence/components/FileTiles.vue';
import { fileViewing } from '~/modules/correspondence/fileViewing';
import { fileView } from '~/modules/correspondence/view';
import { getPerson, newAttachment, cloudAttachment, pickerRecords, RECORD_KINDS } from '~/modules/correspondence/data';
import { pickerCloudFiles } from '~/modules/correspondence/data/cloud';
import { Camera, FileText, HardDrive, MessageSquare, SmilePlus, Upload } from '@development/linarc-icons';
import { sendChat, retryChat, editChat, deleteChat, toggleReaction, togglePin, markChatRead, markChatUnread, setDraft, isOffline } from '../data';
import { streamItems, mentionNames, senderView, recordView } from '../view';

/** A summary is offered when at least this many messages are unread (spec, Catch up). */
const CATCH_UP_FROM = 5;

export default {
  name: 'ChatConversation',
  components: { Avatar, Chip, ModalV2, Popover, AiSummary, ChatMessage, ChatStream, EmojiMenu, FileViewer, MessageComposer, RecordCard, AttachPickerModal, FileTiles, FileText },
  mixins: [fileViewing],
  props: {
    /** The conversation as the viewer sees it (data `getConversation` / `recordConversation`). */
    conversation: { type: Object, required: true },
    role: { type: Object, required: true },
    /** Show one thread: this message's replies, and replies are sent to it. */
    parentId: { type: String, default: null },
    /** A message to tint and scroll to (a link to a message). */
    highlightId: { type: String, default: '' },
    compact: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
    /** The record screen this panel sits on: its own record needs no card action back to itself. */
    canPromote: { type: Boolean, default: true },
  },
  // open-thread(messageId) · open-record(recordId) · promote(message) · add-to-qa(message)
  data() {
    return {
      text: '',
      pending: [],
      recordIds: [],
      suggestions: [],
      editingId: '',
      deletingId: '',
      activeId: '',
      reactFor: '',
      reactAnchor: null,
      picker: '',
      status: '',
      newFromId: null,
      // Mark as unread holds until the conversation is opened again: what arrives meanwhile does not read it
      keptUnread: false,
      catchUp: false,
      enterSends: !(window.matchMedia && window.matchMedia('(pointer: coarse)').matches),
    };
  },
  computed: {
    items() {
      return streamItems(this.conversation, this.role, this.$moment, { parentId: this.parentId, newFromId: this.parentId ? null : this.newFromId, summaryAbove: this.catchUp });
    },
    names() {
      return mentionNames(this.conversation);
    },
    selfName() {
      return senderView(this.role.personId).name;
    },
    placeholder() {
      return this.parentId ? 'Reply in thread' : `Message ${this.conversation.title}`;
    },
    notice() {
      const c = this.conversation;
      return c.readOnly ? `${c.record.code} is closed, so this conversation takes no new messages.` : '';
    },
    emptyText() {
      const c = this.conversation;
      if (this.parentId) return 'No replies yet.';
      if (c.kind === 'record') return `Nothing has been said about ${c.title} yet. A message here goes to the people on the record.`;
      if (c.kind === 'channel') return `This is the start of ${c.title}.`;
      return `This is the start of your conversation with ${c.title}.`;
    },
    pendingTiles() {
      return this.pending.map(fileView);
    },
    attachedRecords() {
      return this.recordIds.map(recordView).filter(Boolean);
    },
    attachOptions() {
      return [
        { id: 'upload', label: 'Upload from computer', icon: Upload },
        { id: 'camera', label: 'Take a photo', icon: Camera },
        { id: 'drive', label: 'Linarc Drive', icon: HardDrive },
        { id: 'record', label: 'Attach a record', icon: FileText },
      ];
    },
    driveItems() {
      return pickerCloudFiles(null, { linarcOnly: true });
    },
    recordItems() {
      return pickerRecords({ suggestedIds: this.conversation.recordId ? [this.conversation.recordId] : [] });
    },
    recordKinds() {
      return RECORD_KINDS.filter((k) => this.recordItems.some((i) => i.kind === k.id));
    },
  },
  watch: {
    'conversation.id': { immediate: true, handler: 'opened' },
    parentId() {
      this.resetWriting();
    },
    text(text) {
      if (!this.parentId && !this.editingId && !this.conversation.pending) setDraft(this.conversation.id, this.role, text);
    },
    highlightId: {
      immediate: true,
      handler(id) {
        if (id) this.$nextTick(() => this.reveal(id));
      },
    },
    // A message that arrives while the conversation is open is read (spec §3)
    'conversation.unread'(n) {
      if (n && !this.parentId && !this.keptUnread && document.hasFocus()) markChatRead(this.conversation.id, this.role);
    },
  },
  methods: {
    /** A conversation opens: remember where "New" starts, then read it; the draft comes back. */
    opened() {
      const c = this.conversation;
      this.newFromId = c.firstUnreadId;
      this.keptUnread = false;
      this.catchUp = !!c.summary && c.unread >= CATCH_UP_FROM;
      this.resetWriting();
      if (!this.parentId) {
        this.text = c.draft || '';
        if (!c.pending) markChatRead(c.id, this.role);
      }
    },
    resetWriting() {
      this.text = '';
      this.pending = [];
      this.recordIds = [];
      this.suggestions = [];
      this.editingId = '';
      this.activeId = '';
      this.status = '';
    },
    focus() {
      if (this.$refs.composer && this.$refs.composer.focus) this.$refs.composer.focus();
    },
    reveal(id) {
      if (this.$refs.stream) this.$refs.stream.reveal(id);
    },
    say(text) {
      this.status = text;
      window.clearTimeout(this.statusTimer);
      this.statusTimer = window.setTimeout(() => { this.status = ''; }, 4000);
    },

    // ---- the action bar and the More menu
    actionsFor(item) {
      if (this.conversation.readOnly) return [];
      return [{ id: 'react', label: 'Add a reaction', icon: SmilePlus }, ...(this.parentId || item.state ? [] : [{ id: 'reply', label: 'Reply in thread', icon: MessageSquare }])];
    },
    menuFor(item) {
      const c = this.conversation;
      const rows = [];
      if (item.own && !c.readOnly) rows.push({ id: 'edit', label: 'Edit' }, { id: 'delete', label: 'Delete' });
      rows.push({ id: 'copy', label: 'Copy link' }, { id: 'pin', label: item.pinned ? 'Unpin' : 'Pin' });
      if (!item.own && !this.parentId) rows.push({ id: 'unread', label: 'Mark as unread' });
      if (this.role.internal && !item.note && !item.state) {
        if (c.kind === 'record' && c.record && c.record.type === 'rfi' && !c.record.closed) rows.push({ id: 'qa', label: `Add to ${c.record.code} Q&A` });
        if (this.canPromote) rows.push({ id: 'promote', label: 'Create a record' });
      }
      return rows;
    },
    onAction(id, item, el) {
      this.activeId = '';
      if (id === 'react') {
        this.reactAnchor = el.querySelector('[role="toolbar"]') || el;
        this.reactFor = item.id;
      } else if (id === 'reply') this.$emit('open-thread', item.id);
      else if (id === 'edit') {
        this.editingId = item.id;
        this.text = item.text;
        this.$nextTick(this.focus);
      } else if (id === 'delete') this.deletingId = item.id;
      else if (id === 'pin') togglePin(item.id);
      else if (id === 'unread') {
        this.keptUnread = true;
        markChatUnread(this.conversation.id, this.role, item.id);
        this.newFromId = item.id;
        this.say('Marked as unread from this message.');
      } else if (id === 'copy') this.copyLink(item);
      else if (id === 'qa') this.$emit('add-to-qa', item);
      else if (id === 'promote') this.$emit('promote', item);
    },
    copyLink(item) {
      const url = new URL(window.location.href);
      url.searchParams.set('p', 'chat-home');
      url.hash = `${this.conversation.id}/${item.parentId || item.id}`;
      const done = () => this.say('Link copied.');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url.toString()).then(done, done);
      else done();
    },
    react(messageId, emoji) {
      this.reactFor = '';
      toggleReaction(messageId, emoji, this.role);
    },
    retry(item) {
      if (!retryChat(item.id)) this.say('Still offline. The message is kept here until it can be sent.');
    },
    confirmDelete() {
      deleteChat(this.deletingId);
      this.deletingId = '';
    },
    cancelEdit() {
      this.editingId = '';
      this.text = '';
    },

    // ---- writing
    send() {
      const c = this.conversation;
      if (this.editingId) {
        if (this.text.trim()) editChat(this.editingId, this.text);
        this.cancelEdit();
        return;
      }
      const sent = sendChat(c.id, this.role, this.text, { parentId: this.parentId, files: this.pending, recordIds: this.recordIds, recordId: c.pending ? c.recordId : null });
      if (!sent) return;
      this.newFromId = null;
      this.catchUp = false;
      this.text = '';
      this.pending = [];
      this.recordIds = [];
      if (isOffline()) this.say('You are offline. The message is kept and can be sent again.');
      this.$emit('sent', sent);
      this.$nextTick(this.focus);
    },
    addFiles(files) {
      this.pending = [...this.pending, ...files.map(newAttachment)];
    },
    removeFile(id) {
      this.pending = this.pending.filter((f) => f.id !== id);
    },
    addDrive(ids) {
      this.picker = '';
      this.pending = [...this.pending, ...ids.map(cloudAttachment).filter(Boolean)];
    },
    addRecords(ids) {
      this.picker = '';
      this.recordIds = [...new Set([...this.recordIds, ...ids])];
    },
    /** `@` lists the people in the conversation; `#` lists records by number or title. */
    onQuery(q) {
      if (!q) {
        this.suggestions = [];
        return;
      }
      const text = q.text.toLowerCase();
      if (q.trigger === '@') {
        this.suggestions = this.conversation.memberIds
          .filter((id) => id !== this.role.personId)
          .map(getPerson)
          .filter((p) => p && p.name.toLowerCase().includes(text))
          .slice(0, 6)
          .map((p) => ({ id: p.id, label: senderView(p.id).name, insert: `@${senderView(p.id).name}`, meta: p.guest ? p.company : p.role, person: senderView(p.id) }));
      } else {
        this.suggestions = pickerRecords()
          .filter((r) => r.label.toLowerCase().includes(text))
          .slice(0, 6)
          .map((r) => ({ id: r.id, label: r.label, insert: r.chipLabel.split(' · ')[0], meta: r.meta, recordId: r.id }));
      }
    },
    onPick(s) {
      if (s.recordId) this.recordIds = [...new Set([...this.recordIds, s.recordId])];
    },
  },
  beforeDestroy() {
    window.clearTimeout(this.statusTimer);
  },
};
</script>

<style scoped>
/* A record card in a message is as wide as a short line of text, never the whole pane. */
.cc-records {
  max-width: calc(var(--space-124) * 4);
}
</style>
