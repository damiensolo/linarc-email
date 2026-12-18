<template>
  <!-- Communication › Chat (docs/chat/): the redesign of the platform's Collaboration screen. Three parts in one
       container: the list (search, All · Unread · Mentions, direct messages, channels, record conversations), the
       conversation (ChatConversation), and a right panel opened on demand for a thread or the details, never both.
       From 1024px the panel sits beside the conversation; from 768px it lies over it; below that one part shows at a
       time with a way back. The hash names the state, so every state opens by link and `yarn shot` can capture it:
         #chat-rfi-142            a conversation      #chat-field/cm-7       a thread
         #chat-field/details      its details         #new                   a new message
       Moving between conversations rewrites the hash in place, so Back leaves Chat, not a conversation (D-92). -->
  <AppShell screen="chat" title="Chat">
    <template #header-actions>
      <div class="flex items-center gap-space-8">
        <Button v-if="role.internal" label="New channel" color-scheme="secondary" variant="outline" size="medium" @onClick="channelOpen = true" />
        <Button label="New message" color-scheme="primary" variant="solid" size="medium" @onClick="open('new')" />
      </div>
    </template>
    <template #content>
      <div class="ch-root relative flex h-full min-h-0 overflow-hidden rounded-radius-6 border border-border-subtle bg-surface-container">
        <!-- 1. The list -->
        <nav class="ch-list flex min-h-0 w-full shrink-0 flex-col border-border-subtle md:border-r" :class="route.id ? 'hidden md:flex' : 'flex'" aria-label="Conversations">
          <div class="flex shrink-0 flex-col gap-space-12 px-space-16 pb-space-12 pt-space-16">
            <InputV2 v-model="query" size="large" placeholder="Search people, channels and messages" aria-label="Search conversations" :input-attrs="{ type: 'search' }">
              <template #prefixIcon><Search :size="16" :stroke-width="1.75" class="text-icon-inactive" aria-hidden="true" /></template>
            </InputV2>
            <SegmentedControl :value="view" :options="viewOptions" aria-label="View" size="md" @input="view = $event" />
          </div>
          <LoadRegion :load="load" class="flex min-h-0 flex-1 flex-col" @retry="fetch">
            <template #skeleton>
              <ThreadList :items="[]" loading :loading-row-count="8" />
            </template>
            <template #default>
              <div class="flex min-h-0 flex-1 flex-col overflow-y-auto pb-space-16">
                <section v-for="g in groups" :key="g.id" :aria-labelledby="`chat-sec-${g.id}`">
                  <div class="flex items-center gap-space-8 px-space-16 pb-space-4 pt-space-12">
                    <button :id="`chat-sec-${g.id}`" type="button" class="flex min-w-0 flex-1 items-center gap-space-4 rounded-radius-4 border-0 bg-transparent p-space-0 text-left font-label text-fontsize-12 font-bold uppercase leading-lineheight-16 tracking-letterspacing-4 text-text-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-border-primary-focused" :aria-expanded="collapsed[g.id] ? 'false' : 'true'" @click="toggle(g.id)">
                      <component :is="collapsed[g.id] ? ChevronRight : ChevronDown" :size="14" :stroke-width="2" aria-hidden="true" />
                      <span class="truncate">{{ g.label }}</span>
                      <span v-if="g.unread" class="font-normal normal-case tracking-letterspacing-0">· {{ g.unread }} unread</span>
                    </button>
                    <div v-if="g.id === 'record' && !collapsed.record" class="ch-type shrink-0">
                      <SelectV2 v-model="recordType" :options="typeOptions" size="small" aria-label="Record type" placeholder="All types" />
                    </div>
                  </div>
                  <ThreadList v-if="!collapsed[g.id]" :items="g.items" layout="conversation" :selected-id="current ? current.id : ''" :label="g.label" :empty-text="g.empty" @select="open">
                    <template #leading="{ item }"><ConversationAvatar :avatar="item.avatar" /></template>
                  </ThreadList>
                </section>
                <p v-if="!groups.length" class="m-0 px-space-16 pt-space-16 font-label text-fontsize-14 leading-lineheight-20 text-text-subtle">{{ emptyList }}</p>
              </div>
            </template>
          </LoadRegion>
        </nav>

        <!-- 2. The conversation -->
        <section v-if="current" class="flex min-h-0 min-w-0 flex-1 flex-col font-label" :class="panel ? 'hidden md:flex' : 'flex'" :aria-label="current.title">
          <header class="flex shrink-0 flex-wrap items-center gap-x-space-12 gap-y-space-4 border-b border-border-subtle px-space-16 py-space-10 md:px-space-20">
            <!-- One back button (D-102): to the record this conversation was opened from, at every width; otherwise
                 up to the list, which only a phone needs -->
            <Tooltip v-if="origin" :label="origin.label" placement="bottom">
              <HeaderToolIcon type="back" :aria-label="origin.label" @click="origin.go()" />
            </Tooltip>
            <HeaderToolIcon v-else type="back" class="md:hidden" aria-label="All conversations" @click="open('')" />
            <ConversationAvatar :avatar="avatar" class="hidden sm:flex" />
            <span class="flex min-w-0 flex-1 flex-col">
              <h2 class="m-0 flex min-w-0 items-center gap-space-8 text-fontsize-16 font-bold leading-lineheight-24 text-text-default">
                <span class="truncate">{{ current.title }}</span>
                <StatusChip v-if="record && record.statusLabel" :label="record.statusLabel" :status="record.status" fill-style="outline" type="default" :removable="false" class="shrink-0" />
              </h2>
              <span class="truncate text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ about }}</span>
            </span>
            <span class="flex shrink-0 items-center gap-space-4">
              <Button v-if="record" :label="`Open ${record.code}`" color-scheme="secondary" variant="outline" size="small" @onClick="openRecord(record.id)" />
              <HeaderToolIcon type="tool" aria-label="Files" :selected="panel === 'details' && detailsTab === 'files'" @click="showDetails('files')"><Paperclip :size="20" :stroke-width="1.75" /></HeaderToolIcon>
              <HeaderToolIcon type="tool" :aria-label="membersLabel" :selected="panel === 'details' && detailsTab !== 'files'" @click="showDetails('members')"><Users :size="20" :stroke-width="1.75" /></HeaderToolIcon>
              <span ref="more" class="flex">
                <HeaderToolIcon type="tool" aria-label="More" :selected="menuOpen" @click="menuOpen = !menuOpen"><MoreHorizontal :size="20" :stroke-width="1.75" /></HeaderToolIcon>
              </span>
            </span>
          </header>
          <ChatConversation
            ref="conversation"
            :conversation="current"
            :role="role"
            :loading="opening.status === 'loading' && opening.indicator"
            :highlight-id="panel === 'thread' ? route.sub : highlightId"
            @open-thread="openThread"
            @open-record="openRecord"
            @add-to-qa="qaMessage = $event"
            @promote="promoteMessage = $event"
          />
        </section>

        <!-- 2b. A new message: who it is to, then their conversation -->
        <section v-else-if="route.id === 'new'" class="flex min-h-0 min-w-0 flex-1 flex-col font-label" aria-label="New message">
          <header class="flex shrink-0 items-center gap-space-12 border-b border-border-subtle px-space-16 py-space-10 md:px-space-20">
            <HeaderToolIcon type="back" class="md:hidden" aria-label="All conversations" @click="open('')" />
            <h2 class="m-0 text-fontsize-16 font-bold leading-lineheight-24 text-text-default">New message</h2>
          </header>
          <div class="flex flex-col gap-space-12 p-space-16 md:p-space-20">
            <RecipientField v-model="to" label="To" :contacts="contacts" :internal-domains="internalDomains" :organization-name="organizationName" :allow-unknown="false" unknown-message="{email} isn't on this project. Only people on the project can be messaged." placeholder="Name" />
            <p class="m-0 text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ toNote }}</p>
            <div class="flex justify-end">
              <Button label="Open conversation" color-scheme="primary" variant="solid" size="medium" :is-disabled="!to.length || to.length >= directLimit" @onClick="startDirect" />
            </div>
          </div>
        </section>

        <p v-else class="m-0 hidden flex-1 p-space-20 font-label text-fontsize-14 leading-lineheight-20 text-text-subtle md:block">Select a conversation to read it here.</p>

        <!-- 3. The right panel: a thread or the details -->
        <aside v-if="current && panel" class="ch-panel z-10 flex min-h-0 w-full shrink-0 flex-col border-border-subtle bg-surface-container font-label md:border-l" :aria-label="panelTitle">
          <header class="flex h-space-56 shrink-0 items-center gap-space-8 border-b border-border-subtle px-space-16">
            <HeaderToolIcon type="back" class="md:hidden" :aria-label="`Back to ${current.title}`" @click="closePanel" />
            <h3 class="m-0 min-w-0 flex-1 truncate text-fontsize-16 font-bold leading-lineheight-24 text-text-default">{{ panelTitle }}</h3>
            <!-- Close as the modal and every other panel draws it: an icon with no outline at rest -->
            <Button class="hidden md:inline-flex" color-scheme="secondary" variant="minimal" size="small" native-type="button" tooltip="Close" aria-label="Close panel" @onClick="closePanel">
              <template #leftIcon><X :size="20" :stroke-width="1.75" /></template>
            </Button>
          </header>
          <ChatConversation v-if="panel === 'thread'" :conversation="current" :role="role" :parent-id="route.sub" compact @open-record="openRecord" @add-to-qa="qaMessage = $event" @promote="promoteMessage = $event" />
          <ChatDetails v-else :conversation="current" :role="role" :start="detailsTab" @open-record="openRecord" @reveal="reveal" />
        </aside>
      </div>

      <Popover :open="menuOpen" :anchor="$refs.more" placement="bottom-end" variant="card" :offset="4" :max-width="280" @close="menuOpen = false">
        <Menu :items="menuItems" :label="`More for ${current ? current.title : ''}`" @select="onMenu" />
      </Popover>
      <NewChannelModal :open="channelOpen" :role="role" @create="createChannel" @close="channelOpen = false" />
      <ModalV2 :is-visible="renaming" title="Rename channel" primary-label="Rename" secondary-label="Cancel" :primary-disabled="!newName.trim()" size="sm" @onPrimaryClick="rename" @closeModal="renaming = false">
        <template #modal-body><InputV2 v-model="newName" label="Name" :input-attrs="{ maxlength: 60 }" /></template>
      </ModalV2>
      <AddToQaPanel :open="!!qaMessage" :record="current ? current.record : null" :message="qaEntry" :ball-in-court-id="null" source="chat" @add="addToQa" @close="qaMessage = null" />
      <PromotePanel :open="!!promoteMessage" :thread-id="current ? current.title : ''" :message="promoteEntry" :subject="promoteSubject" :assignee-options="assignees" :can-see-cost="role.canSeeCost" :types="PROMOTE_TYPES" source="chat" @create="promote" @close="promoteMessage = null" />
    </template>
  </AppShell>
</template>

<script>
import Button from '@/components/Button/Button.vue';
import StatusChip from '@/components/StatusChip/StatusChip.vue';
import HeaderToolIcon from '@/componentsV2/HeaderToolIcon/HeaderToolIcon.vue';
import InputV2 from '@/componentsV2/InputV2/InputV2.vue';
import ModalV2 from '@/componentsV2/ModalV2/ModalV2.vue';
import Popover from '@/componentsV2/Popover/Popover.vue';
import SegmentedControl from '@/componentsV2/SegmentedControl/SegmentedControl.vue';
import SelectV2 from '@/componentsV2/SelectV2/SelectV2.vue';
import LoadRegion from '~/candidates/LoadRegion/LoadRegion.vue';
import { createLoad } from '~/candidates/LoadRegion/createLoad';
import Menu from '~/candidates/Menu/Menu.vue';
import RecipientField from '~/candidates/RecipientField/RecipientField.vue';
import ThreadList from '~/candidates/ThreadList/ThreadList.vue';
import AppShell from '~/modules/app/AppShell.vue';
import { currentRoute, go, originBack } from '~/modules/app/router';
import Tooltip from '@/componentsV2/Tooltip/index.vue';
import { inScope, projectLabel } from '~/modules/app/scope';
import { mockRequest } from '~/modules/mock/request';
import ChatConversation from '~/modules/chat/components/ChatConversation.vue';
import ChatDetails from '~/modules/chat/components/ChatDetails.vue';
import ConversationAvatar from '~/modules/chat/components/ConversationAvatar.vue';
import NewChannelModal from '~/modules/chat/components/NewChannelModal.vue';
import { CHAT_KINDS, DIRECT_LIMIT, conversationsFor, chatPeople, openDirect, createChannel, renameChannel, removeMember, setMuted, chatSandboxEvents, simulateChat, addChatToQa, promoteChatMessage } from '~/modules/chat/data';
import { listItem, avatarOf, recordView, membersLine, asRecipient, senderView } from '~/modules/chat/view';
import AddToQaPanel from '~/modules/correspondence/components/AddToQaPanel.vue';
import PromotePanel from '~/modules/correspondence/components/PromotePanel.vue';
import { ROLES, PROJECT, RECORD_KINDS, RECORD_SCREEN, currentRole, setRole, getPeople, getRecord } from '~/modules/correspondence/data';
import { eventsSandbox } from '~/modules/notifications/data';
import { ChevronDown, ChevronRight, MoreHorizontal, Paperclip, Search, Users, X } from '@development/linarc-icons';

/** What a chat message can become from here (spec §7). An RFI is raised on the RFI log, where its steps are set. */
const PROMOTE_TYPES = ['field-issue', 'change-order', 'daily-log'];

export default {
  name: 'ChatHome',
  prototype: {
    title: 'Communication › Chat',
    roles: () => ({ options: ROLES.map((r) => ({ value: r.id, label: r.label })), value: currentRole().id, set: setRole }),
    // The sandbox's Simulate event: chat's own (an arrival, a mention, offline) before the Notifications ones
    events: () => {
      const ntf = eventsSandbox();
      return {
        events: [...chatSandboxEvents(), ...ntf.events],
        fire: (id) => (String(id).startsWith('chat-') ? simulateChat(id, { openId: (currentRoute().id || '').split('/')[0], role: currentRole() }) : ntf.fire(id)),
      };
    },
  },
  components: { AppShell, Tooltip, Button, StatusChip, HeaderToolIcon, InputV2, ModalV2, Popover, SegmentedControl, SelectV2, LoadRegion, Menu, RecipientField, ThreadList, ChatConversation, ChatDetails, ConversationAvatar, NewChannelModal, AddToQaPanel, PromotePanel, MoreHorizontal, Paperclip, Search, Users, X },
  data() {
    return {
      role: currentRole(),
      route: this.readRoute(),
      // Opened from a record (D-102): the conversation's back button returns there
      origin: originBack((id) => (getRecord(id) || {}).code || id),
      load: createLoad({ label: 'conversations' }),
      opening: createLoad({ label: 'messages' }),
      loaded: false,
      query: '',
      view: 'all',
      recordType: '',
      collapsed: { direct: false, channel: false, record: false },
      detailsTab: 'members',
      highlightId: '',
      menuOpen: false,
      channelOpen: false,
      renaming: false,
      newName: '',
      to: [],
      qaMessage: null,
      promoteMessage: null,
      directLimit: DIRECT_LIMIT,
      ChevronDown,
      ChevronRight,
      PROMOTE_TYPES,
    };
  },
  computed: {
    conversations() {
      // A direct message nobody has written in yet shows only while it is open
      return conversationsFor(this.role).filter((c) => (c.kind === 'direct' || inScope(c.projectId)) && (c.messages.length || c.id === this.route.id));
    },
    rows() {
      return this.conversations.map((c) => listItem(c, this.role, this.$moment));
    },
    filtered() {
      const q = this.query.trim().toLowerCase();
      return this.rows.filter((r) => {
        if (this.view === 'unread' && !r.count) return false;
        if (this.view === 'mentions' && !r.mention) return false;
        if (r.kind === 'record' && this.recordType && r.recordType !== this.recordType) return false;
        return !q || r.haystack.includes(q);
      });
    },
    groups() {
      return CHAT_KINDS.map((k) => {
        const items = this.filtered.filter((r) => r.kind === k.id);
        return { ...k, items, unread: items.filter((r) => r.count && !r.muted).length, empty: 'No conversations of this type.' };
      }).filter((g) => g.items.length || (g.id === 'record' && this.recordType));
    },
    emptyList() {
      if (this.query.trim()) return `Nothing matches "${this.query.trim()}". Try a name, a record number or a word from a message.`;
      if (this.view === 'unread') return 'You are caught up. Nothing unread.';
      if (this.view === 'mentions') return 'Nobody has mentioned you.';
      return 'No conversations yet in this project. Start one with New message.';
    },
    viewOptions() {
      const unread = this.rows.filter((r) => r.count && !r.muted).length;
      const mentions = this.rows.filter((r) => r.mention).length;
      return [
        { value: 'all', label: 'All' },
        { value: 'unread', label: unread ? `Unread (${unread})` : 'Unread' },
        { value: 'mentions', label: mentions ? `Mentions (${mentions})` : 'Mentions' },
      ];
    },
    typeOptions() {
      const present = new Set(this.rows.filter((r) => r.kind === 'record').map((r) => r.recordType));
      return [{ value: '', label: 'All types' }, ...RECORD_KINDS.filter((k) => present.has(k.id)).map((k) => ({ value: k.id, label: k.label }))];
    },
    current() {
      return this.loaded ? this.conversations.find((c) => c.id === this.route.id) || null : null;
    },
    /** thread | details | '' */
    panel() {
      if (!this.current || !this.route.sub) return '';
      return this.route.sub === 'details' ? 'details' : this.current.messages.some((x) => x.id === this.route.sub) ? 'thread' : '';
    },
    panelTitle() {
      return this.panel === 'thread' ? 'Thread' : 'Details';
    },
    avatar() {
      return avatarOf(this.current);
    },
    record() {
      return this.current.recordId ? recordView(this.current.recordId) : null;
    },
    membersLabel() {
      return `Members (${this.current.memberIds.length})`;
    },
    /** The header's second line: the record's title, or who is in it; an outside person is always said (Q-C3). */
    about() {
      const c = this.current;
      const outside = c.external ? `Includes people outside ${PROJECT.gc}` : '';
      if (c.kind === 'record') return [c.subtitle, outside].filter(Boolean).join(' · ');
      if (c.kind === 'direct') {
        const people = c.otherIds.map((id) => getPeople().find((p) => p.id === id)).filter(Boolean);
        return people.length === 1 ? `${people[0].role} · ${people[0].company}` : [membersLine(c), outside].filter(Boolean).join(' · ');
      }
      return [c.private ? 'Private' : '', membersLine(c), projectLabel(c.projectId), outside].filter(Boolean).join(' · ');
    },
    menuItems() {
      const c = this.current;
      if (!c) return [];
      return [
        { id: 'details', label: 'View details' },
        { id: 'mute', label: c.muted ? 'Unmute' : 'Mute' },
        ...(c.kind === 'channel' && this.role.internal ? [{ id: 'rename', label: 'Rename channel' }] : []),
        ...(c.kind === 'channel' ? [{ id: 'leave', label: 'Leave channel' }] : []),
      ];
    },
    // ---- new message
    contacts() {
      return chatPeople(this.role).map(asRecipient);
    },
    internalDomains() {
      return [...new Set(getPeople().filter((p) => !p.guest).map((p) => p.email.split('@')[1].toLowerCase()))];
    },
    organizationName() {
      return PROJECT.gc;
    },
    toNote() {
      if (this.to.length >= DIRECT_LIMIT) return `A direct message holds up to ${DIRECT_LIMIT} people. For a larger group, create a channel.`;
      return 'One person, or several for a group message. If you have talked before, the conversation opens where you left it.';
    },
    // ---- a message becomes part of a record (spec §7): the Email module's panels, fed a chat message
    qaEntry() {
      return this.asEntry(this.qaMessage);
    },
    promoteEntry() {
      return this.asEntry(this.promoteMessage);
    },
    promoteSubject() {
      const text = (this.promoteMessage && this.promoteMessage.text) || '';
      // The first sentence, without the names it opens with
      return text.replace(/^(@\S+ \S+\s+)+/, '').split(/[.\n]/)[0].slice(0, 80);
    },
    assignees() {
      return getPeople().map((p) => ({ value: p.id, label: `${p.name} · ${p.company}` }));
    },
  },
  created() {
    this.fetch();
  },
  beforeDestroy() {
    this.load.destroy();
    this.opening.destroy();
  },
  methods: {
    readRoute() {
      const [id = '', sub = ''] = (currentRoute().id || '').split('/');
      return { id, sub };
    },
    fetch() {
      this.load.run(
        (signal) => mockRequest(() => true, { signal }),
        () => {
          this.loaded = true;
        },
      );
    },
    /** The hash follows in place (no history entry, no remount): Back leaves Chat, not a conversation. */
    setRoute(id, sub = '') {
      this.route = { id, sub };
      const url = new URL(window.location.href);
      url.hash = [id, sub].filter(Boolean).join('/');
      window.history.replaceState(window.history.state, '', url);
    },
    open(id) {
      if (id === this.route.id && !this.route.sub) return;
      this.menuOpen = false;
      this.highlightId = '';
      if (id === 'new') this.to = [];
      this.setRoute(id);
      // The messages of the conversation just opened: instant here, a skeleton under the sandbox's latency (D-24)
      if (id && id !== 'new') this.opening.run((signal) => mockRequest(() => true, { signal }), () => {});
    },
    toggle(id) {
      this.collapsed = { ...this.collapsed, [id]: !this.collapsed[id] };
    },
    openThread(messageId) {
      this.setRoute(this.route.id, messageId);
    },
    showDetails(tab) {
      if (this.panel === 'details' && this.detailsTab === tab) return this.closePanel();
      this.detailsTab = tab;
      this.setRoute(this.route.id, 'details');
      return null;
    },
    closePanel() {
      this.setRoute(this.route.id);
    },
    reveal(messageId) {
      this.highlightId = messageId;
      if (window.matchMedia('(max-width: 767px)').matches) this.closePanel();
      this.$nextTick(() => this.$refs.conversation && this.$refs.conversation.reveal(messageId));
    },
    openRecord(recordId) {
      const r = getRecord(recordId);
      if (r && RECORD_SCREEN[r.type]) go(RECORD_SCREEN[r.type], recordId);
    },
    onMenu(id) {
      this.menuOpen = false;
      const c = this.current;
      if (id === 'details') this.showDetails('about');
      else if (id === 'mute') setMuted(c.id, this.role, !c.muted);
      else if (id === 'rename') {
        this.newName = c.title;
        this.renaming = true;
      } else if (id === 'leave') {
        removeMember(c.id, this.role, this.role.personId);
        this.setRoute('');
      }
    },
    rename() {
      renameChannel(this.current.id, this.role, this.newName);
      this.renaming = false;
    },
    createChannel(fields) {
      this.channelOpen = false;
      this.open(createChannel(this.role, fields));
      this.$nextTick(() => this.$refs.conversation && this.$refs.conversation.focus());
    },
    startDirect() {
      const id = openDirect(this.role, this.to.map((r) => r.id).filter(Boolean));
      this.open(id);
      this.$nextTick(() => this.$refs.conversation && this.$refs.conversation.focus());
    },
    /** A chat message in the shape the Email module's panels read (a thread entry). */
    asEntry(m) {
      return m ? { id: m.id, body: m.text, attachments: m.files, sender: { ...senderView(m.senderId), id: m.senderId }, sentAt: m.sentAt } : null;
    },
    addToQa({ kind, body, attachments }) {
      const m = this.qaMessage;
      addChatToQa(this.current.recordId, { conversationId: this.current.id, messageId: m.id, actorId: this.role.personId, authorId: m.senderId, kind, body, attachments });
      this.qaMessage = null;
    },
    promote(fields) {
      const m = this.promoteMessage;
      promoteChatMessage(this.current.id, m.id, { ...fields, actorId: this.role.personId });
      this.promoteMessage = null;
    },
  },
};
</script>

<style scoped>
/* The list is 320 wide beside a conversation and the panel 400 (its four tabs fit without scrolling) (docs/chat/screens.md §1); below 768px each takes the
   whole container, and from 768 to 1023 the panel lies over the conversation instead of squeezing it. */
@media (min-width: 768px) {
  .ch-list {
    width: calc(var(--space-80) * 4);
  }
  .ch-panel {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: calc(var(--space-80) * 5);
  }
}
@media (min-width: 1024px) {
  .ch-panel {
    position: static;
  }
}
.ch-type {
  width: var(--space-124);
}
</style>
