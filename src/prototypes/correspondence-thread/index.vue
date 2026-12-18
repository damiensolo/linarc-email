<template>
  <!-- Communication › Email thread (docs/correspondence/spec.md §6, §8, §9; screens.md §1). Detail-without-decision
       pattern (5-ui-patterns.md §1, D-25): Title Bar / Workflow Size=Comfortable with the back button, the subject,
       the thread id chip, the Status: chip (Confidential chip when restricted) and, for roles that may see cost,
       Cost impact: as a muted word (D-66, 2026-11-06; the same value as the Email screen's column); the thread on the left as the
       AiSummary + ThreadStream candidates + the composer; Linked items and Delivery in the right panel (inline at the
       end below 1024px). Promote to record opens the SlideOverPanel beside the thread with the source message
       highlighted (D-37); a bounce's guided fix is a compact ModalV2 (§3). Role (D-41) from the sandbox role switcher:
       the data layer removes notes, cost and the audit for a guest before anything renders.
       Triage (D-72, 2026-11-14): the title bar's actions are the Owner select (a team member), *Send reminder* while
       the thread waits on someone outside, *Mark resolved* / *Reopen*, and *Follow up*; the thread's meta shows the
       follow-up date and whether a reminder goes out at the due date. -->
  <AppShell screen="thread" header-size="comfortable" title="Email thread" :right-panel="isWide" :scrollable-content="true">
    <template #header>
      <span class="flex min-w-0 items-center gap-space-8">
        <!-- One back button (D-102): to the record this thread was opened from, else up to Email -->
        <Tooltip :label="backLabel" placement="bottom">
          <HeaderToolIcon type="back" :aria-label="backLabel" @click="back" />
        </Tooltip>
        <span v-if="load.hasData && thread" class="truncate font-label text-fontsize-16 font-bold leading-lineheight-24 text-text-default">{{ thread.subject }}</span>
        <Skeleton v-else size="md" class="w-space-124 shrink-0" :class="{ invisible: !load.indicator }" />
        <Chip v-if="thread" :label="thread.id" size="small" fill-style="solid" type="default" :removable="false" class="shrink-0" />
        <!-- D-78: the project's correspondence number and letter type (threads the GC started), a muted word -->
        <span v-if="letterText" class="hidden shrink-0 whitespace-nowrap font-label text-fontsize-14 leading-lineheight-20 text-text-subtle lg:inline">{{ letterText }}</span>
        <span v-if="thread" class="hidden shrink-0 items-center gap-space-8 whitespace-nowrap font-label text-fontsize-14 leading-lineheight-20 text-text-subtle md:inline-flex">
          Status:
          <StatusChip :label="triage.label" :status="chip(triage.tone)" fill-style="outline" type="default" :removable="false" />
          <StatusChip v-if="thread.visibility === 'restricted'" :label="VISIBILITY.restricted.label" :status="chip(VISIBILITY.restricted.tone)" fill-style="outline" type="default" :removable="false" />
          <!-- Internal only (D-41): the data layer blanks the amount for every other role, so the field simply isn't there. -->
          <template v-if="costText">
            <span aria-hidden="true">·</span>
            <span>Cost impact: <span class="text-text-default">{{ costText }}</span></span>
          </template>
          <!-- The follow-up and the due-date reminder are the team's own notes to self: shown from 1280px, where the title bar has room -->
          <template v-if="followUpText">
            <span class="hidden xl:inline" aria-hidden="true">·</span>
            <span class="hidden xl:inline">Follow up: <span class="text-text-default">{{ followUpText }}</span></span>
          </template>
          <template v-if="thread.remindAtDue && thread.triage === 'waiting'">
            <span class="hidden xl:inline" aria-hidden="true">·</span>
            <span class="hidden xl:inline">Reminder at the due date</span>
          </template>
        </span>
      </span>
    </template>
    <template v-if="thread && role.internal && !thread.deletedAt" #header-actions>
      <!-- Triage actions (D-72): who has it, chase, close by hand, flag for later. Label-only (D-17); the select hugs a name (D-26). -->
      <div class="flex flex-wrap items-center gap-space-8">
        <SelectV2 :value="ownerId" class="owner-select" size="small" :options="teamOptions" :allow-search="false" placeholder="Unassigned" aria-label="Owner" :disabled="write.status === 'loading'" @input="assign" />
        <Button v-if="canRemindNow" label="Send reminder" color-scheme="secondary" variant="outline" size="medium" :is-disabled="write.status === 'loading'" @onClick="reminding = true" />
        <Button label="Follow up" color-scheme="secondary" variant="outline" size="medium" :is-disabled="write.status === 'loading'" @onClick="followingUp = true" />
        <Button v-if="thread.triage !== 'resolved'" label="Mark resolved" color-scheme="secondary" variant="outline" size="medium" :is-disabled="write.status === 'loading'" @onClick="resolve" />
        <Button v-else label="Reopen" color-scheme="secondary" variant="outline" size="medium" :is-disabled="write.status === 'loading'" @onClick="reopen" />
      </div>
    </template>

    <template #content>
      <LoadRegion :load="load" class="mx-auto w-full max-w-4xl pt-space-16" @retry="fetch">
        <template #default>
          <!-- Whitespace separates the sections (§2): one column with a 32px rhythm; no rules or boxes between them. -->
          <div class="flex flex-col gap-space-32">
          <!-- Acknowledgement of a write: plain text with the link (§3: success = plain text). -->
          <p v-if="notice" class="m-0 flex flex-wrap items-center gap-x-space-8 font-label text-fontsize-14 leading-lineheight-20 text-text-default" role="status">
            <span>{{ notice.text }}</span>
            <Button v-if="notice.recordId" :label="`Open ${notice.recordId}`" variant="text" color-scheme="primary" size="small" @onClick="openRecord(notice.recordId)" />
          </p>

          <!-- Deleted (D-67): the thread reads as it was, with the way back; replies wait for the restore -->
          <InlineNotice v-if="thread && thread.deletedAt" tone="info" message="This email is in Deleted. Restore it to reply or to see it in the Email list.">
            <template #actions><Button label="Restore" color-scheme="primary" variant="text" size="small" @onClick="restore" /></template>
          </InlineNotice>

          <AiSummary v-if="summary" :groups="summary.groups" :evidence="summary.evidence" :status="summaryStatus" @retry="summaryStatus = 'ready'" @trace="trace" @feedback="feedback" />

          <ThreadStream ref="stream" :entries="entries" :highlight-id="highlightId" @open-attachment="openFiles" @download-attachment="downloadFile" @navigate="openRecord">
            <template #message-actions="{ entry }">
              <Button
                v-if="role.internal && entry.direction === 'inbound' && thread.promotion === 'unpromoted'"
                label="Promote to record"
                color-scheme="primary"
                variant="text"
                size="small"
                @onClick="startPromote(entry)"
              />
            </template>
            <template #bounce-actions="{ entry }">
              <Button v-if="role.internal" :label="resendOnly ? 'Resend' : 'Update contact and resend'" color-scheme="primary" variant="text" size="small" @onClick="startFix(entry)" />
            </template>
          </ThreadStream>

          <!-- The reply footer sticks to the bottom of the page while the thread scrolls (D-67) -->
          <p v-if="closedRecord" class="m-0 font-label text-fontsize-14 leading-lineheight-20 text-text-subtle">{{ closedReply }}</p>
          <Composer v-else-if="!(thread && thread.deletedAt)" ref="composer" :draft-key="id" :allow-note="role.internal" :busy="write.status === 'loading'" footer-class="-bottom-space-20 pb-space-20" @send="send" @open-attachment="openFiles" />

          <!-- Below 1024px the right panel's content moves inline at the end (§1). -->
          <section v-if="!isWide" class="flex flex-col gap-space-12">
            <TabNavigation v-model="tab" :tabs="tabs" aria-label="Thread details" />
            <LinkedItems v-if="tab === 'linked'" :items="linked" :linkable="role.internal && !thread.deletedAt" @open="openRecord" @link="linking = true" />
            <DeliveryList v-else :rows="delivery" :summary="deliveryLast" />
          </section>
          </div>
        </template>
        <template #skeleton>
          <Skeleton size="sm" class="w-full" />
          <ThreadStream loading />
        </template>
      </LoadRegion>

      <PromotePanel
        :open="!!promoting"
        :thread-id="id"
        :message="promoting"
        :subject="thread ? thread.subject : ''"
        :assignee-options="assigneeOptions"
        :can-see-cost="role.canSeeCost"
        :busy="write.status === 'loading'"
        @close="promoting = null"
        @create="createRecord"
      />
      <!-- D-77: the other records this email is about -->
      <LinkRecordModal :open="linking" :thread="thread" :busy="write.status === 'loading'" @close="linking = false" @confirm="linkRecords" />
      <FixContactModal :open="!!fixing" :recipient-name="fixingName" :bounce="fixing && fixing.bounce" :update-contact="!resendOnly" :busy="write.status === 'loading'" @close="fixing = null" @confirm="resend" />
      <ReminderModal :open="reminding" :thread="thread" :busy="write.status === 'loading'" @close="reminding = false" @confirm="remind" />
      <FollowUpModal :open="followingUp" :thread="thread" :busy="write.status === 'loading'" @close="followingUp = false" @confirm="followUpOn" />
      <FileViewer :open="viewer.open" :files="viewer.files" :index.sync="viewer.index" @close="closeFiles" @download="downloadFile" />
    </template>

    <template #right-panel>
      <div class="flex flex-col gap-space-12 p-space-20">
        <TabNavigation v-model="tab" :tabs="tabs" aria-label="Thread details" />
        <LoadRegion secondary :load="load">
          <template #default>
            <LinkedItems v-if="tab === 'linked'" :items="linked" :linkable="role.internal && !thread.deletedAt" @open="openRecord" @link="linking = true" />
            <DeliveryList v-else :rows="delivery" :summary="deliveryLast" />
          </template>
          <template #skeleton><Skeleton v-for="n in 3" :key="n" size="sm" class="my-space-8 w-full" /></template>
        </LoadRegion>
      </div>
    </template>
  </AppShell>
</template>

<script>
import Button from '@/components/Button/Button.vue';
import Chip from '@/components/Chip/Chip.vue';
import StatusChip from '@/components/StatusChip/StatusChip.vue';
import Tooltip from '@/componentsV2/Tooltip/index.vue';
import HeaderToolIcon from '@/componentsV2/HeaderToolIcon/HeaderToolIcon.vue';
import SelectV2 from '@/componentsV2/SelectV2/SelectV2.vue';
import TabNavigation from '@/componentsV2/TabNavigation/TabNavigation.vue';
import LoadRegion from '~/candidates/LoadRegion/LoadRegion.vue';
import Skeleton from '~/candidates/Skeleton/Skeleton.vue';
import AiSummary from '~/candidates/AiSummary/AiSummary.vue';
import ThreadStream from '~/candidates/ThreadStream/ThreadStream.vue';
import FileViewer from '~/candidates/FileViewer/FileViewer.vue';
import InlineNotice from '~/candidates/InlineNotice/InlineNotice.vue';
import { createLoad } from '~/candidates/LoadRegion/createLoad';
import { mockRequest } from '~/modules/mock/request';
import AppShell from '~/modules/app/AppShell.vue';
import { currentRoute, originBack, go, isBuilt } from '~/modules/app/router';
import { TRIAGE, VISIBILITY, CORRESPONDENCE_TYPE, toneToChipStatus } from '~/modules/app/status';
import {
  ROLES, THREADS, currentRole, setRole, getThread, getThreads, getDeletedThreads, inboundSandbox, viewFor, getPerson, getGuests, getPeople, getRecord,
  sendMessage, postNote, promoteToRecord, linkThreadToRecords, updateContactAndResend, markRead, isUnreadFor, restoreThreads,
  ownerOf, followUpFor, canRemind, assignOwner, resolveThread, reopenThread, setFollowUp, sendReminder, RECORD_SCREEN,
} from '~/modules/correspondence/data';
import { eventsSandbox } from '~/modules/notifications/data';
import { threadEntries, summaryView, linkedItems, deliveryRows, deliverySummary, costImpactText, closedRecordOf, closedReplyText } from '~/modules/correspondence/view';
import Composer from '~/modules/correspondence/components/Composer.vue';
import { fileViewing } from '~/modules/correspondence/fileViewing';
import PromotePanel from '~/modules/correspondence/components/PromotePanel.vue';
import LinkRecordModal from '~/modules/correspondence/components/LinkRecordModal.vue';
import FixContactModal from '~/modules/correspondence/components/FixContactModal.vue';
import ReminderModal from '~/modules/correspondence/components/ReminderModal.vue';
import FollowUpModal from '~/modules/correspondence/components/FollowUpModal.vue';

/** Linked items: hairline rows with the record's label, title and one status signal (D-17), and *Link a record* (D-77). Local to this screen. */
const LinkedItems = {
  name: 'LinkedItems',
  components: { Button, StatusChip },
  props: { items: { type: Array, required: true }, linkable: { type: Boolean, default: false } },
  methods: { chip: (t) => toneToChipStatus(t) },
  render(h) {
    const link = this.linkable ? h(Button, { class: 'mt-space-8 self-start', props: { label: 'Link a record', variant: 'text', colorScheme: 'primary', size: 'small' }, on: { onClick: () => this.$emit('link') } }) : null;
    if (!this.items.length) return h('div', { class: 'flex flex-col' }, [h('p', { class: 'm-0 font-label text-fontsize-14 leading-lineheight-20 text-text-subtle' }, 'No linked items'), link]);
    return h('div', { class: 'flex flex-col' }, [h(
      'ul',
      { class: 'm-0 flex list-none flex-col p-0' },
      this.items.map((it) =>
        h('li', { class: 'flex flex-col gap-space-2 border-b border-border-subtle py-space-8 font-label text-fontsize-14 leading-lineheight-20' }, [
          h('span', { class: 'flex flex-wrap items-center gap-space-8' }, [
            h(Button, { props: { label: it.label, variant: 'text', colorScheme: 'primary', size: 'small' }, on: { onClick: () => this.$emit('open', it.id) } }),
            it.status && it.status.tone !== 'neutral'
              ? h(StatusChip, { props: { label: it.supersededBy ? `Superseded by ${it.supersededBy}` : it.status.label, status: this.chip(it.status.tone), fillStyle: 'outline', type: 'default', removable: false } })
              : it.status
                ? h('span', { class: 'text-fontsize-12 leading-lineheight-16 text-text-subtle' }, it.status.label)
                : null,
          ]),
          h('span', { class: 'text-fontsize-12 leading-lineheight-16 text-text-subtle' }, it.title),
        ]),
      ),
    ), link]);
  },
};

/**
 * Delivery (D-83): *Last message* answers "did it reach everyone?" (who sent it and when, one row per recipient with
 * the delivery state and its time, the reminder count), then *History* is the record (Q-09: event, actor, time; IP,
 * agent and file hash only in a row's expand). One signal per status (D-17): a chip only for Delivery failed.
 * Local to this screen.
 */
const DeliveryList = {
  name: 'DeliveryList',
  components: { StatusChip },
  props: { rows: { type: Array, required: true }, summary: { type: Object, default: null } },
  methods: {
    chip: (t) => toneToChipStatus(t),
    time(at) { return this.$moment(at).format('D MMM, HH:mm'); },
  },
  render(h) {
    if (!this.rows.length && !this.summary) return h('p', { class: 'm-0 font-label text-fontsize-14 leading-lineheight-20 text-text-subtle' }, 'No delivery events yet');
    const heading = (text) => h('h3', { class: 'm-0 font-label text-fontsize-14 font-bold leading-lineheight-20 text-text-default' }, text);
    const small = 'text-fontsize-12 leading-lineheight-16 text-text-subtle';
    const row = 'flex flex-col gap-space-2 border-b border-border-subtle py-space-8 font-label text-fontsize-14 leading-lineheight-20';
    const s = this.summary;
    const last = s
      ? h('section', { class: 'flex flex-col', attrs: { 'aria-label': 'Last message' } }, [
          heading('Last message'),
          h('p', { class: `m-0 font-label ${small}` }, `Sent by ${s.sentBy} · ${this.time(s.sentAt)}`),
          h('ul', { class: 'm-0 flex list-none flex-col p-0' }, s.recipients.map((r) =>
            h('li', { key: r.id, class: row }, [
              h('span', { class: 'flex flex-wrap items-baseline gap-x-space-8' }, [
                h('span', { class: 'text-text-default' }, r.name),
                r.company || r.kind ? h('span', { class: small }, [r.company, r.kind].filter(Boolean).join(' · ')) : null,
              ]),
              h('span', { class: 'flex flex-wrap items-center gap-space-8' }, [
                r.tone === 'error'
                  ? h(StatusChip, { props: { label: r.label, status: this.chip(r.tone), fillStyle: 'outline', type: 'default', removable: false } })
                  : h('span', { class: 'text-text-default' }, r.label),
                r.at ? h('span', { class: small }, this.time(r.at)) : null,
              ]),
              r.reason ? h('span', { class: `break-words ${small}` }, r.reason) : null,
            ]),
          )),
          s.reminders.count
            ? h('p', { class: `m-0 pt-space-8 font-label ${small}` }, `Reminders sent: ${s.reminders.count} · last ${this.time(s.reminders.lastAt)}`)
            : null,
        ])
      : null;
    if (!this.rows.length) return last;
    const history = h(
      'ol',
      { class: 'm-0 flex list-none flex-col p-0' },
      this.rows.map((r) =>
        h('li', { class: 'flex flex-col gap-space-2 border-b border-border-subtle py-space-8 font-label text-fontsize-14 leading-lineheight-20' }, [
          h('span', { class: 'flex flex-wrap items-center gap-space-8' }, [
            r.tone === 'error'
              ? h(StatusChip, { props: { label: r.label, status: this.chip(r.tone), fillStyle: 'outline', type: 'default', removable: false } })
              : h('span', { class: 'text-text-default' }, r.label),
            h('span', { class: 'text-fontsize-12 leading-lineheight-16 text-text-subtle' }, `${r.actor} · ${this.$moment(r.at).format('D MMM, HH:mm')}`),
          ]),
          h('span', { class: 'text-fontsize-12 leading-lineheight-16 text-text-subtle' }, r.detail),
          r.details.length
            ? h('details', { class: 'text-fontsize-12 leading-lineheight-16 text-text-subtle' }, [
                h('summary', { class: 'cursor-pointer' }, 'Details'),
                ...r.details.map((d) => h('div', { class: 'pt-space-2' }, d)),
              ])
            : null,
        ]),
      ),
    );
    return h('div', { class: 'flex flex-col gap-space-20' }, [last, h('section', { class: 'flex flex-col', attrs: { 'aria-label': 'History' } }, [heading('History'), history])]);
  },
};


export default {
  name: 'CorrespondenceThread',
  prototype: {
    title: 'Communication › Email thread',
    figma: 'https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4093-741',
    records: () => getThreads().map((t) => ({ value: t.id, label: `${t.id} · ${t.subject}` })),
    roles: () => ({ options: ROLES.map((r) => ({ value: r.id, label: r.label })), value: currentRole().id, set: setRole }),
    inbound: inboundSandbox,
    events: eventsSandbox,
  },
  components: { AppShell, Tooltip, Button, Chip, StatusChip, HeaderToolIcon, SelectV2, TabNavigation, LoadRegion, Skeleton, AiSummary, ThreadStream, FileViewer, InlineNotice, Composer, PromotePanel, FixContactModal, ReminderModal, FollowUpModal, LinkRecordModal, LinkedItems, DeliveryList },
  // D-88: the Phase 1 variant's composer picks from Linarc Drive only (MessageTools injects it)
  provide() {
    return { emailPhase1: this.resendOnly };
  },
  mixins: [fileViewing],
  data() {
    const asked = currentRoute().id;
    return {
      role: currentRole(),
      origin: originBack((id) => (getRecord(id) || {}).code || id),
      id: asked && getThread(asked) ? asked : THREADS[0].id,
      thread: null,
      isWide: window.innerWidth >= 1024,
      tab: 'linked',
      load: createLoad({ label: 'thread' }),
      write: createLoad({ label: 'message', action: { busy: 'Sending', done: 'Sent', error: "Couldn't send." } }),
      summaryStatus: 'ready',
      promoting: null,
      fixing: null,
      // D-84: Phase 1 resends to a corrected address without editing the contact (the correspondence-thread-phase1 slug)
      resendOnly: false,
      linking: false,
      reminding: false,
      followingUp: false,
      highlightId: '',
      notice: null,
      VISIBILITY,
    };
  },
  computed: {
    backLabel() {
      return this.origin ? this.origin.label : 'Back to Email';
    },
    /** D-85: every linked record closed → no reply box, one line instead. */
    closedRecord() { return closedRecordOf(this.thread); },
    closedReply() { return this.closedRecord ? closedReplyText(this.closedRecord) : ''; },
    triage() {
      return TRIAGE[this.thread.triage];
    },
    entries() {
      return this.thread ? threadEntries(this.thread) : [];
    },
    summary() {
      return this.thread ? summaryView(this.thread) : null;
    },
    costText() {
      return this.thread ? costImpactText(this.thread.estimatedCostImpact) : '';
    },
    /** "C-0040 · General" (D-78), empty for a thread the GC did not start */
    letterText() {
      return this.thread && this.thread.letterNo ? `${this.thread.letterNo} · ${(CORRESPONDENCE_TYPE[this.thread.letterType] || CORRESPONDENCE_TYPE.general).label}` : '';
    },
    // --- triage (D-72)
    teamOptions() {
      return getPeople().filter((p) => !p.guest).map((p) => ({ value: p.id, label: p.name }));
    },
    ownerId() {
      return ownerOf(this.thread);
    },
    followUpText() {
      return this.thread && followUpFor(this.thread) !== 'none' ? this.$moment(this.thread.followUpAt).format('D MMM') : '';
    },
    canRemindNow() {
      return canRemind(this.thread);
    },
    linked() {
      return this.thread ? linkedItems(this.thread) : [];
    },
    delivery() {
      return this.thread ? deliveryRows(this.thread) : [];
    },
    deliveryLast() {
      return this.thread ? deliverySummary(this.thread) : null;
    },
    tabs() {
      // No count badges: the disabled number badge loses its digit in dark mode (F-008), and the counts add nothing here.
      return [{ id: 'linked', label: 'Linked items' }, ...(this.role.internal ? [{ id: 'delivery', label: 'Delivery' }] : [])];
    },
    assigneeOptions() {
      return getGuests().map((p) => ({ value: p.id, label: `${p.name} · ${p.company}` }));
    },
    fixingName() {
      if (!this.fixing) return '';
      const r = this.fixing.recipients && this.fixing.recipients[0];
      return r && r.person ? r.person.name : (r && r.email) || '';
    },
  },
  created() {
    this.fetch();
    window.addEventListener('resize', this.onResize);
  },
  beforeDestroy() {
    this.load.destroy();
    this.write.destroy();
    window.removeEventListener('resize', this.onResize);
  },
  methods: {
    chip: (tone) => toneToChipStatus(tone),
    onResize() {
      this.isWide = window.innerWidth >= 1024;
    },
    fetch() {
      this.load.run(
        (signal) => mockRequest(() => viewFor(getThread(this.id) || getDeletedThreads().find((t) => t.id === this.id) || null, this.role), { signal }),
        (thread) => {
          this.thread = thread;
          // Opening reads it for the viewer (D-67): the Email list's row loses its bold
          if (thread && isUnreadFor(thread, this.role.personId)) markRead(this.id, this.role.personId);
        },
      );
    },
    /** Back from Deleted (D-67): the thread returns to the inbox as it was. */
    restore() {
      restoreThreads([this.id]);
      this.notice = { text: 'Restored. The email is back in the list.' };
      this.fetch();
    },
    /** A write goes through the session, then the thread re-reads (content kept, "Updating…" if slow; D-24). */
    writeThen(fn, after) {
      this.write.run(
        (signal) => mockRequest(() => fn(), { signal }),
        (result) => {
          if (after) after(result);
          this.fetch();
        },
      );
    },
    send({ mode, body, bodyHtml, attachments, links }) {
      const senderId = this.role.personId;
      this.writeThen(
        () => (mode === 'note' ? postNote(this.id, { senderId, body, bodyHtml, links }) : sendMessage(this.id, { senderId, body, bodyHtml, attachments, links })),
        () => {
          if (this.$refs.composer) this.$refs.composer.reset();
          this.notice = { text: mode === 'note' ? 'Note posted for your team.' : 'Sent. Replies land in this thread.' };
        },
      );
    },
    // --- triage (D-72)
    assign(ownerId) {
      if (!ownerId || ownerId === this.ownerId) return;
      const name = (this.teamOptions.find((o) => o.value === ownerId) || {}).label;
      this.writeThen(() => assignOwner(this.id, ownerId, { actorId: this.role.personId }), () => { this.notice = { text: `Assigned to ${name}.` }; });
    },
    resolve() {
      this.writeThen(() => resolveThread(this.id, { actorId: this.role.personId }), () => { this.notice = { text: 'Marked resolved. Nothing is owed on this thread.' }; });
    },
    reopen() {
      this.writeThen(() => reopenThread(this.id, { actorId: this.role.personId }), () => { this.notice = { text: 'Reopened.' }; });
    },
    remind(body) {
      this.writeThen(() => sendReminder(this.id, { senderId: this.role.personId, body }), () => { this.reminding = false; this.notice = { text: 'Reminder sent. It is on the Delivery tab with the count.' }; });
    },
    followUpOn(date) {
      this.writeThen(() => setFollowUp(this.id, date, { actorId: this.role.personId }), () => { this.followingUp = false; this.notice = { text: date ? `Follow up on ${this.$moment(date).format('D MMM')}.` : 'Follow-up cleared.' }; });
    },
    startPromote(entry) {
      this.highlightId = entry.id;
      this.promoting = entry;
    },
    /** Promote to an RFI, a field issue or a PCO (D-77). */
    createRecord(fields) {
      const messageId = this.promoting.id;
      this.writeThen(
        () => promoteToRecord(this.id, messageId, { actorId: this.role.personId, ...fields }),
        (recordId) => {
          this.promoting = null;
          this.highlightId = '';
          this.notice = { text: `${recordId} created.`, recordId };
        },
      );
    },
    /** Link a record (D-77): the other records this email is about. */
    linkRecords(ids) {
      this.writeThen(
        () => linkThreadToRecords(this.id, ids, { actorId: this.role.personId }),
        () => {
          this.linking = false;
          this.notice = { text: `Linked to ${ids.map(getRecord).filter(Boolean).map((r) => r.code).join(', ')}.` };
        },
      );
    },
    startFix(entry) {
      this.fixing = entry;
    },
    resend(email) {
      const messageId = this.fixing.id;
      this.writeThen(
        () => updateContactAndResend(this.id, messageId, { actorId: this.role.personId, email, updateContact: !this.resendOnly }),
        (resent) => {
          this.fixing = null;
          // D-82: the first send never arrived, so the reply date restarts; say the new one
          const due = resent && resent.responseDueAt ? ` Response due is now ${this.$moment(resent.responseDueAt).format('D MMM')}.` : '';
          this.notice = { text: `${this.resendOnly ? 'Message resent' : 'Contact updated and message resent'} to ${email}.${due}` };
        },
      );
    },
    /** AiSummary "Source": scroll to and highlight the first source entry (D-44 provenance). */
    trace(ids) {
      const id = ids[0];
      this.highlightId = id;
      const el = document.getElementById(`entry-${id}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    feedback() {
      this.notice = { text: 'Thanks. The summary was flagged for review.' };
    },
    openRecord(recordId) {
      const r = getRecord(recordId);
      const screen = r && RECORD_SCREEN[r.type];
      if (screen && isBuilt(screen)) go(screen, recordId);
      else this.notice = { text: `${recordId} opens in its own tool; that screen is not in this prototype.` }; // every kind has one since D-74
    },
    back() {
      if (this.origin) this.origin.go();
      else go('email');
    },
  },
};
</script>

<style scoped>
/* The owner select hugs a name (D-70); no width token fits a select sized to a string (needs-token). */
.owner-select {
  width: 160px;
}
</style>
