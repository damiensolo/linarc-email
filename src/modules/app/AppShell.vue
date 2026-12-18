<template>
  <!-- Shared shell for every screen of the module (D-13): top nav with the module tile, the tool strip and the
       account rail; the side-nav rail of the tool that lists the screen; AppLayout for the page. Module config:
       ./nav.js. Figma: Top Nav Bar (Module=…), Side Nav <Module>, Title Bar / Page or Title Bar / Workflow.
       The rail's selector bar is the module accent (nav.js ACCENT); without it SideNavV2 falls back to blue (F-063). -->
  <div class="flex flex-col h-full bg-surface-page">
    <TopNavBar
      ref="topNav"
      :module="{ ...module.tile, clickToToggle: true, chevronOpen: menuOpen }"
      :tools="{ items: tools, needBookmarks: SHOW.bookmarks, needCreate: SHOW.create && !!QUICK_CREATE, isAdmin: false, selectedColor: module.accent.text, dropdownOffsetY: MENU_OFFSET }"
      :context="{
        enabled: true,
        primaryLabel: pickedProject.label,
        primaryOptions: projectOptions,
        primarySelectedValue: pickedProject.value,
        secondaryOptions: PLACES,
      }"
      :account="account"
      :overflow="overflow"
      :user-details="USER"
      @tool-click="onTool"
      @account-click="onAccount"
      @context-primary-select="onProject"
      @module-click="menuOpen = !menuOpen"
    >
      <!-- Bookmarks menu: the mega-menu items the user bookmarked (DynamicMegaMenu, Figma Mega Menu/Bookmarks). -->
      <template v-if="SHOW.bookmarks" #bookmarks-dropdown>
        <DynamicMegaMenu
          :items="bookmarkedItems"
          :active-module-id="activeMenuItem"
          aria-label="Bookmarks"
          empty-state-title="No bookmarks yet"
          empty-state-description="Bookmark items in the menu to add them here."
          :empty-state-render-icon="bookmarkIcon"
          @item-click="onMenuItem"
          @item-bookmark-click="onBookmark"
        >
          <template #item-icon="{ item, iconColor }">
            <component :is="item.icon" :size="20" :stroke-width="1.75" :color="iconColor" />
          </template>
        </DynamicMegaMenu>
      </template>
      <!-- Create menu: Quick Create Menu (StaticMegaMenu, in flow inside the Create cell's dropdown). -->
      <template v-if="SHOW.create && QUICK_CREATE" #create-dropdown>
        <StaticMegaMenu :columns="QUICK_CREATE" aria-label="Quick create" @item-click="onCreate">
          <template #item-icon="{ item, iconColor }">
            <component :is="item.icon" :size="20" :stroke-width="1.75" :color="iconColor" />
          </template>
        </StaticMegaMenu>
      </template>
    </TopNavBar>

    <!-- Module mega menu: every area of the app (nav.js MEGA_MENU), floating under the module tile. The tile toggles it;
         a click outside, Escape, the X (phone layout) or picking an item closes it. -->
    <StaticMegaMenu
      :columns="menuColumns"
      :target-ref="menuAnchor"
      :position-active="menuOpen"
      :target-offset-y="MENU_OFFSET"
      :shift-padding="0"
      :max-column-width="280"
      :active-module-id="activeMenuItem"
      aria-label="Modules"
      @item-click="onMenuItem"
      @item-bookmark-click="onBookmark"
      @dismiss="menuOpen = false"
      @close="closeMenu"
    >
      <template #item-icon="{ item, iconColor }">
        <component :is="item.icon" :size="20" :stroke-width="1.75" :color="iconColor" />
      </template>
    </StaticMegaMenu>

    <!-- A Critical that arrived in this session: a nonblocking bar under the top nav (docs/notifications/spec.md §7). -->
    <NotificationsBanner />

    <div class="flex flex-1 min-h-0">
      <SideNavV2
        v-if="railMode !== 'none'"
        class="hidden md:flex h-full shrink-0"
        :aria-label="railLabel"
        :module-list="rail"
        :selected-id="selectedNav"
        :selector-color="module.accent.icon"
        @click="onNav"
      />

      <AppLayout
        class="flex-1 min-w-0"
        :left-panel-enabled="false"
        :right-panel-enabled="rightPanel"
        :right-panel-visible="rightPanel"
        :bottom-panel-enabled="bottomPanel"
        :bottom-panel-visible="bottomPanel"
        :bottom-panel-resizable="false"
        :bottom-panel-default-height="64"
        :bottom-panel-min-height="64"
        :no-bottom-padding="true"
        :scrollable-content="scrollableContent"
        :persist-preferences="false"
        :header-size="headerSize"
      >
        <template #header>
          <!-- Default: Title Bar / Page (title only). Detail and create screens pass their own (Title Bar / Workflow). -->
          <!-- Entered Communication from a record: the labelled way back to it comes first (D-92). -->
          <span class="flex min-w-0 items-center gap-space-12">
            <Button v-if="origin" :label="originLabel" color-scheme="secondary" variant="text" size="small" class="shrink-0" @onClick="goBack">
              <template #leftIcon><ArrowLeft :size="16" :stroke-width="1.75" /></template>
            </Button>
            <span v-if="origin" class="h-space-20 w-px shrink-0 bg-border-subtle" aria-hidden="true" />
            <slot name="header">
              <span class="font-label font-bold text-fontsize-16 leading-lineheight-24 text-text-default">{{ title }}</span>
            </slot>
          </span>
        </template>
        <template #header-actions>
          <slot name="header-actions" />
        </template>
        <template #content>
          <slot name="content" />
        </template>
        <template v-if="rightPanel" #right-panel>
          <slot name="right-panel" />
        </template>
        <template v-if="bottomPanel" #bottom-panel>
          <slot name="bottom-panel" />
        </template>
      </AppLayout>
    </div>

    <!-- Notifications (the bell): the drawer over the page (docs/notifications/screens.md §1, D-52). -->
    <NotificationsDrawer :open="ui.panel === 'notifications'" @close="closePanel" />
    <!-- Email and Chat follow the same rule: the icon opens a panel over the page, one at a time (D-92). -->
    <CommunicationPanel
      :open="ui.panel === 'email'"
      title="Email"
      :source="emailSource"
      empty-text="No email yet."
      @close="closePanel"
      @closed="onPanelClosed"
      @open="openThread"
      @open-all="openSection('email')"
    >
      <template #footer-start>
        <Button label="Compose" color-scheme="secondary" variant="text" size="small" @onClick="composeAfterClose" />
      </template>
    </CommunicationPanel>
    <CommunicationPanel
      :open="ui.panel === 'chat'"
      title="Chat"
      layout="conversation"
      :source="chatSource"
      empty-text="No conversations yet."
      @close="closePanel"
      @open="openChat"
      @open-all="openSection('chat')"
    />
    <ComposePanel :open="composing" :role="role" :record-id="composeRecordId" @close="composing = false" @sent="onSent" />

    <!-- Help: what used to be the megaphone (Linarc's own news) and the support chat icons sits here (D-92). -->
    <Popover :open="helpOpen" :anchor="helpAnchor" placement="bottom-end" variant="card" :offset="12" :max-width="280" @close="helpOpen = false">
      <div class="flex min-w-full flex-col py-space-4" role="menu" aria-label="Help">
        <button v-for="h in HELP" :key="h" type="button" role="menuitem" class="m-0 w-full cursor-pointer border-0 bg-transparent px-space-16 py-space-8 text-left font-label text-fontsize-14 leading-lineheight-20 text-text-default hover:bg-surface-subtle focus-visible:bg-surface-subtle focus-visible:outline-none" @click="helpOpen = false">{{ h }}</button>
      </div>
    </Popover>
  </div>
</template>

<script>
import TopNavBar from '@/components/TopNavBar/index.vue';
import StaticMegaMenu from '@/components/MegaMenu/StaticMegaMenu/index.vue';
import DynamicMegaMenu from '@/components/MegaMenu/DynamicMegaMenu/index.vue';
import SideNavV2 from '@/componentsV2/SideNavV2/SideNavV2.vue';
import AppLayout from '@/componentsV2/AppLayout/AppLayout.vue';
import Button from '@/components/Button/Button.vue';
import Popover from '@/componentsV2/Popover/Popover.vue';
import { ArrowLeft, Bell, Bookmark, Mail, MessageCircle } from '@development/linarc-icons';
import { MODULES, TOOLS, RAILS, MEGA_MENU, QUICK_CREATE, PROJECTS, CURRENT_PROJECT, PLACES, USER } from './nav';
import { go, href, isBuilt, currentOrigin, setRecordInView } from './router';
import { ALL_PROJECTS, projectScope, setProjectScope, revealProject } from './scope';
import { unreadEmailCount, emailSections, chatSections } from './communication';
import CommunicationPanel from './CommunicationPanel.vue';
import { accountWithSettings, overflowWithSettings, onAccountClick } from '~/modules/sandbox';
import { session, setBookmark } from '~/modules/session';
import { currentRole, getPerson, getRecord, getThread, recordLabel } from '~/modules/correspondence/data';
import ComposePanel from '~/modules/correspondence/components/ComposePanel.vue';
import { chatBadgeFor, getConversation } from '~/modules/chat/data';
import { countsFor } from '~/modules/notifications/data';
import { ui, openPanel, closePanel } from '~/modules/notifications/ui';
import NotificationsDrawer from '~/modules/notifications/components/NotificationsDrawer.vue';
import NotificationsBanner from '~/modules/notifications/components/NotificationsBanner.vue';

/** Gap (px) between the top nav and its menus: the module mega menu and the tool dropdowns line up. */
const MENU_OFFSET = 6;

/** Top-nav controls this prototype doesn't use yet; set to true to bring one back (menus and nav.js config are kept). */
const SHOW = { bookmarks: false, create: false };

/** The Help menu. Its destinations are outside this prototype. */
const HELP = ['Help center', "What's new", 'Contact support'];

/** Communication screens whose title bar offers the way back to the record (preferences keep their own back button). */
const WITH_ORIGIN = ['email', 'thread', 'chat', 'notifications'];

export default {
  name: 'AppShell',
  components: { Button, Popover, ArrowLeft, CommunicationPanel, ComposePanel, TopNavBar, StaticMegaMenu, DynamicMegaMenu, SideNavV2, AppLayout, NotificationsDrawer, NotificationsBanner },
  props: {
    /** Screen name from router.js SCREENS; selects the tool and its rail item. */
    screen: { type: String, required: true },
    /** The record this screen shows, when it shows one: panels list what is about it first, and Communication offers
        the way back to it (D-92). */
    recordId: { type: String, default: null },
    /** Page title for the default header (Title Bar / Page). */
    title: { type: String, required: true },
    /** Sets AppLayout's right panel enabled and visible (both are needed, F-046). */
    rightPanel: { type: Boolean, default: false },
    /** Fixed 64px bar under the content (step navigation on create screens). */
    bottomPanel: { type: Boolean, default: false },
    scrollableContent: { type: Boolean, default: false },
    /** `comfortable` (64px, Title Bar / Workflow Size=Comfortable) on detail and create screens with a back button
        (HeaderToolIcon type="back", D-25); list screens keep the 48px Title Bar / Page (`default`). */
    headerSize: { type: String, default: 'default' },
    /** `tool` (the rail of the tool that lists the screen) or `none` for a screen outside every tool (Notifications, Q-A2). */
    railMode: { type: String, default: 'tool' },
  },
  data() {
    // The tool whose rail lists this screen; the first tool otherwise.
    const owns = (i) => i.screen === this.screen || (i.screens || []).includes(this.screen);
    const owner = Object.keys(RAILS).find((tool) => RAILS[tool].some(owns));
    return {
      HELP,
      QUICK_CREATE,
      PROJECTS,
      PLACES,
      USER,
      MENU_OFFSET,
      SHOW,
      selectedTool: owner || TOOLS[0].id,
      menuOpen: false,
      helpOpen: false,
      helpAnchor: null,
      composing: false,
      composeNext: false, // Compose was picked in the Email panel: open it once that panel has gone
      origin: WITH_ORIGIN.includes(this.screen) ? currentOrigin() : null,
      ui,
    };
  },
  computed: {
    /** MEGA_MENU with the session's bookmarks applied; a row whose tool has a built screen gets that screen's link
        (so open-in-new-tab works); the rest have no link (nothing to open in the prototype). */
    menuColumns() {
      return MEGA_MENU.map((column) => ({
        ...column,
        groups: column.groups.map((group) => ({
          ...group,
          items: group.items.map((item) => {
            const bookmarked = item.id in session.bookmarks ? session.bookmarks[item.id] : !!item.bookmarked;
            const screen = item.screen || this.menuItemScreen(item.id);
            return { ...item, bookmarked, url: (screen && href(screen)) || '' };
          }),
        })),
      }));
    },
    /** Bookmarked rows in menu order, each keeping its section's icon colour. */
    bookmarkedItems() {
      return this.menuColumns.flatMap((column) =>
        column.groups.flatMap((group) =>
          group.items.filter((item) => item.bookmarked).map((item) => ({ iconColor: group.iconColor, ...item })),
        ),
      );
    },
    /** The mega-menu row of the tool on screen. */
    activeMenuItem() {
      return this.inCommunication ? this.selectedNav : this.currentTool.menuItem || null;
    },
    role() {
      return currentRole();
    },
    inCommunication() {
      return this.selectedTool === 'communication';
    },
    module() {
      return MODULES[this.inCommunication ? 'communication' : 'project'];
    },
    railLabel() {
      return this.inCommunication ? 'Communication' : this.currentTool.label;
    },
    originLabel() {
      return `Back to ${recordLabel(this.origin.recordId)}`;
    },
    /** What Compose pins: the record on screen, unless it is closed (a closed record can't send email, D-85). */
    composeRecordId() {
      const r = this.recordId && getRecord(this.recordId);
      return r && !r.closed ? r.id : null;
    },
    /** The three communication icons' counts, across every project (D-92): unread email, messages to me, what I owe. */
    badges() {
      return { email: unreadEmailCount(this.role), chat: chatBadgeFor(this.role), bell: countsFor(this.role) };
    },
    /** The bell's count = distinct Needs action items for the viewer or their cover; its colour says whether a Critical
        is unacknowledged (warning-high), acknowledged (standby) or none (indeterminate). docs/notifications/spec.md §6. */
    account() {
      const { email, chat, bell: c } = this.badges;
      const status = c.criticalUnacknowledged ? 'warning-high' : c.critical ? 'standby' : 'indeterminate';
      const base = accountWithSettings({ email: true, announcement: false, message: true, chatSupport: false, help: true, notifications: true, profile: true });
      return {
        ...base,
        // The viewer's photo, not the glyph: a realistic header, and a blue circle no longer competes with the counts.
        profileAvatarSrc: (getPerson(this.role.personId) || {}).avatarUrl || '',
        order: ['email', 'message', 'notifications'],
        emailBadge: { count: email || undefined, status: 'indeterminate' },
        messageBadge: { count: chat || undefined, status: 'indeterminate' },
        notificationsBadge: { count: c.bell || undefined, status },
        ariaLabels: { ...base.ariaLabels, message: 'Chat', notifications: `Notifications: ${c.bell} need action${c.critical ? `, ${c.critical} critical, ${c.criticalUnacknowledged} not acknowledged` : ''}` },
      };
    },
    overflow() {
      const { email, chat, bell } = this.badges;
      const row = (id, label, icon, n, word) => ({ id, label: n ? `${label} · ${n} ${word}` : label, icon });
      return overflowWithSettings([
        row('email', 'Email', Mail, email, 'unread'),
        row('message', 'Chat', MessageCircle, chat, 'unread'),
        row('notifications', 'Notifications', Bell, bell.bell, 'to do'),
      ]);
    },
    tools() {
      if (this.inCommunication) return []; // the rail holds its sections (D-92)
      return TOOLS.map((t) => ({ ...t, isSelected: this.railMode !== 'none' && t.id === this.selectedTool }));
    },
    currentTool() {
      return TOOLS.find((t) => t.id === this.selectedTool) || TOOLS[0];
    },
    /** In Communication the picker is the filter, with All projects first; elsewhere it names the project in hand. */
    projectOptions() {
      return this.inCommunication ? [{ value: ALL_PROJECTS, label: 'All projects' }, ...PROJECTS] : PROJECTS;
    },
    pickedProject() {
      const id = this.inCommunication ? projectScope() : CURRENT_PROJECT;
      return this.projectOptions.find((p) => p.value === id) || PROJECTS[0];
    },
    rail() {
      return RAILS[this.selectedTool] || [];
    },
    selectedNav() {
      const item = this.rail.find((i) => i.screen === this.screen || (i.screens || []).includes(this.screen));
      return item ? item.id : (this.rail[0] || {}).id;
    },
  },
  watch: {
    recordId: { immediate: true, handler: setRecordInView },
    // Escape closes the menu while focus is still on the tile (the panel only hears keys from inside it).
    menuOpen(open) {
      document[open ? 'addEventListener' : 'removeEventListener']('keydown', this.onMenuKeydown);
    },
  },
  beforeDestroy() {
    document.removeEventListener('keydown', this.onMenuKeydown);
  },
  methods: {
    /** Email, Chat and the bell open their panel over the page; Help its menu; the gear toggles the sandbox chrome. */
    onAccount(payload) {
      const id = payload && payload.id;
      const panel = { email: 'email', message: 'chat', notifications: 'notifications' }[id];
      if (panel) openPanel(panel);
      else if (id === 'help') {
        this.helpAnchor = this.$refs.topNav.triggerById('help');
        this.helpOpen = !this.helpOpen;
      } else onAccountClick(payload);
    },
    closePanel,
    emailSource() {
      return emailSections(this.role, this.$moment, this.recordId);
    },
    chatSource() {
      return chatSections(this.role, this.$moment, this.recordId);
    },
    openThread(id) {
      closePanel();
      revealProject((getThread(id) || {}).projectId);
      go('thread', id);
    },
    openChat(id) {
      closePanel();
      revealProject((getConversation(id, this.role) || {}).projectId);
      go('chat', id);
    },
    openSection(screen) {
      closePanel();
      if (screen !== this.screen) go(screen);
    },
    composeAfterClose() {
      this.composeNext = true;
      closePanel();
    },
    onPanelClosed() {
      if (this.composeNext) this.composing = true;
      this.composeNext = false;
    },
    onSent(thread) {
      this.composing = false;
      go('thread', thread.id);
    },
    goBack() {
      go(this.origin.screen, this.origin.id);
    },
    /** The picker filters Communication; on a record screen there is no second project to switch to in this prototype. */
    onProject(payload) {
      const id = payload && (payload.value || payload.id || (payload.option && payload.option.value));
      if (this.inCommunication && id) setProjectScope(id);
    },
    bookmarkIcon() {
      return Bookmark;
    },
    /** StaticMegaMenu's `targetRef`: the 82px module tile. */
    menuAnchor() {
      return this.$refs.topNav ? this.$refs.topNav.moduleIconEl() : null;
    },
    /** Close the module menu and give focus back to the tile it opened from. */
    closeMenu() {
      this.menuOpen = false;
      const tile = this.menuAnchor();
      const button = tile && tile.querySelector('[role="button"]');
      if (button) button.focus();
    },
    onMenuKeydown(e) {
      if (e.key === 'Escape') this.closeMenu();
    },
    /** First built screen of the tool a mega-menu row stands for, or null. */
    menuItemScreen(menuItem) {
      const tool = TOOLS.find((t) => t.menuItem === menuItem);
      const item = tool && (RAILS[tool.id] || []).find((i) => i.screen && isBuilt(i.screen));
      return item ? item.screen : null;
    },
    /** A row in the module or Bookmarks menu: open its tool's screen when the prototype has one, then close the menus.
        Areas outside this prototype stay where they are. */
    onMenuItem({ item } = {}) {
      this.menuOpen = false;
      const tools = this.$refs.topNav && this.$refs.topNav.$refs.projectTools;
      const bookmarks = tools && tools.$refs.bookmarksTools;
      if (bookmarks) bookmarks.closeDropdown();
      if (item && item.screen) {
        if (item.screen !== this.screen) go(item.screen);
        return;
      }
      const tool = item && TOOLS.find((t) => t.menuItem === item.id);
      if (!tool) return;
      const screen = this.menuItemScreen(item.id);
      if (screen && screen !== this.screen) go(screen);
      else this.selectedTool = tool.id;
    },
    onBookmark({ id, bookmarked }) {
      setBookmark(id, bookmarked);
    },
    /** A top-nav tool opens its first built screen (RFIs → the RFI log), as its mega-menu row does.
        A tool with no built screen, or the one already open, only shows its rail. */
    onTool({ id }) {
      const item = (RAILS[id] || []).find((i) => i.screen && isBuilt(i.screen));
      if (item && item.screen !== this.screen) go(item.screen);
      else if (RAILS[id]) this.selectedTool = id;
    },
    onNav({ id }) {
      const item = this.rail.find((i) => i.id === id);
      // Only screens that exist as prototypes navigate; the rest are inert until built.
      if (item && item.screen && item.screen !== this.screen && isBuilt(item.screen)) go(item.screen);
    },
    /** A Quick Create item: navigate when its create screen exists (name the screen `create-<id>` in router.js). */
    onCreate(item) {
      if (item && item.id) go(`create-${item.id}`);
    },
  },
};
</script>
