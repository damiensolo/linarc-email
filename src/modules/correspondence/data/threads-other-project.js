// PLACEHOLDER DATA — three threads of the person's other project, Northern Heights, so the All projects filter and the
// header counts have something to cross (D-92). Same shape as threads.js. Their records are outside this prototype, so
// they are filed to the project (`filedToProject`: not Unmatched). Companies and people work on both projects.
import { relDate } from './project';

const NH = 'northern-heights';
const base = {
  projectId: NH, filedToProject: true, visibility: 'project_public', promotion: 'unpromoted', promotedRecordId: null,
  estimatedCostImpact: null, linkedRecordIds: [], pinId: null, aiSummary: null, audit: [],
};

export const OTHER_PROJECT_THREADS = Object.freeze([
  {
    ...base,
    id: 'THR-2011',
    ownerId: 'usr-carlos',
    subject: '[NHT-02] Level 1 wall layout before the slab pour',
    triage: 'needs_action',
    responseDueAt: null,
    lastActivityAt: relDate(0, '08:40:00'),
    unreadBy: ['usr-alex', 'usr-carlos'],
    participantIds: ['usr-alex', 'usr-carlos', 'usr-ray'],
    primaryCompany: 'SunState Drywall & Framing',
    trade: '09 22 16 · Non-Structural Metal Framing',
    entries: [
      {
        id: 'msg-2011-1', type: 'message', direction: 'inbound', senderId: 'usr-ray', sentAt: relDate(0, '08:40:00'),
        body: 'Carlos, Alex — we want to snap the Level 1 wall lines before you pour. Which morning can we get on the deck?',
        attachmentIds: [], recipients: [],
      },
    ],
  },
  {
    ...base,
    id: 'THR-2008',
    ownerId: 'usr-alex',
    subject: '[NHT-02] Lobby stone samples for approval',
    triage: 'waiting',
    responseDueAt: relDate(5),
    lastActivityAt: relDate(-1, '13:20:00'),
    participantIds: ['usr-alex', 'usr-kenji'],
    primaryCompany: 'Studio West Architecture',
    trade: '09 30 00 · Tiling',
    entries: [
      {
        id: 'msg-2008-1', type: 'message', direction: 'outbound', senderId: 'usr-alex', sentAt: relDate(-1, '13:20:00'),
        body: 'Kenji — the three lobby stone samples are on their way to your office. Please confirm the selection by Wednesday so the quarry can hold the block.',
        attachmentIds: [], recipients: [{ personId: 'usr-kenji', kind: 'to', delivery: 'delivered' }],
      },
    ],
  },
  {
    ...base,
    id: 'THR-2003',
    ownerId: 'usr-alex',
    subject: '[NHT-02] Survey control points',
    triage: 'resolved',
    responseDueAt: null,
    lastActivityAt: relDate(-12, '15:05:00'),
    participantIds: ['usr-alex', 'usr-elena'],
    primaryCompany: 'Thornton Structural Engineers',
    trade: '05 12 00 · Structural Steel',
    entries: [
      {
        id: 'msg-2003-1', type: 'message', direction: 'outbound', senderId: 'usr-alex', sentAt: relDate(-12, '10:10:00'),
        body: 'Elena — the survey control points for Northern Heights are set. Grid A-1 is the origin, as you asked.',
        attachmentIds: [], recipients: [{ personId: 'usr-elena', kind: 'to', delivery: 'delivered' }],
      },
      {
        id: 'msg-2003-2', type: 'message', direction: 'inbound', senderId: 'usr-elena', sentAt: relDate(-12, '15:05:00'),
        body: 'Received, thank you. We will use these for the foundation drawings.',
        attachmentIds: [], recipients: [],
      },
    ],
  },
]);
