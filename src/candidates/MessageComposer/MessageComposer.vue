<template>
  <!-- CANDIDATE 2026-12-18: proposed design-system component, see docs/components/MessageComposer.md. Not a prototype-local widget.
       Where a person writes a chat message, a thread reply or a comment: ONE field that grows with the text (to eight
       lines, then scrolls) inside a single outlined box, the files waiting to go as tiles, and a row of actions under
       it: Attach (a Menu of the host's options), Mention, Emoji, Format, and Send at the right. Send is the only
       coloured control. Enter sends and Shift+Enter adds a line; with `enterSends` off (a phone) Enter adds a line.
       Files can be dropped on the box or pasted; the host receives them (`files`) and passes back what waits (`pending`).
       Typing `@` or `#` asks the host for suggestions (`query`); the host passes rows (`suggestions`) and the composer
       shows them above the field, moves through them with the arrow keys and inserts the pick. Format shows four
       buttons that wrap the selection in the plain marks the message format reads (**bold**, _italic_, a list, a link).
       `editing` turns Send into Save with Cancel beside it. `notice` replaces the whole composer with one line for a
       conversation that takes no messages. Nothing here opens a modal. -->
  <p v-if="notice" class="m-0 border-t border-border-subtle px-space-20 py-space-16 font-label text-fontsize-14 leading-lineheight-20 text-text-subtle">{{ notice }}</p>
  <form v-else class="mc-root relative font-label" :class="compact ? 'px-space-16 pb-space-12' : 'px-space-20 pb-space-16'" @submit.prevent="send" @dragover.prevent="dragging = true" @dragleave="dragging = false" @drop.prevent="onDrop">
    <div ref="box" class="mc-box flex flex-col rounded-radius-6 border border-solid bg-surface-container" :class="dragging ? 'border-border-primary-focused bg-surface-primary-muted' : 'border-border-input focus-within:border-border-info'">
      <div v-if="formatting" class="flex items-center gap-space-2 border-b border-border-subtle px-space-4 py-space-2" role="toolbar" aria-label="Formatting">
        <Button v-for="f in FORMATS" :key="f.id" color-scheme="secondary" variant="minimal" size="small" native-type="button" :tooltip="f.label" :aria-label="f.label" @onClick="format(f.id)">
          <template #leftIcon><component :is="f.icon" aria-hidden="true" /></template>
        </Button>
      </div>
      <textarea
        ref="field"
        class="mc-field block w-full resize-none border-0 bg-transparent px-space-12 py-space-10 font-label text-fontsize-14 leading-lineheight-20 text-text-default outline-none placeholder:text-text-inactive"
        rows="1"
        :value="value"
        :placeholder="dragging ? 'Drop files to attach them' : placeholder"
        :aria-label="placeholder"
        :disabled="disabled"
        aria-autocomplete="list"
        :aria-expanded="suggestions.length ? 'true' : 'false'"
        @input="onInput"
        @keydown="onKey"
        @paste="onPaste"
        @blur="closeSoon"
      />
      <!-- What waits to go with the message: files (tiles with a remove button), then whatever the host adds -->
      <ul v-if="pending.length" class="m-0 flex list-none flex-wrap gap-space-12 px-space-12 pb-space-8 pt-space-0" aria-label="Files to send">
        <li v-for="f in pending" :key="f.id" class="flex w-space-88 flex-col gap-space-4">
          <AttachmentThumbnail :name="f.name" :thumbnail-url="f.thumbnailUrl || ''" :openable="false" :downloadable="false" removable @remove="$emit('remove-file', f.id)" />
          <span class="truncate text-fontsize-12 leading-lineheight-16" :class="f.failed ? 'text-text-error' : 'text-text-subtle'" :title="f.name">{{ f.failed ? 'Upload failed' : f.name }}</span>
        </li>
      </ul>
      <div v-if="$slots.attachments" class="flex flex-wrap gap-space-8 px-space-12 pb-space-8"><slot name="attachments" /></div>
      <div class="relative flex items-center gap-space-2 px-space-4 pb-space-4">
        <span v-if="attachOptions.length" ref="attach" class="flex">
          <Button color-scheme="secondary" variant="minimal" size="small" native-type="button" tooltip="Attach" aria-label="Attach" :aria-expanded="open === 'attach' ? 'true' : 'false'" :is-disabled="disabled" @onClick="toggle('attach')">
            <template #leftIcon><Paperclip aria-hidden="true" /></template>
          </Button>
        </span>
        <Button v-if="mentionable" color-scheme="secondary" variant="minimal" size="small" native-type="button" tooltip="Mention someone" aria-label="Mention someone" :is-disabled="disabled" @onClick="insert('@')">
          <template #leftIcon><AtSign aria-hidden="true" /></template>
        </Button>
        <span ref="emoji" class="flex">
          <Button color-scheme="secondary" variant="minimal" size="small" native-type="button" tooltip="Emoji" aria-label="Emoji" :aria-expanded="open === 'emoji' ? 'true' : 'false'" :is-disabled="disabled" @onClick="toggle('emoji')">
            <template #leftIcon><Smile aria-hidden="true" /></template>
          </Button>
        </span>
        <Button color-scheme="secondary" variant="minimal" size="small" native-type="button" :tooltip="formatting ? 'Hide formatting' : 'Formatting'" aria-label="Formatting" :aria-pressed="formatting ? 'true' : 'false'" :is-disabled="disabled" @onClick="formatting = !formatting">
          <template #leftIcon><Type aria-hidden="true" /></template>
        </Button>
        <span class="flex-1" />
        <Button v-if="editing" label="Cancel" color-scheme="secondary" variant="minimal" size="small" native-type="button" @onClick="$emit('cancel')" />
        <Button :label="editing ? 'Save' : sendLabel" color-scheme="primary" variant="solid" size="small" native-type="submit" :is-disabled="!canSend" />
        <input ref="file" type="file" multiple class="sr-only" tabindex="-1" aria-hidden="true" @change="onPick" />
        <input ref="camera" type="file" accept="image/*" capture="environment" class="sr-only" tabindex="-1" aria-hidden="true" @change="onPick" />
      </div>
    </div>

    <Popover :open="open === 'attach'" :anchor="$refs.attach" placement="top-start" variant="card" :offset="4" :max-width="280" @close="open = ''">
      <Menu :items="attachOptions" label="Attach" @select="onAttach" />
    </Popover>
    <Popover :open="open === 'emoji'" :anchor="$refs.emoji" placement="top-start" variant="card" :offset="4" @close="open = ''">
      <EmojiMenu @select="insert($event)" />
    </Popover>
    <!-- Suggestions for @ and #: above the box, the field keeps focus; arrows move, Enter or Tab picks, Esc closes -->
    <Popover :open="suggestions.length > 0 && !!trigger" :anchor="$refs.box" placement="top-start" variant="card" :offset="4" :max-width="360" :trap-focus="false" :restore-focus="false" @close="clearTrigger">
      <ul class="m-0 flex list-none flex-col p-space-0 py-space-4" role="listbox" :aria-label="trigger === '@' ? 'People' : 'Records'">
        <li
          v-for="(s, i) in suggestions"
          :key="s.id"
          role="option"
          :aria-selected="i === index ? 'true' : 'false'"
          class="flex cursor-pointer items-center gap-space-8 px-space-12 py-space-8 text-fontsize-14 leading-lineheight-20 text-text-default"
          :class="i === index ? 'bg-surface-subtle' : ''"
          @mousedown.prevent="pick(s)"
          @mouseenter="index = i"
        >
          <slot name="suggestion" :item="s">
            <span class="min-w-0 flex-1 truncate">{{ s.label }}</span>
          </slot>
          <span v-if="s.meta" class="shrink-0 text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ s.meta }}</span>
        </li>
      </ul>
    </Popover>
  </form>
</template>

<script>
import Button from '@/components/Button/Button.vue';
import AttachmentThumbnail from '@/componentsV2/AttachmentThumbnail/AttachmentThumbnail.vue';
import Popover from '@/componentsV2/Popover/Popover.vue';
import EmojiMenu from '~/candidates/EmojiMenu/EmojiMenu.vue';
import Menu from '~/candidates/Menu/Menu.vue';
import { AtSign, Bold, Italic, Link, List, Paperclip, Smile, Type } from '@development/linarc-icons';

/** The field grows to this many lines, then scrolls. */
const MAX_LINES = 8;

export default {
  name: 'MessageComposer',
  components: { Button, AttachmentThumbnail, Popover, EmojiMenu, Menu, AtSign, Paperclip, Smile, Type },
  props: {
    /** The text (v-model). */
    value: { type: String, default: '' },
    placeholder: { type: String, default: 'Write a message' },
    /** Files waiting to go: [{ id, name, thumbnailUrl?, failed? }]. */
    pending: { type: Array, default: () => [] },
    /** Rows of the Attach menu (Menu items). `upload` and `camera` open the system picker here; others are emitted. */
    attachOptions: { type: Array, default: () => [] },
    /** Rows for the open @ or # query: [{ id, label, insert, meta? }]. */
    suggestions: { type: Array, default: () => [] },
    mentionable: { type: Boolean, default: true },
    /** Enter sends (desktop). Off: Enter adds a line and only the button sends (a phone). */
    enterSends: { type: Boolean, default: true },
    /** Something other than text makes the message sendable (a record the host attached). */
    hasAttachments: { type: Boolean, default: false },
    editing: { type: Boolean, default: false },
    sendLabel: { type: String, default: 'Send' },
    /** Tighter padding, for a panel. */
    compact: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    /** Replaces the composer with one line: why nothing can be written here. */
    notice: { type: String, default: '' },
  },
  // input(text) · send · cancel · files(File[]) · remove-file(id) · attach(optionId) · query({ trigger, text } | null) · pick(suggestion)
  data() {
    return {
      open: '',
      formatting: false,
      dragging: false,
      trigger: '',
      triggerAt: -1,
      index: 0,
      FORMATS: [
        { id: 'bold', label: 'Bold', icon: Bold },
        { id: 'italic', label: 'Italic', icon: Italic },
        { id: 'list', label: 'List', icon: List },
        { id: 'link', label: 'Link', icon: Link },
      ],
    };
  },
  computed: {
    canSend() {
      return !this.disabled && (this.value.trim().length > 0 || this.hasAttachments || this.pending.some((f) => !f.failed));
    },
  },
  watch: {
    value() {
      this.$nextTick(this.resize);
    },
    suggestions() {
      this.index = 0;
    },
  },
  mounted() {
    this.resize();
  },
  methods: {
    focus() {
      if (this.$refs.field) this.$refs.field.focus();
    },
    resize() {
      const el = this.$refs.field;
      if (!el) return;
      el.style.height = 'auto';
      const line = parseFloat(getComputedStyle(el).lineHeight) || 20;
      const pad = el.offsetHeight - el.clientHeight + parseFloat(getComputedStyle(el).paddingTop) + parseFloat(getComputedStyle(el).paddingBottom);
      el.style.height = `${Math.min(el.scrollHeight, line * MAX_LINES + pad)}px`;
    },
    setText(text, caret) {
      this.$emit('input', text);
      this.$nextTick(() => {
        const el = this.$refs.field;
        if (!el) return;
        el.focus();
        if (caret != null) el.setSelectionRange(caret, caret);
      });
    },
    send() {
      if (!this.canSend) return;
      this.clearTrigger();
      this.$emit('send');
    },
    toggle(what) {
      this.open = this.open === what ? '' : what;
    },
    /** Put text at the caret (an emoji, the @ button). */
    insert(text) {
      const el = this.$refs.field;
      const at = el ? el.selectionStart : this.value.length;
      const lead = text === '@' && at > 0 && !/\s/.test(this.value[at - 1]) ? ' ' : '';
      this.open = '';
      this.setText(this.value.slice(0, at) + lead + text + this.value.slice(el ? el.selectionEnd : at), at + lead.length + text.length);
      if (text === '@') this.$nextTick(() => this.readTrigger(this.value.slice(0, at) + lead + text, at + lead.length + 1));
    },
    format(id) {
      const el = this.$refs.field;
      const [a, b] = [el.selectionStart, el.selectionEnd];
      const picked = this.value.slice(a, b);
      const wrap = { bold: ['**', '**', 'bold text'], italic: ['_', '_', 'italic text'], link: ['', '', 'https://'] }[id];
      if (id === 'list') {
        const start = this.value.lastIndexOf('\n', a - 1) + 1;
        this.setText(`${this.value.slice(0, start)}- ${this.value.slice(start)}`, b + 2);
        return;
      }
      const body = picked || wrap[2];
      this.setText(this.value.slice(0, a) + wrap[0] + body + wrap[1] + this.value.slice(b), a + wrap[0].length + body.length);
    },
    onInput(e) {
      this.$emit('input', e.target.value);
      this.readTrigger(e.target.value, e.target.selectionStart);
    },
    /** Is the caret in a word that starts with @ or #? Then ask the host for rows. */
    readTrigger(text, caret) {
      const before = text.slice(0, caret);
      const found = /(^|\s)([@#])([^\s@#]*(?: [^\s@#]*)?)$/.exec(before);
      if (found && (found[2] === '#' || this.mentionable)) {
        this.trigger = found[2];
        this.triggerAt = before.length - found[3].length - 1;
        this.$emit('query', { trigger: found[2], text: found[3] });
      } else this.clearTrigger();
    },
    clearTrigger() {
      if (!this.trigger) return;
      this.trigger = '';
      this.triggerAt = -1;
      this.$emit('query', null);
    },
    closeSoon() {
      // After a click on a suggestion (mousedown is prevented, so this is a real blur)
      window.setTimeout(this.clearTrigger, 120);
    },
    pick(s) {
      const el = this.$refs.field;
      const end = el ? el.selectionStart : this.value.length;
      const text = `${this.value.slice(0, this.triggerAt)}${s.insert} ${this.value.slice(end)}`;
      const caret = this.triggerAt + s.insert.length + 1;
      this.clearTrigger();
      this.$emit('pick', s);
      this.setText(text, caret);
    },
    onKey(e) {
      if (this.trigger && this.suggestions.length) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          const n = this.suggestions.length;
          this.index = (this.index + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
          return;
        }
        if (e.key === 'Enter' || e.key === 'Tab') {
          e.preventDefault();
          this.pick(this.suggestions[this.index]);
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          this.clearTrigger();
          return;
        }
      }
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && this.enterSends) {
        e.preventDefault();
        this.send();
      } else if (e.key === 'Escape' && this.editing) {
        e.preventDefault();
        e.stopPropagation();
        this.$emit('cancel');
      }
    },
    onAttach(id) {
      this.open = '';
      if (id === 'upload') this.$refs.file.click();
      else if (id === 'camera') this.$refs.camera.click();
      else this.$emit('attach', id);
    },
    onPick(e) {
      const files = [...e.target.files];
      e.target.value = '';
      if (files.length) this.$emit('files', files);
    },
    onDrop(e) {
      this.dragging = false;
      const files = [...((e.dataTransfer && e.dataTransfer.files) || [])];
      if (files.length) this.$emit('files', files);
    },
    onPaste(e) {
      const files = [...((e.clipboardData && e.clipboardData.files) || [])];
      if (!files.length) return;
      e.preventDefault();
      this.$emit('files', files);
    },
  },
};
</script>
