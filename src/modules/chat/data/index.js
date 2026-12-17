// PLACEHOLDER DATA — Chat, just enough to test how people reach it (D-92): conversations, reading, sending plain text.
// Files, reactions, threads and search wait for a Chat spec. People and records are the Email module's. What a person
// does (a message sent, a conversation opened) lives in the demo session.
import Vue from 'vue';
import { session, persistSession } from '~/modules/session';
import { TODAY, relDate, getPerson } from '~/modules/correspondence/data';

/** Groups in display order. Direct messages count every unread message; the others count only @mentions. */
export const CHAT_KINDS = [
  { id: 'direct', label: 'Direct messages' },
  { id: 'channel', label: 'Project channels' },
  { id: 'record', label: 'Record conversations' },
];

const NH = 'northern-heights';
const m = (id, senderId, days, time, text, mentions = []) => ({ id, senderId, sentAt: relDate(days, time), text, mentions });

// `readAt`: personId → when they last opened it. Messages after that, by someone else, are unread.
const CONVERSATIONS = Object.freeze([
  {
    id: 'chat-carlos-alex', kind: 'direct', memberIds: ['usr-carlos', 'usr-alex'],
    readAt: { 'usr-alex': relDate(-1, '18:00:00'), 'usr-carlos': TODAY },
    messages: [
      m('cm-1', 'usr-alex', -1, '16:10:00', 'Are the Level 3 lifts still booked for tomorrow?'),
      m('cm-2', 'usr-carlos', -1, '16:22:00', 'Yes, both from 7. East side first.'),
      m('cm-3', 'usr-carlos', 0, '09:48:00', 'Framing is stopped at the imaging suite until we have the partition answer. Any word from Kenji?'),
      m('cm-4', 'usr-carlos', 0, '09:49:00', 'I can move the crew to Corridor 3E after lunch if it slips.'),
    ],
  },
  {
    id: 'chat-sarah-alex', kind: 'direct', memberIds: ['usr-sarah', 'usr-alex'],
    readAt: { 'usr-alex': TODAY, 'usr-sarah': TODAY },
    messages: [
      m('cm-5', 'usr-sarah', -1, '15:02:00', 'Can you bring the open RFI list to the owner meeting on Thursday?'),
      m('cm-6', 'usr-alex', -1, '15:05:00', 'Will do. I have it filtered to the ones with cost.'),
    ],
  },
  {
    id: 'chat-field', kind: 'channel', title: 'Field coordination', memberIds: ['usr-alex', 'usr-sarah', 'usr-carlos'],
    readAt: { 'usr-alex': relDate(0, '08:00:00'), 'usr-sarah': relDate(0, '08:00:00'), 'usr-carlos': TODAY },
    messages: [
      m('cm-7', 'usr-carlos', 0, '07:15:00', 'Morning. Concrete pump on the north side until 11, so deliveries go to Gate 2.'),
      m('cm-8', 'usr-carlos', 0, '10:05:00', '@Sarah Jenkins the inspector moved the framing walk to 2 pm.', ['usr-sarah']),
    ],
  },
  {
    id: 'chat-rfi-142', kind: 'record', recordId: 'RFI-142', memberIds: ['usr-alex', 'usr-sarah', 'usr-carlos'],
    readAt: { 'usr-alex': relDate(-1, '18:00:00'), 'usr-sarah': TODAY, 'usr-carlos': TODAY },
    messages: [
      m('cm-9', 'usr-carlos', -1, '14:30:00', 'We have the track down on both sides. We only need the lead thickness to close the wall.'),
      m('cm-10', 'usr-sarah', 0, '09:55:00', '@Alex Morgan Kenji answered by email. Please add it to the Q&A before the 2 pm walk.', ['usr-alex']),
    ],
  },
  {
    id: 'chat-nh-general', kind: 'channel', title: 'General', projectId: NH, memberIds: ['usr-alex', 'usr-carlos'],
    readAt: { 'usr-alex': TODAY, 'usr-carlos': TODAY },
    messages: [
      m('cm-11', 'usr-carlos', -2, '11:20:00', 'Site trailer power is on. Survey starts Monday.'),
      m('cm-12', 'usr-alex', -2, '11:34:00', 'Great. I will send the control points today.'),
    ],
  },
]);

const key = (id, personId) => `${id}|${personId}`;

/** One conversation as a person sees it: name, messages with the session's, unread. Null when they are not in it. */
function view(base, personId) {
  if (!base.memberIds.includes(personId)) return null;
  const messages = [...base.messages, ...(session.chatMessages[base.id] || [])];
  const readAt = session.chatRead[key(base.id, personId)] || base.readAt[personId] || '';
  const unread = messages.filter((x) => x.senderId !== personId && x.sentAt > readAt);
  const last = messages[messages.length - 1];
  const otherId = base.kind === 'direct' ? base.memberIds.find((id) => id !== personId) : null;
  return {
    ...base,
    title: base.kind === 'direct' ? (getPerson(otherId) || {}).name : base.title || base.recordId,
    messages,
    last,
    unread: unread.length,
    // What the header badge counts: messages to this person, never a busy channel.
    forMe: (base.kind === 'direct' ? unread : unread.filter((x) => x.mentions.includes(personId))).length,
  };
}

/** The person's conversations, latest first. */
export const conversationsFor = (role) =>
  CONVERSATIONS.map((c) => view(c, role.personId))
    .filter(Boolean)
    .sort((a, b) => b.last.sentAt.localeCompare(a.last.sentAt));

export const getConversation = (id, role) => conversationsFor(role).find((c) => c.id === id) || null;

/** The Chat icon's badge: direct messages and @mentions, in every project. */
export const chatBadgeFor = (role) => conversationsFor(role).reduce((n, c) => n + c.forMe, 0);

export function markChatRead(id, role) {
  const c = getConversation(id, role);
  if (!c || !c.unread) return;
  Vue.set(session.chatRead, key(id, role.personId), TODAY);
  persistSession();
}

export function sendChat(id, role, text) {
  const body = String(text || '').trim();
  if (!body) return;
  const list = session.chatMessages[id] || [];
  Vue.set(session.chatMessages, id, [...list, { id: `${id}-new-${list.length + 1}`, senderId: role.personId, sentAt: TODAY, text: body, mentions: [] }]);
  persistSession();
}
