<template>
  <!-- CANDIDATE 2026-12-18: proposed design-system component, see docs/components/ChatMessage.md. Not a prototype-local widget.
       One message of a conversation or one comment on a record: the sender's Avatar, name and time, the text (bold,
       italic, links, lists, mentions; format.js), then slots for what the host attaches (`files`, `records`), the
       ReactionBar, a thread summary ("3 replies · Last reply 10:05"), a result line (`note`: "Added to Q&A") and ONE
       state signal (Sending… / Not sent with Retry / Edited). `grouped` drops the avatar and name for a message that
       follows the same sender within minutes; `deleted` replaces the content with a muted line.
       Actions sit in a bar at the top-right (D-57), shown on hover, on keyboard focus and while `active` (the host sets
       it on tap, so a phone has the same actions): `actions` are icon buttons, `menu` the rows under More (the Menu
       candidate). The bar is absolutely placed, so the message never changes size when it shows.
       Holds no module data: names, times and labels arrive resolved. -->
  <article
    class="cm-root group relative flex gap-space-12 px-space-20 font-label"
    :class="[grouped ? 'py-space-2' : 'pb-space-2 pt-space-8', highlighted ? 'bg-surface-primary-muted' : active ? 'bg-surface-subtle' : 'hover:bg-surface-subtle']"
    :data-message-id="message.id"
    :data-state="message.state || null"
    :aria-label="`${message.sender.name}, ${message.time}`"
    @click="onClick"
  >
    <span class="cm-gutter flex shrink-0 justify-center">
      <Avatar v-if="!grouped" :img="message.sender.avatarUrl || undefined" :full-name-initials="message.sender.initials" color="auto" :color-seed="message.sender.name" :aria-label="message.sender.name" size="sm" shape="circle" />
    </span>
    <div class="flex min-w-0 flex-1 flex-col gap-space-4">
      <div v-if="!grouped" class="flex min-w-0 flex-wrap items-baseline gap-x-space-8 text-fontsize-12 leading-lineheight-16 text-text-subtle">
        <span class="text-fontsize-14 font-bold leading-lineheight-20 text-text-default">{{ message.sender.name }}</span>
        <span v-if="message.sender.tag">{{ message.sender.tag }}</span>
        <time :title="message.timeTitle">{{ message.time }}</time>
        <Pin v-if="message.pinned" :size="12" :stroke-width="2" class="self-center text-icon-inactive" aria-label="Pinned" />
      </div>

      <p v-if="message.deleted" class="m-0 text-fontsize-14 leading-lineheight-20 text-text-subtle">{{ message.deletedLabel || 'Message deleted' }}</p>
      <template v-else>
        <slot name="body">
          <div v-if="message.text" class="cm-text break-words text-fontsize-14 leading-lineheight-20 text-text-default" v-html="html" />
        </slot>
        <slot name="files" />
        <slot name="records" />
        <ReactionBar v-if="message.reactions && message.reactions.length" :reactions="message.reactions" :addable="reactable" :disabled="!reactable" @toggle="$emit('react', $event)" />
        <!-- The thread under this message: who replied, how many, when last (spec §6) -->
        <button v-if="message.thread && message.thread.count" type="button" class="cm-thread -ml-space-4 flex w-fit max-w-full items-center gap-space-8 rounded-radius-4 border-0 bg-transparent px-space-4 py-space-2 text-fontsize-12 leading-lineheight-16 hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-border-primary-focused" @click.stop="$emit('open-thread')">
          <span class="cm-people flex">
            <Avatar v-for="p in message.thread.people" :key="p.name" :img="p.avatarUrl || undefined" :full-name-initials="p.initials" color="auto" :color-seed="p.name" :aria-label="p.name" size="xs" shape="circle" />
          </span>
          <span class="font-bold text-text-primary-link">{{ message.thread.count }} {{ message.thread.count === 1 ? 'reply' : 'replies' }}</span>
          <span class="truncate text-text-subtle">Last reply {{ message.thread.lastTime }}</span>
        </button>
        <p v-if="message.note" class="m-0 flex flex-wrap items-center gap-x-space-4 text-fontsize-12 leading-lineheight-16 text-text-subtle">
          <Check :size="12" :stroke-width="2" aria-hidden="true" />
          <span>{{ message.note.text }}</span>
          <Button v-if="message.note.action" :label="message.note.action" variant="text" color-scheme="primary" size="small" @onClick="$emit('note-action')" />
        </p>
      </template>

      <!-- One state signal (D-17): red only for the message that did not go -->
      <p v-if="message.state === 'failed'" class="m-0 flex flex-wrap items-center gap-x-space-8 text-fontsize-12 leading-lineheight-16 text-text-error" role="alert">
        <AlertCircle :size="12" :stroke-width="2" aria-hidden="true" />
        <span>{{ message.stateLabel || 'Not sent' }}</span>
        <Button label="Retry" variant="text" color-scheme="primary" size="small" @onClick="$emit('retry')" />
      </p>
      <p v-else-if="message.stateLabel && !message.deleted" class="m-0 text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ message.stateLabel }}</p>
    </div>

    <!-- Actions, top-right (D-57). Kept in the DOM so keyboard focus reaches them; opacity only, never layout. -->
    <div v-if="hasActions && !message.deleted" class="cm-bar absolute right-space-16 flex items-center rounded-radius-6 border border-solid border-border-subtle bg-surface-container p-space-2 shadow-light-200" :class="active || menuOpen ? 'cm-bar--on' : ''" role="toolbar" :aria-label="`Actions for ${message.sender.name}'s message`">
      <Button v-for="a in actions" :key="a.id" color-scheme="secondary" variant="minimal" size="small" native-type="button" :tooltip="a.label" :aria-label="a.label" @onClick="$emit('action', a.id, $el)">
        <template #leftIcon><component :is="a.icon" aria-hidden="true" /></template>
      </Button>
      <span v-if="menu.length" ref="more" class="flex">
        <Button color-scheme="secondary" variant="minimal" size="small" native-type="button" tooltip="More" aria-label="More actions" :aria-expanded="menuOpen ? 'true' : 'false'" @onClick="menuOpen = !menuOpen">
          <template #leftIcon><MoreHorizontal aria-hidden="true" /></template>
        </Button>
      </span>
    </div>
    <Popover :open="menuOpen" :anchor="$refs.more" placement="bottom-end" variant="card" :offset="4" :max-width="280" @close="menuOpen = false">
      <Menu :items="menu" :label="`More actions for ${message.sender.name}'s message`" @select="pick" />
    </Popover>
  </article>
</template>

<script>
import Avatar from '@/components/Avatar/Avatar.vue';
import Button from '@/components/Button/Button.vue';
import Popover from '@/componentsV2/Popover/Popover.vue';
import Menu from '~/candidates/Menu/Menu.vue';
import ReactionBar from '~/candidates/ReactionBar/ReactionBar.vue';
import { AlertCircle, Check, MoreHorizontal, Pin } from '@development/linarc-icons';
import { formatMessage } from './format';

export default {
  name: 'ChatMessage',
  components: { Avatar, Button, Popover, Menu, ReactionBar, AlertCircle, Check, MoreHorizontal, Pin },
  props: {
    /**
     * { id, sender: { name, initials, avatarUrl?, tag?: "Apex Mechanical · External" }, time, timeTitle?, text,
     *   reactions?: ReactionBar reactions, thread?: { count, lastTime, people: [{ name, initials, avatarUrl? }] },
     *   note?: { text, action? }, state?: 'sending' | 'failed', stateLabel?: the one state line ("Not sent", "Sending…",
     *   "Edited"), deleted?, deletedLabel?, pinned? }
     */
    message: { type: Object, required: true },
    /** Follows the same sender closely: no avatar or name. */
    grouped: { type: Boolean, default: false },
    /** Names that read as mentions in the text; `selfName` is the reader, whose own mention is marked. */
    mentions: { type: Array, default: () => [] },
    selfName: { type: String, default: '' },
    /** Icon buttons of the action bar: [{ id, label, icon: component }]. */
    actions: { type: Array, default: () => [] },
    /** Rows under More: Menu items. */
    menu: { type: Array, default: () => [] },
    /** The reader may react (false on a read-only conversation). */
    reactable: { type: Boolean, default: true },
    /** The bar stays visible (the message a person tapped). */
    active: { type: Boolean, default: false },
    /** Tinted while something acts on it, or when a link lands on it. */
    highlighted: { type: Boolean, default: false },
  },
  // action(id, el) · react(emoji) · open-thread · retry · note-action · activate
  data() {
    return { menuOpen: false };
  },
  computed: {
    html() {
      return formatMessage(this.message.text, { mentions: this.mentions, selfName: this.selfName });
    },
    hasActions() {
      return this.actions.length > 0 || this.menu.length > 0;
    },
  },
  methods: {
    onClick(e) {
      if (!e.target.closest('button, a, input, textarea, [role="menu"]')) this.$emit('activate');
    },
    pick(id) {
      this.menuOpen = false;
      this.$emit('action', id, this.$el);
    },
  },
};
</script>

<style scoped>
/* The gutter is the avatar's width, so a grouped message lines up under the first one's text. */
.cm-gutter {
  width: var(--space-32);
}
.cm-people > * + * {
  margin-left: calc(var(--space-4) * -1);
}
.cm-bar {
  top: calc(var(--space-12) * -1);
  opacity: 0;
  pointer-events: none;
  transition: opacity 120ms;
}
.cm-root:hover .cm-bar,
.cm-root:focus-within .cm-bar,
.cm-bar--on {
  opacity: 1;
  pointer-events: auto;
}
@media (hover: none) {
  .cm-root:hover .cm-bar:not(.cm-bar--on) {
    opacity: 0;
    pointer-events: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .cm-bar {
    transition: none;
  }
}
.cm-text ::v-deep p {
  margin: 0;
}
.cm-text ::v-deep ul {
  margin: 0;
  list-style: disc;
  padding-left: var(--space-24);
}
.cm-text ::v-deep a {
  color: var(--text-primary-link);
  text-decoration: underline;
}
/* A mention is bold; the reader's own also carries a tint, so it is weight plus colour, never colour alone. */
.cm-text ::v-deep .cm-mention {
  font-weight: 700;
  color: var(--text-primary-link);
}
.cm-text ::v-deep .cm-mention--me {
  border-radius: var(--radius-4);
  background: var(--surface-primary-muted);
  padding: 0 var(--space-2);
}
</style>
