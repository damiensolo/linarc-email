// Chat data (docs/chat/spec.md): three kinds of conversation, messages with threads, files, reactions, mentions and
// record links. The seed is static (seed.js); what a person does lives in the demo session (D-29) and is laid over it
// here, so every screen and the header badge read one thing. People and records are the Email module's.
import Vue from 'vue';
import { session, persistSession, patchRecord, addCreatedRecord } from '~/modules/session';
import { TODAY, getPerson, getPeople, getRecord, nextRecordCode, QA_KINDS } from '~/modules/correspondence/data';
import { CONVERSATIONS, CHAT_FILES, SEEDED_DRAFTS } from './seed';

export { CHAT_FILES };

/** Sections of the list, in display order. Direct messages count every unread message; the others count only mentions. */
export const CHAT_KINDS = [
  { id: 'direct', label: 'Direct messages' },
  { id: 'channel', label: 'Channels' },
  { id: 'record', label: 'Records' },
];

/** A direct message holds at most this many people; a larger group is a channel (spec §1). */
export const DIRECT_LIMIT = 8;

const key = (id, personId) => `${id}|${personId}`;
const uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const pad = (n) => String(n).padStart(2, '0');

/** The demo clock stands still at TODAY; each thing done in the demo is one second later, so order and unread hold. */
function stamp() {
  const n = Object.values(session.chatMessages).reduce((sum, list) => sum + list.length, 0) + session.chatConvs.length + 1;
  const d = new Date(TODAY);
  d.setSeconds(d.getSeconds() + n);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const patch = (map, id, fields) => {
  Vue.set(session[map], id, { ...(session[map][id] || {}), ...fields });
  persistSession();
};

const allBases = () => [...CONVERSATIONS, ...session.chatConvs];
const baseOf = (id) => {
  const base = allBases().find((c) => c.id === id);
  return base ? { ...base, ...(session.chatConvPatches[id] || {}) } : null;
};

const firstName = (id) => ((getPerson(id) || {}).name || '').split(' ')[0];
const namesOf = (ids) => ids.map((id) => (getPerson(id) || {}).name).filter(Boolean);
const listed = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/** A file as a message carries it: a seeded sample, or one attached in the demo (kept inline). */
export const getChatFile = (id) => CHAT_FILES[id] || null;

/** Every message of a conversation with the session's changes applied, oldest first. */
function messagesOf(base) {
  return [...base.messages, ...(session.chatMessages[base.id] || [])].map((x) => {
    const p = session.chatPatches[x.id];
    return p ? { ...x, ...p } : x;
  });
}

/** One conversation as a person sees it. Null when they are not in it. */
function view(base, personId) {
  if (!base.memberIds.includes(personId)) return null;
  const messages = messagesOf(base);
  const real = messages.filter((x) => !x.system);
  const readAt = session.chatRead[key(base.id, personId)] || (base.readAt || {})[personId] || '';
  const unread = real.filter((x) => x.senderId !== personId && x.sentAt > readAt && !x.deleted);
  const last = messages[messages.length - 1] || null;
  const others = base.memberIds.filter((id) => id !== personId);
  const record = base.recordId ? getRecord(base.recordId) : null;
  // Threads this person started or replied in: a reply there is addressed to them (spec §8)
  const mine = new Set(real.filter((x) => x.senderId === personId).map((x) => x.parentId || x.id));
  const toMe = (x) => x.mentions.includes(personId) || (x.parentId && mine.has(x.parentId));
  const muted = (base.mutedBy || []).includes(personId);
  const mentions = unread.filter(toMe).length;
  const draft = session.chatDrafts[key(base.id, personId)];
  return {
    ...base,
    title: base.kind === 'direct' ? listed(others.length > 1 ? others.map(firstName) : namesOf(others)) : base.kind === 'record' ? (record ? record.code : base.recordId) : base.title,
    subtitle: base.kind === 'record' && record ? record.title : '',
    record,
    otherIds: others,
    external: base.memberIds.some((id) => (getPerson(id) || {}).guest),
    messages,
    last,
    lastAt: last ? last.sentAt : base.createdAt || '',
    readAt,
    firstUnreadId: unread.length ? unread[0].id : null,
    unread: unread.length,
    mentions,
    muted,
    draft: draft === undefined ? SEEDED_DRAFTS[key(base.id, personId)] || '' : draft,
    // What the header badge counts: messages to this person, never a busy channel; a muted one only when they are named.
    forMe: base.kind === 'direct' && !muted ? unread.length : mentions,
    // A closed record takes no new messages (as its email, D-85)
    readOnly: !!(record && record.closed),
  };
}

/** The person's conversations, latest first. */
export const conversationsFor = (role) =>
  allBases()
    .map((c) => view({ ...c, ...(session.chatConvPatches[c.id] || {}) }, role.personId))
    .filter(Boolean)
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt));

export const getConversation = (id, role) => {
  const base = baseOf(id);
  return base ? view(base, role.personId) : null;
};

/** The Chat icon's badge: direct messages, mentions and replies in the person's threads, in every project. */
export const chatBadgeFor = (role) => conversationsFor(role).reduce((n, c) => n + c.forMe, 0);

/** A record's conversation id. It exists once someone has written in it (Q-C8). */
export const recordConversationId = (recordId) => `chat-${String(recordId).toLowerCase().replace(/-rev\d+$/, '')}`;

/**
 * The conversation of a record for this person: the existing one, or an empty one ready for its first message
 * (`pending`: nothing is stored until they send). Null when they may not see it.
 */
export function recordConversation(recordId, role) {
  const existing = allBases().find((c) => c.kind === 'record' && c.recordId === recordId);
  if (existing) return getConversation(existing.id, role);
  const record = getRecord(recordId);
  if (!record || !role.internal) return null;
  const memberIds = [...new Set([role.personId, record.createdById, record.assignedToId, ...(record.watcherIds || [])].filter((id) => id && getPerson(id) && !getPerson(id).guest))];
  return { ...view({ id: recordConversationId(recordId), kind: 'record', recordId, memberIds, messages: [], readAt: {} }, role.personId), pending: true };
}

// ---- Reading

export function markChatRead(id, role) {
  const c = getConversation(id, role);
  if (!c || !c.unread) return;
  Vue.set(session.chatRead, key(id, role.personId), c.lastAt > TODAY ? c.lastAt : TODAY);
  persistSession();
}

/** Mark as unread from a message: everything from it on is new again. */
export function markChatUnread(id, role, messageId) {
  const c = getConversation(id, role);
  const i = c ? c.messages.findIndex((x) => x.id === messageId) : -1;
  if (i < 0) return;
  const before = c.messages[i - 1];
  Vue.set(session.chatRead, key(id, role.personId), before ? before.sentAt : '0');
  persistSession();
}

// ---- Writing

/** People a text names with @ (full name), among `candidateIds`. */
export function mentionsIn(text, candidateIds) {
  return candidateIds.filter((id) => {
    const p = getPerson(id);
    return p && String(text).includes(`@${p.name.replace(/,.*$/, '')}`);
  });
}

/** Sandbox: while "offline", a message does not go and says so (spec §4). */
export const isOffline = () => !!session.settings.chatOffline;

/** A record's first message creates its conversation (Q-C8). */
function ensureStored(id, role, recordId) {
  if (allBases().some((c) => c.id === id) || !recordId) return;
  const pending = recordConversation(recordId, role);
  if (!pending) return;
  session.chatConvs.push({ id, kind: 'record', recordId, memberIds: pending.memberIds, createdById: role.personId, createdAt: stamp(), readAt: {}, messages: [] });
}

/**
 * Send a message. `parentId` makes it a thread reply; `files` are file objects (attached in the demo), `recordIds` the
 * records linked, `recordId` the record of a conversation not yet started. Returns the message. While the sandbox is offline it is kept with `state: 'failed'`.
 */
export function sendChat(id, role, text, { parentId = null, files = [], recordIds = [], recordId = null } = {}) {
  const body = String(text || '').trim();
  if (!body && !files.length && !recordIds.length) return null;
  ensureStored(id, role, recordId);
  const base = baseOf(id);
  if (!base) return null;
  const list = session.chatMessages[id] || [];
  const message = {
    id: uid('cm'),
    senderId: role.personId,
    sentAt: stamp(),
    text: body,
    mentions: mentionsIn(body, base.memberIds.filter((p) => p !== role.personId)),
    ...(parentId ? { parentId } : {}),
    ...(files.length ? { files } : {}),
    ...(recordIds.length ? { recordIds } : {}),
    ...(isOffline() ? { state: 'failed' } : {}),
  };
  Vue.set(session.chatMessages, id, [...list, message]);
  Vue.set(session.chatRead, key(id, role.personId), message.sentAt);
  if (!parentId) Vue.set(session.chatDrafts, key(id, role.personId), '');
  persistSession();
  return message;
}

/** Try a message that did not go again. Still offline: it stays as it is. */
export function retryChat(messageId) {
  if (isOffline()) return false;
  patch('chatPatches', messageId, { state: null });
  return true;
}

export const editChat = (messageId, text) => patch('chatPatches', messageId, { text: String(text).trim(), edited: true });
export const deleteChat = (messageId) => patch('chatPatches', messageId, { deleted: true, text: '', files: [], fileIds: [], recordIds: [], reactions: {} });

const findMessage = (messageId) => {
  for (const c of allBases()) {
    const x = messagesOf(c).find((msg) => msg.id === messageId);
    if (x) return { conversation: c, message: x };
  }
  return null;
};

export function toggleReaction(messageId, emoji, role) {
  const found = findMessage(messageId);
  if (!found) return;
  const reactions = { ...(found.message.reactions || {}) };
  const who = reactions[emoji] || [];
  const next = who.includes(role.personId) ? who.filter((p) => p !== role.personId) : [...who, role.personId];
  if (next.length) reactions[emoji] = next;
  else delete reactions[emoji];
  patch('chatPatches', messageId, { reactions });
}

export function togglePin(messageId) {
  const found = findMessage(messageId);
  if (found) patch('chatPatches', messageId, { pinned: !found.message.pinned });
}

/** A message that became part of a record: it says so and links there (spec §7). */
export const markPromoted = (messageId, promoted) => patch('chatPatches', messageId, { promoted });

/**
 * Add to Q&A from chat (spec §7): the message becomes a step of the RFI's Q&A with a link back to it, and says so
 * under itself. Nothing in chat changes the RFI's status. Returns the step's number.
 */
export function addChatToQa(recordId, { conversationId, messageId, actorId, authorId, kind, body, attachments = [] }) {
  const record = getRecord(recordId);
  const qa = [...record.qa, { id: uid('qa'), kind, authorId, at: TODAY, body, attachments, attachmentIds: [], source: 'chat', conversationId, messageId, addedById: actorId }];
  const author = getPerson(authorId);
  const activity = [...(record.activity || []), { id: uid('act'), at: TODAY, actorId, text: `Added ${author ? `${author.name}'s` : 'a'} chat message to Q&A as Step ${qa.length} (${QA_KINDS[kind]})`, tone: 'info' }];
  patchRecord(recordId, { qa, activity });
  markPromoted(messageId, { kind: 'qa', recordId });
  return qa.length;
}

/**
 * Create a record from a chat message (spec §7): a field issue, a potential change order or a daily log entry, made in
 * the demo session as the Email module's promote does (D-77, D-80). The message then links to it. Returns its number.
 */
export function promoteChatMessage(conversationId, messageId, { type, actorId, title, question, assignedToId, dueOn, amount = null }) {
  const assignee = getPerson(assignedToId);
  const code = nextRecordCode(type);
  addCreatedRecord({
    type, id: code, code, title, description: question, spec: '', status: 'open', assignedToId, ballInCourt: assignee ? assignee.company : '', dueOn,
    createdById: actorId, createdAt: TODAY, createdInDemo: true, includeIds: [], sourceMessageId: messageId, conversationId,
    ...(type === 'change-order' ? { amount: amount == null ? null : Number(amount), reason: 'From chat', scheduleDays: null, revision: 'Draft', status: 'draft', distributionIds: assignedToId ? [assignedToId] : [], closed: false, items: [] } : {}),
  });
  markPromoted(messageId, { kind: 'record', recordId: code });
  return code;
}

export function setDraft(id, role, text) {
  const k = key(id, role.personId);
  if ((session.chatDrafts[k] === undefined ? SEEDED_DRAFTS[k] || '' : session.chatDrafts[k]) === text) return;
  Vue.set(session.chatDrafts, k, text);
  persistSession();
}

// ---- Conversations

const systemLine = (id, text) => {
  const list = session.chatMessages[id] || [];
  Vue.set(session.chatMessages, id, [...list, { id: uid('cs'), system: true, sentAt: stamp(), text }]);
};

export function setMuted(id, role, muted) {
  const base = baseOf(id);
  if (!base) return;
  const set = new Set(base.mutedBy || []);
  if (muted) set.add(role.personId);
  else set.delete(role.personId);
  patch('chatConvPatches', id, { mutedBy: [...set] });
}

/** A direct message between these people: the one that exists, or a new one. Returns its id. */
export function openDirect(role, personIds) {
  const members = [...new Set([role.personId, ...personIds])];
  const same = allBases().find((c) => c.kind === 'direct' && c.memberIds.length === members.length && members.every((p) => c.memberIds.includes(p)));
  if (same) return same.id;
  const id = uid('chat');
  session.chatConvs.push({ id, kind: 'direct', memberIds: members, createdById: role.personId, createdAt: stamp(), readAt: {}, messages: [] });
  persistSession();
  return id;
}

export function createChannel(role, { title, description = '', memberIds = [], isPrivate = false, projectId = null }) {
  const id = uid('chat');
  const members = [...new Set([role.personId, ...memberIds])];
  const me = getPerson(role.personId).name;
  const added = namesOf(members.filter((p) => p !== role.personId));
  session.chatConvs.push({
    id, kind: 'channel', title: title.trim(), description: description.trim(), private: isPrivate, memberIds: members, createdById: role.personId, createdAt: stamp(), readAt: {}, ...(projectId ? { projectId } : {}),
    messages: [
      { id: uid('cs'), system: true, sentAt: stamp(), text: `${me} created this ${isPrivate ? 'private ' : ''}channel` },
      ...(added.length ? [{ id: uid('cs'), system: true, sentAt: stamp(), text: `${me} added ${listed(added)}` }] : []),
    ],
  });
  persistSession();
  return id;
}

export function renameChannel(id, role, title) {
  const base = baseOf(id);
  if (!base || base.kind !== 'channel' || !title.trim() || title.trim() === base.title) return;
  systemLine(id, `${getPerson(role.personId).name} renamed the channel from ${base.title} to ${title.trim()}`);
  patch('chatConvPatches', id, { title: title.trim() });
}

export function addMembers(id, role, personIds) {
  const base = baseOf(id);
  const fresh = personIds.filter((p) => base && !base.memberIds.includes(p));
  if (!fresh.length) return;
  systemLine(id, `${getPerson(role.personId).name} added ${listed(namesOf(fresh))}`);
  patch('chatConvPatches', id, { memberIds: [...base.memberIds, ...fresh] });
}

export function removeMember(id, role, personId) {
  const base = baseOf(id);
  if (!base || !base.memberIds.includes(personId)) return;
  const me = getPerson(role.personId).name;
  systemLine(id, personId === role.personId ? `${me} left` : `${me} removed ${getPerson(personId).name}`);
  patch('chatConvPatches', id, { memberIds: base.memberIds.filter((p) => p !== personId) });
}

/** People who can be added to a conversation or messaged: everyone in the project directory but the viewer and the design team and owner, who stay on email (Q-C3). */
const ON_EMAIL = ['usr-elena', 'usr-kenji', 'usr-valerie', 'usr-marcus'];
export const chatPeople = (role) => getPeople().filter((p) => p.id !== role.personId && !ON_EMAIL.includes(p.id) && (role.internal || !p.guest));

// ---- Sandbox (the Simulate control in the sandbox bar; never a notice inside the screen)

const SIMULATED = [
  { id: 'chat-arrive', label: 'Chat: a message arrives in the open conversation' },
  { id: 'chat-mention', label: 'Chat: Carlos mentions you in Field coordination' },
  { id: 'chat-offline', label: 'Chat: go offline (messages do not send)' },
  { id: 'chat-online', label: 'Chat: back online' },
];

const REPLIES = ['On my way up.', 'Checked. It is clear now.', 'Give me ten minutes.', 'Photo coming.'];

/** Fire a simulated chat event. `openId` is the conversation on screen, `role` the viewer. */
export function simulateChat(eventId, { openId = '', role }) {
  const put = (id, senderId, text, mentions = []) => {
    const list = session.chatMessages[id] || [];
    Vue.set(session.chatMessages, id, [...list, { id: uid('cm'), senderId, sentAt: stamp(), text, mentions }]);
    persistSession();
  };
  if (eventId === 'chat-offline' || eventId === 'chat-online') {
    Vue.set(session.settings, 'chatOffline', eventId === 'chat-offline');
    persistSession();
    return { message: eventId === 'chat-offline' ? 'Chat is offline: a message you send now is kept as Not sent.' : 'Chat is back online. Retry sends what was kept.' };
  } else if (eventId === 'chat-arrive') {
    const c = openId ? getConversation(openId, role) : conversationsFor(role)[0];
    if (!c) return null;
    const from = c.otherIds[0] || 'usr-carlos';
    put(c.id, from, REPLIES[(session.chatMessages[c.id] || []).length % REPLIES.length]);
  } else if (eventId === 'chat-mention') {
    const me = getPerson(role.personId);
    const from = role.personId === 'usr-carlos' ? 'usr-sarah' : 'usr-carlos';
    put('chat-field', from, `@${me.name} the hoist is down until 1 pm. Can the hardware delivery wait?`, [role.personId]);
    return { message: `${getPerson(from).name} mentioned you in Field coordination.`, action: { screen: 'chat', id: 'chat-field' } };
  }
  return null;
}

export const chatSandboxEvents = () => SIMULATED.map((e) => ({ value: e.id, label: e.label }));
