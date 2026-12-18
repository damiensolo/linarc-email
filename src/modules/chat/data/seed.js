// PLACEHOLDER DATA — Chat (docs/chat/spec.md): the seeded conversations. People, records and sample files are the Email
// module's, so a conversation about RFI-142 here is about the same RFI there. Every state in docs/chat/screens.md §2
// is seeded so it can be opened by link: unread, mention, muted, draft, a thread, reactions, files, a record card, an
// edited and a deleted message, a message that did not send, a pinned message, a promoted message, a private channel,
// a channel with outside people, a closed record (read-only) and a long unread channel with a summary.
import { relDate, sampleFileUrl } from '~/modules/correspondence/data';

const NH = 'northern-heights';

const img = (id, name, sizeMb, takenAt) => ({ id, name, sizeMb, url: sampleFileUrl(name), thumbnailUrl: sampleFileUrl(name), previewable: true, takenAt });
/** Files sent in chat (the samples in public/files/). */
export const CHAT_FILES = Object.freeze({
  'cf-door-frame': img('cf-door-frame', 'IMG_4471_Level2_Door_Frame.jpg', 4.6, relDate(-1, '14:26:00')),
  'cf-site-photo': img('cf-site-photo', 'IMG_5120_Site_Photo.jpg', 3.9, relDate(0, '09:46:00')),
  'cf-a302': img('cf-a302', 'A-302_Rev3_Grid_B4_Markup.png', 1.8, null),
  'cf-beam': { id: 'cf-beam', name: 'Apex_W24_Beam_Penetration_Sketch_B4.pdf', sizeMb: 3.4, url: sampleFileUrl('Apex_W24_Beam_Penetration_Sketch_B4.pdf') },
  'cf-walk': { id: 'cf-walk', name: 'Site_Walk_Corridor3E_Grid_B4.mp4', sizeMb: 45.2, url: sampleFileUrl('Site_Walk_Corridor3E_Grid_B4.mp4'), thumbnailUrl: sampleFileUrl('Site_Walk_Corridor3E_Grid_B4.poster.jpg'), posterUrl: sampleFileUrl('Site_Walk_Corridor3E_Grid_B4.poster.jpg') },
  'cf-psu': { id: 'cf-psu', name: 'SUB-088_24V_Power_Supply_Rev1.pdf', sizeMb: 2.1, url: sampleFileUrl('SUB-088_24V_Power_Supply_Rev1.pdf') },
  'cf-markup': { id: 'cf-markup', name: 'Shop_Drawing_Markup.pdf', sizeMb: 2.4, url: sampleFileUrl('Shop_Drawing_Markup.pdf') },
});

const A = 'usr-alex';
const S = 'usr-sarah';
const C = 'usr-carlos';
const D = 'usr-dave';
const R = 'usr-ray';

/** A message. `x`: mentions, fileIds, recordIds, reactions { emoji: [personId] }, parentId, edited, deleted, pinned, state, promoted. */
const m = (id, senderId, days, time, text, x = {}) => ({ id, senderId, sentAt: relDate(days, time), text, mentions: [], ...x });
/** A system line: created, added, renamed, the record's status changed. Not a message; nobody wrote it. */
const sys = (id, days, time, text) => ({ id, system: true, sentAt: relDate(days, time), text });

const TODAY_READ = relDate(0, '10:30:00');
const read = (...ids) => Object.fromEntries(ids.map((id) => [id, TODAY_READ]));

export const CONVERSATIONS = Object.freeze([
  // ---- Direct messages (no project: they show under every project, Q-C2)
  {
    id: 'chat-carlos-alex', kind: 'direct', memberIds: [C, A],
    readAt: { [A]: relDate(-1, '18:00:00'), [C]: TODAY_READ },
    messages: [
      m('cm-1', A, -1, '16:10:00', 'Are the Level 3 lifts still booked for tomorrow?'),
      m('cm-2', C, -1, '16:22:00', 'Yes, both from 7. East side first.', { reactions: { '👍': [A] } }),
      m('cm-3', C, 0, '09:48:00', 'Framing is stopped at the imaging suite until we have the partition answer. Any word from Kenji?', { fileIds: ['cf-site-photo'], recordIds: ['RFI-142'] }),
      m('cm-4', C, 0, '09:49:00', 'I can move the crew to Corridor 3E after lunch if it slips.'),
    ],
  },
  {
    id: 'chat-sarah-alex', kind: 'direct', memberIds: [S, A],
    readAt: read(A, S),
    messages: [
      m('cm-5', S, -1, '15:02:00', 'Can you bring the open RFI list to the owner meeting on Thursday?'),
      m('cm-6', A, -1, '15:05:00', 'Will do. I have it filtered to the ones with cost.', { reactions: { '🙏': [S] } }),
    ],
  },
  {
    id: 'chat-dave-alex', kind: 'direct', memberIds: [D, A],
    readAt: read(A, D),
    messages: [
      m('cm-20', D, -2, '11:40:00', 'Detailer says the 18" trunk can not drop below the W24 at B-4. Sending a sleeve sketch to Elena today.'),
      m('cm-21', A, -2, '11:52:00', 'Thanks. Put it on RFI-143 as well so it stays with the question.', { recordIds: ['RFI-143'] }),
      m('cm-22', D, -2, '13:15:00', 'Done.', { fileIds: ['cf-beam'] }),
    ],
  },
  {
    id: 'chat-ray-alex', kind: 'direct', memberIds: [R, A],
    readAt: read(A, R),
    messages: [
      m('cm-23', R, -4, '07:42:00', 'Door frame at 2.14 is set for full height board. Photo so you can see the head detail.', { fileIds: ['cf-door-frame'] }),
      m('cm-24', A, -4, '08:05:00', 'Got it. Hold the lead board until the architect confirms the termination.', { edited: true }),
    ],
  },
  {
    id: 'chat-sarah-carlos', kind: 'direct', memberIds: [S, C],
    readAt: { [S]: relDate(0, '08:00:00'), [C]: TODAY_READ },
    messages: [
      m('cm-25', S, -1, '17:30:00', 'Owner walk moved to Thursday 9 am. Can Level 2 east be clean by then?'),
      m('cm-26', C, 0, '08:40:00', 'Yes. Laborers are on it today. Corridor 2E will still have the lift in it.'),
    ],
  },
  {
    id: 'chat-team-3', kind: 'direct', memberIds: [A, S, C],
    readAt: read(A, S, C),
    messages: [
      m('cm-27', S, -3, '12:10:00', 'Lunch order for Friday coordination: reply by 4.'),
      m('cm-28', C, -3, '12:14:00', 'Same as last week.'),
      m('cm-29', A, -3, '12:20:00', 'Same.', { reactions: { '👍': [S, C] } }),
    ],
  },
  {
    id: 'chat-carlos-ray', kind: 'direct', memberIds: [C, R],
    readAt: read(C, R),
    messages: [
      m('cm-30', C, 0, '07:05:00', 'Ray, keep two framers at the imaging suite for layout only. No board until we hear back.'),
      m('cm-31', R, 0, '07:11:00', 'Copy. Rest of the crew goes to Level 3 east.'),
    ],
  },
  {
    id: 'chat-sarah-dave', kind: 'direct', memberIds: [S, D],
    readAt: { [S]: relDate(-1, '09:00:00'), [D]: TODAY_READ },
    messages: [
      m('cm-32', D, 0, '09:20:00', 'Sarah, isolators for the chiller pad have a six week lead. I need the directive signed this week to hold the date.', { recordIds: ['PCO-019'] }),
    ],
  },

  // ---- Channels
  {
    id: 'chat-field', kind: 'channel', title: 'Field coordination', description: 'Daily site logistics: deliveries, inspections, crew moves.',
    memberIds: [A, S, C], createdById: C, createdAt: relDate(-40, '07:00:00'),
    readAt: { [A]: relDate(0, '08:00:00'), [S]: relDate(0, '08:00:00'), [C]: TODAY_READ },
    messages: [
      sys('cs-1', -40, '07:00:00', 'Carlos Reyes created this channel'),
      m('cm-40', C, -1, '07:10:00', 'Rebar inspection for the Level 4 deck passed. Pour is on for Friday 6 am.', { pinned: true, reactions: { '🎉': [A, S], '👍': [A] } }),
      m('cm-7', C, 0, '07:15:00', 'Morning. Concrete pump on the north side until 11, so deliveries go to Gate 2.'),
      m('cm-41', S, 0, '07:20:00', 'Does that include the door hardware delivery at 10?', { parentId: 'cm-7' }),
      m('cm-42', C, 0, '07:24:00', 'Yes. I told the driver. Gate 2, then the hoist.', { parentId: 'cm-7' }),
      m('cm-8', C, 0, '10:05:00', '@Sarah Jenkins the inspector moved the framing walk to 2 pm.', { mentions: [S] }),
    ],
  },
  {
    id: 'chat-l3-framing', kind: 'channel', title: 'Level 3 framing', description: 'Framing and board on Level 3, with SunState and Apex.',
    memberIds: [A, S, C, R, D], createdById: S, createdAt: relDate(-12, '09:00:00'),
    readAt: read(A, S, C, R, D),
    messages: [
      sys('cs-2', -12, '09:00:00', 'Sarah Jenkins created this channel'),
      sys('cs-3', -12, '09:01:00', 'Sarah Jenkins added Ray Castellano and Dave Miller'),
      m('cm-43', R, -1, '06:55:00', 'East wing top track is done to Grid 6. Starting studs at 3E.'),
      m('cm-44', D, -1, '08:30:00', 'Leave the bay at B-4 open please. Duct goes in before you close it.', { recordIds: ['RFI-143'] }),
      m('cm-45', R, -1, '08:34:00', 'Will do. Marked it with tape.', { reactions: { '👍': [D, C] } }),
      m('cm-46', C, -1, '15:40:00', 'Video of the corridor walk for anyone who missed it.', { fileIds: ['cf-walk'] }),
      m('cm-47', A, 0, '08:12:00', 'This message was deleted', { deleted: true }),
    ],
  },
  {
    id: 'chat-mep', kind: 'channel', title: 'MEP coordination', description: 'Overhead clashes and rough-in sequence.',
    memberIds: [A, S, C, D], createdById: A, createdAt: relDate(-30, '10:00:00'),
    readAt: { [A]: relDate(-2, '17:00:00'), [S]: relDate(-2, '17:00:00'), [C]: TODAY_READ, [D]: TODAY_READ },
    summary: {
      evidence: 'Summarised from 9 unread messages in MEP coordination.',
      groups: [
        { label: 'Decided', items: [{ text: 'Sprinkler main moves 6" south at Grid C-5 to clear the cable tray. Apex and the fire protection foreman agreed on site.', sourceIds: ['cm-53', 'cm-54'] }] },
        { label: 'Still open', items: [{ text: 'The duct at B-4 waits on the structural answer to RFI-143. Framing is leaving that bay open.', sourceIds: ['cm-51', 'cm-56'] }] },
        { label: 'Asked of the team', items: [{ text: 'Carlos needs the Level 3 overhead inspection date confirmed before Wednesday.', sourceIds: ['cm-58'] }] },
      ],
    },
    messages: [
      sys('cs-4', -30, '10:00:00', 'Alex Morgan created this channel'),
      m('cm-50', A, -3, '09:00:00', 'Clash report from this week is in Drive. Four hard clashes on Level 3, all east wing.'),
      m('cm-51', D, -1, '07:30:00', 'B-4 first. The 18" trunk and the W24 can not both be there.', { recordIds: ['RFI-143'] }),
      m('cm-52', C, -1, '07:36:00', 'What about the cable tray at C-5? Electricians are asking.'),
      m('cm-53', D, -1, '07:50:00', 'Sprinkler main can move 6" south there. I walked it with the fire protection foreman.'),
      m('cm-54', C, -1, '07:52:00', 'Good. Do it.', { reactions: { '👍': [D] } }),
      m('cm-55', D, -1, '11:15:00', 'Snapshot of B-4 from the model.', { fileIds: ['cf-a302'] }),
      m('cm-56', C, -1, '13:05:00', 'Framing is leaving the B-4 bay open until the duct is in.'),
      m('cm-57', D, 0, '07:45:00', 'Hangers for the Level 3 east trunk arrive tomorrow.'),
      m('cm-58', C, 0, '08:20:00', 'I need the Level 3 overhead inspection date confirmed before Wednesday.'),
      m('cm-59', D, 0, '09:10:00', 'I will call the inspector at lunch.'),
    ],
  },
  {
    id: 'chat-owner-prep', kind: 'channel', title: 'Owner meeting prep', description: 'What we take to the Thursday owner meeting.', private: true,
    memberIds: [S, A], createdById: S, createdAt: relDate(-6, '16:00:00'),
    readAt: read(A, S),
    messages: [
      sys('cs-5', -6, '16:00:00', 'Sarah Jenkins created this private channel'),
      m('cm-60', S, -1, '16:45:00', 'Three items: the chiller pad directive, the lobby soffit RFI, and the two week look ahead.', { recordIds: ['PCO-019'] }),
      m('cm-61', A, -1, '16:52:00', 'I will have the RFI log and the look ahead printed.'),
    ],
  },
  {
    id: 'chat-safety', kind: 'channel', title: 'Safety', description: 'Toolbox talks, observations and near misses.',
    memberIds: [A, S, C], createdById: C, createdAt: relDate(-60, '06:30:00'), mutedBy: [A],
    readAt: { [A]: relDate(-1, '12:00:00'), [S]: TODAY_READ, [C]: TODAY_READ },
    messages: [
      sys('cs-6', -60, '06:30:00', 'Carlos Reyes created this channel'),
      m('cm-62', C, 0, '06:45:00', 'Toolbox talk this morning: working around the pump truck. Sign-in sheet is at the gate.'),
    ],
  },
  {
    id: 'chat-nh-general', kind: 'channel', title: 'General', projectId: NH, description: 'Northern Heights, everyone on the project.',
    memberIds: [A, C], createdById: A, createdAt: relDate(-20, '09:00:00'),
    readAt: read(A, C),
    messages: [
      m('cm-11', C, -2, '11:20:00', 'Site trailer power is on. Survey starts Monday.'),
      m('cm-12', A, -2, '11:34:00', 'Great. I will send the control points today.'),
    ],
  },

  // ---- Record conversations: one per record, named by the record
  {
    id: 'chat-rfi-142', kind: 'record', recordId: 'RFI-142', memberIds: [A, S, C, R],
    readAt: { [A]: relDate(-1, '18:00:00'), [S]: TODAY_READ, [C]: TODAY_READ, [R]: TODAY_READ },
    messages: [
      sys('cs-10', -5, '08:10:00', 'RFI-142 was opened'),
      m('cm-70', R, -5, '08:15:00', 'Detail 4 stops the lead board 6" above the grid. The physicist spec says full height. Which do we build?', { promoted: { kind: 'record', recordId: 'RFI-142' } }),
      m('cm-9', C, -1, '14:30:00', 'We have the track down on both sides. We only need the lead thickness to close the wall.', { fileIds: ['cf-door-frame'] }),
      m('cm-10', S, 0, '09:55:00', '@Alex Morgan Kenji answered by email. Please add it to the Q&A before the 2 pm walk.', { mentions: [A] }),
    ],
  },
  {
    id: 'chat-rfi-143', kind: 'record', recordId: 'RFI-143', memberIds: [A, C, D],
    readAt: read(A, C, D),
    messages: [
      sys('cs-11', -2, '10:00:00', 'RFI-143 was opened'),
      m('cm-71', D, -2, '13:20:00', 'Sleeve sketch attached. 10" penetration, centred in the web, 4 ft from the support.', { fileIds: ['cf-beam'] }),
      m('cm-72', A, -2, '13:31:00', 'Sent to Elena with the RFI. She has until the 23rd.'),
      m('cm-73', C, -1, '07:05:00', 'If the answer is no we reroute around the column. That costs two days on Level 3 east.'),
    ],
  },
  {
    id: 'chat-rfi-139', kind: 'record', recordId: 'RFI-139', memberIds: [A, S],
    readAt: read(A, S),
    messages: [
      sys('cs-12', -3, '15:00:00', 'RFI-139 was answered'),
      m('cm-74', A, -3, '15:10:00', 'Answer is in. The fixture needs 5" clear, the canopy has 4.5". Review is with you.', { mentions: [S] }),
      m('cm-75', S, -3, '16:02:00', 'Looking at it tonight.'),
    ],
  },
  {
    id: 'chat-rfi-131', kind: 'record', recordId: 'RFI-131', memberIds: [A, S, C],
    readAt: read(A, S, C),
    messages: [
      m('cm-76', C, -14, '10:20:00', 'Anchor bolts are set to the revised embedment. Grout goes in Thursday.'),
      m('cm-77', A, -14, '10:41:00', 'Matches the answer. Closing the RFI.'),
      sys('cs-13', -14, '11:00:00', 'RFI-131 was closed'),
    ],
  },
  {
    id: 'chat-sub-088', kind: 'record', recordId: 'SUB-088', memberIds: [A, S, D],
    readAt: read(A, S, D),
    messages: [
      m('cm-78', A, -6, '09:30:00', 'Rev 1 swaps the 24V power supply. Cut sheet attached for the electrical reviewer.', { fileIds: ['cf-psu'] }),
      m('cm-79', S, -6, '09:48:00', 'Send it to the owner by secure link when it is stamped.'),
    ],
  },
  {
    id: 'chat-pco-019', kind: 'record', recordId: 'PCO-019', memberIds: [S, A, C],
    readAt: { [S]: relDate(-1, '08:00:00'), [A]: TODAY_READ, [C]: TODAY_READ },
    messages: [
      m('cm-80', C, -2, '14:00:00', 'Pad is formed. Isolators change the anchor layout, so I am holding the pour.'),
      m('cm-81', A, 0, '08:50:00', 'Apex says six weeks on the isolators. Needs the signed directive this week.'),
    ],
  },
  {
    id: 'chat-a-302', kind: 'record', recordId: 'A-302-Rev3', memberIds: [A, C],
    readAt: read(A, C),
    messages: [
      m('cm-82', C, -1, '10:15:00', 'Cove at B-4 is drawn lower than the duct. Marked it up on the sheet.', { fileIds: ['cf-a302'] }),
      m('cm-83', A, -1, '10:32:00', 'Pinned to the sheet and sent to the acoustic consultant.'),
      // A message that did not go: Carlos was in the stair core with no signal
      m('cm-84', C, 0, '09:15:00', 'Same clash one bay north at B-5.', { state: 'failed' }),
    ],
  },
]);

/** Drafts left unsent, keyed `conversation|person`: the row shows *Draft:* (spec §5). */
export const SEEDED_DRAFTS = Object.freeze({
  'chat-rfi-143|usr-alex': 'Elena, any chance of an answer before',
});
