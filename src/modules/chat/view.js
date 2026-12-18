// Chat: module data → what the candidates render (ThreadList conversation rows, ChatStream rows, ChatMessage, RecordCard).
// The candidates hold no module data, so names, times, labels and tones are resolved here, once, for every surface
// (the Chat screen, the thread and details panel, the record's Chat panel, the header panel).
import { RFI_STATUS, SUBMITTAL, CHANGE_ORDER, DRAWING_REVISION, CHAT_PROMOTED, CHAT_DELIVERY, CHAT_CHANGE, CHAT_MEMBER, toneToChipStatus } from '~/modules/app/status';
import { TODAY, dayOf, relDate, getPerson, getRecord, RECORD_KINDS, RECORD_SCREEN } from '~/modules/correspondence/data';
import { personView, fileView } from '~/modules/correspondence/view';
import { otherProjectLabel } from '~/modules/app/scope';
import { getChatFile } from './data';

const YESTERDAY = dayOf(relDate(-1));
const firstName = (id) => ((getPerson(id) || {}).name || '').split(' ')[0];
const cleanName = (p) => p.name.replace(/,.*$/, '');

/** Today a time, yesterday "Yesterday", this week the day, older the date (spec §2). */
export function rowTime(iso, moment) {
  if (!iso) return '';
  const at = moment(iso);
  if (dayOf(iso) === dayOf(TODAY)) return at.format('HH:mm');
  if (dayOf(iso) === YESTERDAY) return 'Yesterday';
  return moment(TODAY).diff(at, 'days') < 6 ? at.format('ddd') : at.format('D MMM');
}

const dayLabel = (iso, moment) => (dayOf(iso) === dayOf(TODAY) ? 'Today' : dayOf(iso) === YESTERDAY ? 'Yesterday' : moment(iso).format('dddd, D MMMM'));

/** A sender as ChatMessage shows them; an outside person carries their company (Q-C3). */
export function senderView(id) {
  const p = personView(id);
  return { ...p, name: p.name.replace(/,.*$/, ''), tag: p.guest ? `${p.company} · ${CHAT_MEMBER.external.label}` : '' };
}

/** A record as RecordCard shows it: number, kind, title, ONE status from the vocabulary, who has it. */
export function recordView(id) {
  const r = getRecord(id);
  if (!r) return null;
  const vocab = { rfi: RFI_STATUS, submittal: SUBMITTAL, 'change-order': CHANGE_ORDER }[r.type];
  const status = r.type === 'drawing' ? DRAWING_REVISION[r.revisionStatus] : vocab ? vocab[r.status] : null;
  const kind = RECORD_KINDS.find((k) => k.id === r.type);
  return {
    id: r.id,
    type: r.type,
    code: r.code,
    title: r.title,
    kind: kind ? kind.one : '',
    statusLabel: status ? status.label : '',
    status: status ? toneToChipStatus(status.tone) : 'neutral',
    holder: r.ballInCourt ? `With ${r.ballInCourt}` : r.revision || '',
    closed: !!r.closed,
  };
}

const filesOf = (x) => [...(x.fileIds || []).map(getChatFile).filter(Boolean), ...(x.files || [])].map(fileView);

/** What stands for a conversation in a row or a header: people, a channel mark or a record mark. */
export function avatarOf(c) {
  if (c.kind === 'direct') return { type: 'people', people: c.otherIds.slice(0, 2).map(senderView) };
  if (c.kind === 'record') return { type: 'record', recordType: c.record ? c.record.type : '' };
  return { type: c.private ? 'private' : 'channel' };
}

/** The last thing said, as a row's second line: "Carlos: Framing is stopped…", "You: …", a file's name, a system line. */
function preview(c, personId) {
  if (c.draft) return c.draft;
  const x = c.last;
  if (!x) return 'No messages yet';
  if (x.system) return x.text;
  const who = x.senderId === personId ? 'You' : firstName(x.senderId);
  const files = filesOf(x);
  const what = x.deleted ? CHAT_CHANGE.deleted.label : x.text || (files.length ? files[0].name : '');
  return c.kind === 'direct' && c.memberIds.length === 2 && x.senderId !== personId ? what : `${who}: ${what}`;
}

/** A conversation as a ThreadList `conversation` row (also what the header panel lists). */
export function listItem(c, role, moment) {
  return {
    id: c.id,
    kind: c.kind,
    from: c.kind === 'record' && c.subtitle ? `${c.title} · ${c.subtitle}` : c.title,
    time: rowTime(c.lastAt, moment),
    subject: [otherProjectLabel(c.projectId), preview(c, role.personId)].filter(Boolean).join(' · '),
    snippet: '',
    hasAttachments: false,
    unread: c.unread > 0 && !c.muted,
    count: c.unread,
    mention: c.mentions > 0,
    muted: c.muted,
    draft: !!c.draft,
    avatar: avatarOf(c),
    recordIds: c.recordId ? [c.recordId] : [],
    recordType: c.record ? c.record.type : '',
    // What search reads besides the name: the people in it and every message
    haystack: [c.title, c.subtitle, ...c.memberIds.map((id) => (getPerson(id) || {}).name), ...c.messages.map((x) => x.text)].join(' ').toLowerCase(),
  };
}

function reactionsView(x, personId) {
  return Object.entries(x.reactions || {}).map(([emoji, ids]) => ({ emoji, count: ids.length, mine: ids.includes(personId), who: ids.map((id) => (id === personId ? 'You' : (getPerson(id) || {}).name)).join(', ') }));
}

/** One message as ChatMessage takes it, with what the host renders in its slots (`files`, `records`). */
export function messageView(x, c, role, moment) {
  const replies = c.messages.filter((r) => r.parentId === x.id && !r.system);
  const lastReply = replies[replies.length - 1];
  const promoted = x.promoted ? CHAT_PROMOTED[x.promoted.kind] : null;
  return {
    type: 'message',
    id: x.id,
    own: x.senderId === role.personId,
    senderId: x.senderId,
    sender: senderView(x.senderId),
    sentAt: x.sentAt,
    time: moment(x.sentAt).format('HH:mm'),
    timeTitle: moment(x.sentAt).format('dddd, D MMMM YYYY, HH:mm'),
    text: x.text,
    files: filesOf(x),
    records: (x.recordIds || []).map(recordView).filter(Boolean),
    reactions: reactionsView(x, role.personId),
    thread: replies.length ? { count: replies.length, lastTime: rowTime(lastReply.sentAt, moment), people: [...new Set(replies.map((r) => r.senderId))].slice(0, 3).map(senderView) } : null,
    note: promoted ? { text: `${promoted.label} ${x.promoted.recordId}`, action: RECORD_SCREEN[(getRecord(x.promoted.recordId) || {}).type] ? `Open ${x.promoted.recordId}` : '', recordId: x.promoted.recordId } : null,
    state: x.state || null,
    // One state line under the message, from the vocabulary (status.js): not sent, sending, edited
    stateLabel: x.state ? CHAT_DELIVERY[x.state].label : x.edited && !x.deleted ? CHAT_CHANGE.edited.label : '',
    deletedLabel: CHAT_CHANGE.deleted.label,
    edited: !!x.edited,
    deleted: !!x.deleted,
    pinned: !!x.pinned,
    parentId: x.parentId || null,
  };
}

/** Two messages group when one person wrote both within five minutes (spec §3). */
const GROUP_MS = 5 * 60 * 1000;

/**
 * ChatStream rows for a conversation (or, with `parentId`, for one thread's replies): day separators, system lines,
 * the New divider above the first unread message, and messages marked `grouped`. `summaryAbove` puts a `custom` row
 * (the Catch up summary) just above the New divider.
 */
export function streamItems(c, role, moment, { parentId = null, newFromId = null, summaryAbove = false } = {}) {
  const source = c.messages.filter((x) => (parentId ? x.parentId === parentId : !x.parentId));
  const rows = [];
  let day = '';
  let prev = null;
  // A thread opens with the message it hangs from, then how many replies follow
  const parent = parentId ? c.messages.find((x) => x.id === parentId) : null;
  if (parent) {
    rows.push({ ...messageView(parent, c, role, moment), thread: null, isParent: true });
    rows.push({ type: 'system', id: 'replies', text: source.length ? `${source.length} ${source.length === 1 ? 'reply' : 'replies'}` : 'No replies yet', time: '' });
  }
  source.forEach((x) => {
    if (!parentId && dayOf(x.sentAt) !== day) {
      day = dayOf(x.sentAt);
      rows.push({ type: 'day', id: `day-${day}`, label: dayLabel(x.sentAt, moment) });
      prev = null;
    }
    if (x.id === newFromId) {
      if (summaryAbove) rows.push({ type: 'custom', id: 'summary' });
      rows.push({ type: 'new', id: 'new' });
      prev = null;
    }
    if (x.system) {
      rows.push({ type: 'system', id: x.id, text: x.text, time: moment(x.sentAt).format('HH:mm') });
      prev = null;
      return;
    }
    const view = messageView(x, c, role, moment);
    view.grouped = !!prev && prev.senderId === x.senderId && new Date(x.sentAt) - new Date(prev.sentAt) < GROUP_MS && !prev.deleted;
    rows.push(view);
    prev = x;
  });
  return rows;
}

/** The names a message's text may mention: the people in the conversation. */
export const mentionNames = (c) => c.memberIds.map(getPerson).filter(Boolean).map(cleanName);

/** A header's second line: who is in it, or the record's title and status are shown by the host. */
export function membersLine(c) {
  const n = c.memberIds.length;
  return `${n} ${n === 1 ? 'member' : 'members'}`;
}

/** A member row for the details panel: name, role, company, and whether they are outside the company. */
export function memberView(id) {
  const p = getPerson(id);
  const v = senderView(id);
  return { ...v, role: p ? p.role : '', company: p ? p.company : '', external: !!(p && p.guest) };
}

/** Every file in a conversation, newest first, with who sent it and when. */
export function conversationFiles(c, moment) {
  return c.messages
    .filter((x) => !x.system && !x.deleted)
    .flatMap((x) => filesOf(x).map((f) => ({ ...f, by: senderView(x.senderId).name, at: `${rowTime(x.sentAt, moment)}` })))
    .reverse();
}

/** A person as the RecipientField takes them (the *To* of a new message, the people of a new channel). */
export const asRecipient = (p) => ({ id: p.id, email: p.email, name: p.name, company: p.company, role: p.role, avatarUrl: p.avatarUrl || '' });
