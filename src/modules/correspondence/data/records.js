// PLACEHOLDER DATA — Correspondence module: the host records a thread can pin or be promoted to (drawings, RFIs,
// submittals, change orders). The Drawings and RFIs screens are stand-ins (00-plan.md §2); these are the records they
// show. Changes made in the demo (a promoted RFI) are patched through the session.
import { session } from '~/modules/session';
import { relDate } from './project';

export const DRAWINGS = Object.freeze([
  {
    type: 'drawing',
    id: 'A-302-Rev3',
    code: 'A-302',
    title: 'Level 3 Reflected Ceiling Plan — East Wing',
    discipline: 'Architectural',
    revision: 'Rev 3',
    revisionStatus: 'current', // status.js DRAWING_REVISION
    issuedOn: relDate(-12),
    spec: '09 51 00 · Acoustical Ceilings',
    suggestedRecipientIds: ['usr-kenji', 'usr-dave', 'usr-elena'],
    pins: [
      {
        id: 'pin-b4',
        grid: 'Grid B-4 · Corridor 3E',
        label: '18" HVAC trunk duct clashes with the acoustic cove and the W24 beam',
        authorId: 'usr-alex',
        createdAt: relDate(-1, '08:45:00'),
        box: { x: 18, y: 35, w: 20, h: 17 }, // percent of the sheet: around the B-4 intersection (column B, row 4, corridor edge)
        threadId: 'THR-1042',
      },
    ],
  },
  {
    type: 'drawing',
    id: 'S-201-Rev1',
    code: 'S-201',
    title: 'Level 3 Framing Plan — Transfer Girders',
    discipline: 'Structural',
    revision: 'Rev 1',
    revisionStatus: 'superseded',
    supersededBy: 'Rev 2',
    supersededOn: relDate(-2),
    issuedOn: relDate(-40),
    spec: '05 12 00 · Structural Steel',
    suggestedRecipientIds: ['usr-elena', 'usr-dave'],
    pins: [],
  },
]);

// RFIs follow the Documentation file's ☉ Create RFI page (docs/correspondence/rfi-integration.md §1, §4): Details
// (name, type, sequence, priority, location, due date, impacts, custom details, linked items), Q&A steps, a workflow
// (Create → Respond → Review → Close) with parties and dates, the distribution list and watchers. `costImpact`,
// `scheduleImpact` and `question` stay as text for the record PDF. Q&A step 1 is the question: `body: null` reads the
// record's `question`, so a promotion that edits the question edits the step. What the demo changes (steps added,
// routing, activity) is patched through the session (rfi.js).
export const RFIS = Object.freeze([
  {
    type: 'rfi',
    id: 'RFI-142',
    code: 'RFI-142',
    title: 'Level 2 Operating Room lead-lined partition termination',
    status: 'open', // status.js RFI_STATUS
    rfiType: 'design_clarification', // rfi.js RFI_TYPES
    priority: 'high', // rfi.js PRIORITIES
    sequence: 'Level 2 · Surgery suite',
    location: 'Level 2 · OR 2.14 · Grid D-7',
    reference: 'A-511 Detail 4 · Spec 13 49 00 §3.2',
    spec: '09 29 00 · Gypsum Board',
    assignedToId: 'usr-kenji',
    ballInCourt: 'Studio West Architecture',
    dueOn: relDate(0),
    createdById: 'usr-alex',
    createdAt: relDate(-5, '09:15:00'),
    costImpact: 'None anticipated',
    costAmount: null,
    scheduleImpact: '2 days (Level 2 rough-in)',
    scheduleDays: 2,
    question:
      'Drawing A-511 Detail 4 shows lead-lined gypsum board terminating 6" above the finished ceiling, while the radiation shielding spec (13 49 00) calls for slab-to-slab continuity. Please confirm the required termination height at Grid D-7.',
    proposedSolution:
      'Run the lead-lined board to the underside of the deck at all OR 2.14 partitions, with lead-backed sealant at the deck flutes, as 13 49 00 §3.2 requires. SunState can absorb this in the current framing sequence if it is confirmed by Thursday.',
    customFields: [
      { label: 'Discipline', value: 'Architectural' },
      { label: 'Shielding physicist review', value: 'Required' },
    ],
    answer: null,
    drawingIds: ['A-302-Rev3'],
    threadId: 'THR-1039',
    distributionIds: ['usr-kenji', 'usr-sarah', 'usr-ray'],
    watcherIds: ['usr-sarah', 'usr-carlos'],
    qa: [
      { id: 'qa-142-1', kind: 'question', authorId: 'usr-alex', at: relDate(-5, '09:15:00'), body: null, attachmentIds: [], source: 'email', threadId: 'THR-1039', messageId: 'msg-1039-1' },
      {
        id: 'qa-142-2', kind: 'comment', authorId: 'usr-ray', at: relDate(-4, '07:40:00'), attachmentIds: [], source: 'linarc',
        body: 'Holding the OR 2.14 partitions at top track until this is answered. We can keep framing the corridors through Thursday.',
      },
    ],
    workflow: {
      template: 'Design team RFI',
      steps: [
        { id: 'wf-142-1', action: 'create', partyIds: ['usr-alex'], processDays: 1, inDate: relDate(-5, '09:15:00'), dueDate: relDate(-4), outDate: relDate(-5, '09:20:00'), status: 'completed' },
        { id: 'wf-142-2', action: 'respond', partyIds: ['usr-kenji'], processDays: 3, inDate: relDate(-5, '09:20:00'), dueDate: relDate(0), outDate: null, status: 'in_progress' },
        { id: 'wf-142-3', action: 'review', partyIds: ['usr-sarah'], processDays: 2, inDate: null, dueDate: null, outDate: null, status: 'not_started' },
        { id: 'wf-142-4', action: 'close', partyIds: ['usr-alex'], processDays: 1, inDate: null, dueDate: null, outDate: null, status: 'not_started' },
      ],
    },
    closed: false,
  },
  // RFI-143 is created by promoting THR-1042 (spec §8). It is pre-hydrated so the record picker and the RFI screen
  // work when someone opens it first; the session marks it `createdInDemo` once the promotion has happened.
  {
    type: 'rfi',
    id: 'RFI-143',
    code: 'RFI-143',
    title: 'Grid B-4 W24 beam web penetration for the 18" HVAC trunk duct',
    status: 'open',
    rfiType: 'coordination',
    priority: 'high',
    sequence: 'Level 3 · East Wing',
    location: 'Level 3 · Corridor 3E · Grid B-4',
    reference: 'A-302 Rev 3 · Grid B-4 · S-201',
    spec: '05 12 00 · Structural Steel',
    assignedToId: 'usr-elena',
    ballInCourt: 'Thornton Structural Engineers',
    dueOn: relDate(5),
    createdById: 'usr-alex',
    createdAt: relDate(0, '10:25:00'),
    costImpact: 'TBD ($4,200 sleeve fabrication)',
    costAmount: 4200,
    scheduleImpact: '3 days (Level 3 ceiling grid closure)',
    scheduleDays: 3,
    question:
      'Per field coordination with Apex Mechanical on Drawing A-302 Rev 3 (Grid B-4), the 18" supply trunk duct conflicts with the W24x68 beam and the acoustic lighting cove. Please confirm whether a 10" reinforced circular web penetration at the beam neutral axis is acceptable per the attached Apex sketch.',
    proposedSolution:
      'A 10" circular opening at the W24x68 neutral axis, centred 4\'-0" from Grid B, with a shop-welded 3/8" ring plate per the Apex sketch. Apex fabricates the sleeve; the ceiling stays at +9\'-6".',
    customFields: [
      { label: 'Discipline', value: 'Structural' },
      { label: 'Shop drawing resubmittal', value: 'If approved' },
    ],
    answer: null,
    drawingIds: ['A-302-Rev3'],
    threadId: 'THR-1042',
    distributionIds: ['usr-elena', 'usr-dave', 'usr-sarah'],
    watcherIds: ['usr-sarah'],
    qa: [
      { id: 'qa-143-1', kind: 'question', authorId: 'usr-alex', at: relDate(0, '10:25:00'), body: null, attachmentIds: ['att-beam-sketch'], source: 'email', threadId: 'THR-1042', messageId: 'msg-1042-2' },
    ],
    workflow: {
      template: 'Design team RFI',
      steps: [
        { id: 'wf-143-1', action: 'create', partyIds: ['usr-alex'], processDays: 1, inDate: relDate(0, '10:25:00'), dueDate: relDate(1), outDate: relDate(0, '10:25:00'), status: 'completed' },
        { id: 'wf-143-2', action: 'respond', partyIds: ['usr-elena'], processDays: 5, inDate: relDate(0, '10:25:00'), dueDate: relDate(5), outDate: null, status: 'in_progress' },
        { id: 'wf-143-3', action: 'review', partyIds: ['usr-sarah'], processDays: 2, inDate: null, dueDate: null, outDate: null, status: 'not_started' },
        { id: 'wf-143-4', action: 'close', partyIds: ['usr-alex'], processDays: 1, inDate: null, dueDate: null, outDate: null, status: 'not_started' },
      ],
    },
    closed: false,
    createdInDemo: false,
  },
  // RFI-139 is in Review: Kenji answered, the response waits for Sarah (PM) to approve. Created by Alex, so the same
  // obligation is Sarah's Needs action and Alex's Waiting (docs/notifications/00-plan.md §4, Flow 1).
  {
    type: 'rfi',
    id: 'RFI-139',
    code: 'RFI-139',
    title: 'Level 1 lobby soffit: recessed linear fixture depth at the reception canopy',
    status: 'answered',
    rfiType: 'coordination',
    priority: 'medium',
    sequence: 'Level 1 · Lobby',
    location: 'Level 1 · Reception · Grid C-2',
    reference: 'A-401 Detail 7 · E-201',
    spec: '26 51 00 · Interior Lighting',
    assignedToId: 'usr-sarah',
    ballInCourt: 'Vanguard Construction Group',
    dueOn: relDate(3),
    createdById: 'usr-alex',
    createdAt: relDate(-8, '14:10:00'),
    costImpact: 'None anticipated',
    costAmount: null,
    scheduleImpact: 'None if answered this week',
    scheduleDays: 0,
    question:
      'A-401 Detail 7 shows the reception canopy soffit at 10" deep; the specified linear fixture (E-201, type L4) needs 12" of recess plus the driver box. Please confirm whether the soffit drops to 12" or the fixture changes to the 9" L4-S variant.',
    proposedSolution: 'Switch to the L4-S surface-mount variant and keep the 10" soffit; no change to the canopy steel.',
    customFields: [{ label: 'Discipline', value: 'Electrical' }],
    answer: null,
    drawingIds: [],
    threadId: null,
    distributionIds: ['usr-kenji', 'usr-sarah'],
    watcherIds: ['usr-sarah'],
    qa: [
      { id: 'qa-139-1', kind: 'question', authorId: 'usr-alex', at: relDate(-8, '14:10:00'), body: null, attachmentIds: [], source: 'linarc' },
      { id: 'qa-139-2', kind: 'response', authorId: 'usr-kenji', at: relDate(-2, '11:25:00'), attachmentIds: [], source: 'linarc', body: 'Use the L4-S variant and keep the 10" soffit. Revised fixture schedule to follow in the next E-201 issue.' },
    ],
    workflow: {
      template: 'Design team RFI',
      steps: [
        { id: 'wf-139-1', action: 'create', partyIds: ['usr-alex'], processDays: 1, inDate: relDate(-8, '14:10:00'), dueDate: relDate(-7), outDate: relDate(-8, '14:15:00'), status: 'completed' },
        { id: 'wf-139-2', action: 'respond', partyIds: ['usr-kenji'], processDays: 3, inDate: relDate(-8, '14:15:00'), dueDate: relDate(-5), outDate: relDate(-2, '11:25:00'), status: 'completed' },
        { id: 'wf-139-3', action: 'review', partyIds: ['usr-sarah'], processDays: 2, inDate: relDate(-2, '11:25:00'), dueDate: relDate(3), outDate: null, status: 'in_progress' },
        { id: 'wf-139-4', action: 'close', partyIds: ['usr-alex'], processDays: 1, inDate: null, dueDate: null, outDate: null, status: 'not_started' },
      ],
    },
    closed: false,
  },
  // PLACEHOLDER DATA. RFI-131 is closed (D-85, 2026-12-14): its two archive threads (THR-1028, THR-1012) show the
  // closed state: Compose disabled with its tooltip, and one line in place of the reply box.
  {
    type: 'rfi',
    id: 'RFI-131',
    code: 'RFI-131',
    title: 'Imaging suite chiller pad: anchor bolt embedment and grout sequence',
    status: 'closed',
    rfiType: 'design_clarification',
    priority: 'medium',
    sequence: 'Level 1 · Imaging',
    location: 'Level 1 · Imaging suite · Grid F-6',
    reference: 'S-501 Detail 3 · M-401',
    spec: '23 05 48 · Vibration Isolation',
    assignedToId: 'usr-alex',
    ballInCourt: null,
    dueOn: relDate(-20),
    createdById: 'usr-alex',
    createdAt: relDate(-30, '10:05:00'),
    costImpact: 'None',
    costAmount: null,
    scheduleImpact: 'None',
    scheduleDays: 0,
    question: 'S-501 Detail 3 shows 6" anchor embedment for the chiller pad; the isolator manufacturer asks for 9". Please confirm the embedment and whether the pad thickness changes.',
    proposedSolution: null,
    customFields: [{ label: 'Discipline', value: 'Structural' }],
    answer: 'Use 9" embedment per the isolator manufacturer; it exceeds the structural minimum. No change to the pad thickness.',
    drawingIds: [],
    threadId: null,
    distributionIds: ['usr-elena', 'usr-sarah'],
    watcherIds: [],
    qa: [
      { id: 'qa-131-1', kind: 'question', authorId: 'usr-alex', at: relDate(-30, '10:05:00'), body: null, attachmentIds: [], source: 'linarc' },
      { id: 'qa-131-2', kind: 'response', authorId: 'usr-elena', at: relDate(-7, '15:42:00'), attachmentIds: [], source: 'linarc', body: 'Use 9" embedment per the isolator manufacturer; it exceeds the structural minimum. No change to the pad thickness.' },
    ],
    workflow: {
      template: 'Design team RFI',
      steps: [
        { id: 'wf-131-1', action: 'create', partyIds: ['usr-alex'], processDays: 1, inDate: relDate(-30, '10:05:00'), dueDate: relDate(-29), outDate: relDate(-30, '10:10:00'), status: 'completed' },
        { id: 'wf-131-2', action: 'respond', partyIds: ['usr-elena'], processDays: 3, inDate: relDate(-30, '10:10:00'), dueDate: relDate(-27), outDate: relDate(-7, '15:42:00'), status: 'completed' },
        { id: 'wf-131-3', action: 'review', partyIds: ['usr-sarah'], processDays: 2, inDate: relDate(-7, '15:42:00'), dueDate: relDate(-5), outDate: relDate(-6, '09:00:00'), status: 'completed' },
        { id: 'wf-131-4', action: 'close', partyIds: ['usr-alex'], processDays: 1, inDate: relDate(-6, '09:00:00'), dueDate: relDate(-5), outDate: relDate(-6, '09:30:00'), status: 'completed' },
      ],
    },
    closed: true,
  },
]);

// Submittals and Change Orders (D-74): the stand-ins with the upgraded Email tab. The Email screen links threads to
// them (THR-1031, THR-1050 once linked, the archive's PCO-019 thread); `distributionIds` lead Compose's suggestions.
export const SUBMITTALS = Object.freeze([
  {
    type: 'submittal', id: 'SUB-088', code: 'SUB-088', title: 'Patient room card-reader door hardware schedule (Rev 1)', spec: '08 71 00 · Door Hardware',
    revision: 'Rev 1', status: 'in-review', // status.js SUBMITTAL
    submittedBy: 'Keystone Door & Hardware', receivedOn: relDate(-9), leadTime: '6 weeks after approval',
    assignedToId: 'usr-kenji', ballInCourt: 'Studio West Architecture', dueOn: relDate(2),
    createdById: 'usr-sarah', createdAt: relDate(-9, '14:10:00'),
    description: 'Hardware schedule for the Level 2 patient-room doors: card-reader sets with a 24V power supply (the 12V reader on the first issue was rejected). Release of hardware fabrication waits on the owner\'s acknowledgement of the 24V revision.',
    items: [
      { label: 'Hardware set HW-12 · patient room, card reader', value: '14 doors' },
      { label: '24V power supply, surface mount', value: 'Rev 1' },
      { label: 'Reader rough-in box', value: '4 11/16" square' },
    ],
    distributionIds: ['usr-kenji', 'usr-valerie', 'usr-sarah', 'usr-ray'],
    closed: false,
  },
]);

export const CHANGE_ORDERS = Object.freeze([
  {
    type: 'change-order', id: 'PCO-019', code: 'PCO-019', title: 'Owner directive — imaging suite chiller pad vibration isolators', spec: '23 05 48 · Vibration and Seismic Controls',
    amount: 18450, revision: 'Draft', status: 'pending', // status.js CHANGE_ORDER
    reason: 'Owner directive', scheduleDays: 12,
    assignedToId: 'usr-valerie', ballInCourt: 'Riverside Health System', dueOn: relDate(4),
    createdById: 'usr-sarah', createdAt: relDate(-6, '09:30:00'),
    description: 'Spring isolators under the imaging suite chiller pad per the owner\'s directive of 10 Oct: vendor quote, 38 labour hours and a 12-day schedule impact on the Level 1 mechanical room. Pricing backup was emailed to the owner (THR-1025); the countersigned directive is in the owner portal.',
    items: [
      { label: 'Spring isolators, 4 × SLR-2', value: '$11,200' },
      { label: 'Labour, 38 h', value: '$5,250' },
      { label: 'Markup and bond', value: '$2,000' },
    ],
    distributionIds: ['usr-valerie', 'usr-sarah'],
    closed: false,
  },
]);

/** The screen each record type opens in (router.js SCREENS); drawings are the sheet stand-in (D-74 adds the other two). */
export const RECORD_SCREEN = Object.freeze({ rfi: 'rfi', drawing: 'sheet', submittal: 'submittal', 'change-order': 'changeOrder' });

// Field issues (D-77): none seeded; promoted from a thread in the demo (session.created)
export const FIELD_ISSUES = Object.freeze([]);

const STATIC = [...DRAWINGS, ...RFIS, ...SUBMITTALS, ...CHANGE_ORDERS, ...FIELD_ISSUES];
/** Every record: the static ones plus those created in the demo (D-77). */
const all = () => [...STATIC, ...session.created.filter((r) => r && r.type)];
const ALL = { find: (fn) => all().find(fn), map: (fn) => all().map(fn), filter: (fn) => all().filter(fn) };

/** A record with the session's patches applied (e.g. RFI-143 after promotion). */
export function getRecord(id) {
  const base = ALL.find((r) => r.id === id);
  if (!base) return null;
  return { ...base, ...(session.patches[id] || {}) };
}

/** What *Link to record* offers (spec §4): every record, newest first, as `{ value, label, type }`. */
export function linkableRecords() {
  return ALL.map((r) => ({ value: r.id, type: r.type, label: `${r.code} · ${r.title}` }));
}

/** The record kinds as the pickers' quick filters (SmartPicker `kinds`), most used first. */
export const RECORD_KINDS = Object.freeze([
  { id: 'rfi', label: 'RFIs', one: 'RFI' },
  { id: 'drawing', label: 'Drawings', one: 'Drawing' },
  { id: 'submittal', label: 'Submittals', one: 'Submittal' },
  { id: 'change-order', label: 'Change orders', one: 'Change order' },
  { id: 'field-issue', label: 'Field issues', one: 'Field issue' },
  { id: 'daily-log', label: 'Daily log', one: 'Daily log entry' },
]);

/** The next code for a record promoted from a thread (D-77, D-80): FI-012, PCO-020, DL-1016-3 (the day's third entry) … */
export function nextRecordCode(type) {
  const made = session.created.filter((r) => r.type === type).length;
  if (type === 'daily-log') return `DL-${relDate(0).slice(5, 10).replace('-', '')}-${3 + made}`;
  return type === 'field-issue' ? `FI-${String(12 + made).padStart(3, '0')}` : `PCO-${String(20 + made).padStart(3, '0')}`;
}

/**
 * Every record as a SmartPicker item (D-61): title = code · title, second line = discipline / spec and revision or
 * who has it, meta = the kind; the code without its dash, the discipline and the location are searchable too.
 * `suggestedIds` lead the list (what the host knows: the thread's records, records named in the subject);
 * `recentIds` follow.
 */
export function pickerRecords({ suggestedIds = [], recentIds = [] } = {}) {
  return ALL.map((base) => {
    const r = getRecord(base.id);
    const kind = RECORD_KINDS.find((k) => k.id === r.type) || { one: r.type };
    let description = '';
    if (r.type === 'drawing') description = `${r.discipline} · ${r.revision}${r.revisionStatus === 'superseded' ? ` · Superseded by ${r.supersededBy}` : ''}`;
    else if (r.type === 'rfi' || r.type === 'field-issue') description = `${r.spec || ''}${r.ballInCourt ? ` · With ${r.ballInCourt}` : ''}`;
    else if (r.type === 'daily-log') description = `Daily log · ${(r.createdAt || '').slice(0, 10)}`;
    else description = `${r.spec || ''}${r.revision ? ` · ${r.revision}` : ''}`;
    return {
      id: r.id,
      kind: r.type,
      label: `${r.code} · ${r.title}`,
      chipLabel: recordLabel(r.id),
      description,
      meta: kind.one,
      keywords: [r.code.replace(/-/g, ''), r.discipline || '', r.location || '', r.sequence || ''].filter(Boolean),
      suggested: suggestedIds.includes(r.id),
      recent: recentIds.includes(r.id),
    };
  });
}

/**
 * Records a piece of text names (D-61): a code anywhere in it ("RFI-142", "A-302", "rfi 142"), or a title it shares
 * three or more distinct words of four letters or more with. Used to suggest what an unmatched thread links to.
 */
export function suggestRecordIds(text) {
  const flat = String(text || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const words = new Set(String(text || '').toLowerCase().match(/[a-z]{4,}/g) || []);
  return ALL.filter((r) => {
    if (flat.includes(r.code.toLowerCase().replace(/[^a-z0-9]/g, ''))) return true;
    const shared = (r.title.toLowerCase().match(/[a-z]{4,}/g) || []).filter((w, i, arr) => words.has(w) && arr.indexOf(w) === i);
    return shared.length >= 3;
  }).map((r) => r.id);
}

/** Short label for a linked record chip: "A-302 · Rev 3" or "RFI-142". */
export function recordLabel(id) {
  const r = getRecord(id);
  if (!r) return id;
  return r.revision && r.type !== 'rfi' ? `${r.code} · ${r.revision}` : r.code;
}
