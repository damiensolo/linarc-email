// Correspondence: module data → what the candidates render (ThreadStream entries, AiSummary groups). The candidates hold
// no module data (src/candidates/README.md), so names, labels and tones are resolved here, once, for every screen.
import { DELIVERY, AUDIT_EVENT, DRAWING_REVISION, RFI_STATUS } from '~/modules/app/status';
import { getPerson, getFile, getRecord, recordLabel } from './data';
import { fileUrl } from '~/modules/fileStore';

const initials = (name) =>
  (name || '')
    .replace(/,.*$/, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

export const personView = (id) => {
  const p = getPerson(id);
  return p ? { id: p.id, name: p.name, company: p.company, initials: initials(p.name), avatarUrl: p.avatarUrl || '', guest: p.guest } : { id, name: 'Unknown sender', company: '', initials: '?', avatarUrl: '', guest: true };
};

/**
 * What AttachmentThumbnail and FileViewer take for a file: its URL (a sample in public/files/, or the stored copy of a
 * file attached in the demo), the preview for the tile, and the meta line ("3.4 MB · by secure link").
 */
export function fileView(f) {
  const url = f.url || fileUrl(f.id);
  return {
    id: f.id,
    name: f.name,
    sizeMb: f.sizeMb,
    byLink: !!f.byLink,
    url,
    thumbnailUrl: f.thumbnailUrl || (f.previewable ? url : ''),
    posterUrl: f.posterUrl || '',
    takenAt: f.takenAt || null,
    meta: `${f.sizeMb} MB${f.byLink ? ' · by secure link' : ''}`,
  };
}

const DELIVERY_RANK = ['bounced', 'sending', 'delivered', 'link_viewed', 'downloaded'];

/** ThreadStream entries for a thread the role may see (apply `viewFor` first). */
export function threadEntries(thread) {
  const resolved = (thread.resolvedBounces || []);
  return thread.entries.map((e) => {
    if (e.type === 'note') return { id: e.id, type: 'note', sender: personView(e.senderId), sentAt: e.sentAt, body: e.body, bodyHtml: e.bodyHtml || '', links: e.links || [] };
    if (e.type === 'event') return { id: e.id, type: 'event', sentAt: e.sentAt, text: e.text, recordId: e.recordId };
    const recipients = (e.recipients || []).map((r) => ({ ...r, person: r.personId ? personView(r.personId) : null }));
    const weakest = recipients.map((r) => r.delivery).sort((a, b) => DELIVERY_RANK.indexOf(a) - DELIVERY_RANK.indexOf(b))[0];
    const to = recipients.filter((r) => r.kind === 'to').map((r) => (r.person ? r.person.name : r.email));
    return {
      id: e.id,
      type: 'message',
      direction: e.direction,
      sender: personView(e.senderId),
      sentAt: e.sentAt,
      body: e.body,
      // Written in the composer: the formatted body (shown when present) and attached links (spec §6.3)
      bodyHtml: e.bodyHtml || '',
      links: e.links || [],
      toText: e.direction === 'outbound' ? to.join(', ') : e.toAddress || '',
      // Static messages reference the file table by id; messages composed in the demo carry their files inline.
      attachments: (e.attachments || (e.attachmentIds || []).map(getFile).filter(Boolean)).map(fileView),
      delivery: weakest ? { key: weakest, label: DELIVERY[weakest].label, tone: DELIVERY[weakest].tone } : null,
      bounce: e.bounce ? { ...e.bounce, resolved: resolved.includes(e.id) } : null,
      resendOf: e.resendOf || null,
      reminder: !!e.reminder,
      promotion: e.promotion || null,
      recipients,
    };
  });
}

/**
 * Estimated cost impact as the screens show it (D-41: null for roles that may not see it, so '' hides the field):
 * "None" when the thread says there is none, otherwise the amount.
 */
export const costImpactText = (amount) => (amount == null ? '' : amount === 0 ? 'None' : `$${amount.toLocaleString('en-US')}`);

/** AiSummary props from a thread's summary (null when there is none). */
export const summaryView = (thread) => (thread.aiSummary ? { groups: thread.aiSummary.groups, evidence: thread.aiSummary.evidence } : null);

/** Linked items for the right panel: records with their revision or status label and tone. */
export function linkedItems(thread) {
  return thread.linkedRecordIds.map((id) => {
    const r = getRecord(id);
    if (!r) return { id, label: id, title: '', status: null, type: null };
    let status = null;
    if (r.type === 'drawing') status = DRAWING_REVISION[r.revisionStatus];
    if (r.type === 'rfi') status = RFI_STATUS[r.status];
    if (r.type === 'field-issue') status = { label: 'Field issue', tone: 'neutral' };
    if (r.type === 'daily-log') status = { label: 'Daily log', tone: 'neutral' };
    if (r.type === 'change-order' && r.createdInDemo) status = { label: 'PCO · Draft', tone: 'neutral' };
    return { id, type: r.type, label: recordLabel(id), title: r.title, status, supersededBy: r.supersededBy || null };
  });
}

const KIND_LABEL = { cc: 'Cc', bcc: 'Bcc' };
const lastAudit = (thread, since, test) => [...thread.audit].reverse().find((a) => a.at >= since && test(a));

/**
 * Delivery tab, *Last message* (D-83): who sent the last message we sent and when, one row per recipient with the
 * delivery state and the time it was reached, and how many reminders the thread has had. Null when we have sent
 * nothing (mail that only came in). The time is when the state happened: the send for Delivered, the recipient's
 * latest open or download for Link opened / Files downloaded, the bounce for Delivery failed.
 */
export function deliverySummary(thread) {
  const outbound = thread.entries.filter((e) => e.type === 'message' && e.direction === 'outbound');
  const last = outbound[outbound.length - 1];
  if (!last || !(last.recipients || []).length) return null;
  const stateAt = (r) => {
    const by = (event) => lastAudit(thread, last.sentAt, (a) => a.event === event && a.actorId === r.personId);
    if (r.delivery === 'sending') return null;
    if (r.delivery === 'bounced') return (lastAudit(thread, last.sentAt, (a) => a.event === 'SMTP_BOUNCED') || { at: last.sentAt }).at;
    if (r.delivery === 'link_viewed') return (by('MAGIC_LINK_ACCESSED') || { at: last.sentAt }).at;
    if (r.delivery === 'downloaded') return (by('ATTACHMENT_DOWNLOADED') || { at: last.sentAt }).at;
    return last.sentAt;
  };
  const reminders = outbound.filter((e) => e.reminder);
  return {
    sentBy: personView(last.senderId).name,
    sentAt: last.sentAt,
    recipients: last.recipients.map((r, i) => {
      const p = r.personId ? personView(r.personId) : null;
      const failed = r.delivery === 'bounced';
      return {
        id: `${last.id}-${i}`,
        name: p ? p.name : r.email,
        company: p ? p.company : '',
        kind: KIND_LABEL[r.kind] || '',
        label: DELIVERY[r.delivery].label,
        tone: DELIVERY[r.delivery].tone,
        at: stateAt(r),
        reason: failed && last.bounce ? `${last.bounce.email}: ${last.bounce.reason}` : '',
      };
    }),
    reminders: { count: reminders.length, lastAt: reminders.length ? reminders[reminders.length - 1].sentAt : null },
  };
}

/** Delivery tab, *History*: event label and tone, actor, time; IP, agent and file in `details` (a row's expand only, Q-09). */
export function deliveryRows(thread) {
  return [...thread.audit].reverse().map((a) => {
    const ev = AUDIT_EVENT[a.event] || { label: a.event, tone: 'neutral' };
    const actor = a.actorId ? personView(a.actorId) : { name: a.actorName || a.actorEmail || 'System', company: '' };
    const details = [];
    if (a.ip) details.push(`IP ${a.ip}${a.agent ? ` · ${a.agent}` : ''}`);
    const file = a.fileId ? getFile(a.fileId) : null;
    if (file) details.push(`${file.name} · SHA-256 ${file.sha256.slice(0, 8)}…${file.sha256.slice(-6)}`);
    return { id: a.id, at: a.at, label: ev.label, tone: ev.tone, actor: actor.name, detail: a.detail, details };
  });
}

/**
 * D-85 (2026-12-14): a closed or rejected record can't send email. A thread whose linked records are all closed takes
 * no reply: the reply box gives way to one line naming the record. A thread with an open record, or with none, replies
 * as before; a Resolved thread is not a closed record and keeps its reply box.
 */
export function closedRecordOf(thread) {
  if (!thread || !thread.linkedRecordIds || !thread.linkedRecordIds.length) return null;
  const records = thread.linkedRecordIds.map(getRecord).filter(Boolean);
  return records.length && records.every((r) => r.closed) ? records[0] : null;
}
export const closedReplyText = (record) => `${record.code} is ${record.status === 'rejected' ? 'rejected' : 'closed'}, so email can't be sent from it. Replies that arrive still show here.`;
