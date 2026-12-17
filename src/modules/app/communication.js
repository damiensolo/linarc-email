// What the Email and Chat panels list and what the header icons count (D-92). Pure reads of the two modules' data.
import { visibleThreads, isUnreadFor, recordLabel } from '~/modules/correspondence/data';
import { emailRows } from '~/modules/correspondence/emailColumns';
import { conversationsFor } from '~/modules/chat/data';
import { getPerson, dayOf, TODAY } from '~/modules/correspondence/data';
import { otherProjectLabel } from './scope';

const RECENT = 5;

/** Sections for a panel: about the record on screen, unread, then recent up to five; each item once. */
function sectionsOf(items, recordId) {
  const about = recordId ? items.filter((i) => i.recordIds.includes(recordId)) : [];
  const unread = items.filter((i) => i.unread && !about.includes(i));
  const recent = items.filter((i) => !i.unread && !about.includes(i)).slice(0, RECENT);
  return [
    { id: 'about', label: recordId ? `About ${recordLabel(recordId)}` : '', items: about },
    { id: 'unread', label: 'Unread', items: unread },
    { id: 'recent', label: 'Recent', items: recent },
  ].filter((s) => s.items.length);
}

const withProject = (text, projectId) => [otherProjectLabel(projectId), text].filter(Boolean).join(' · ');

/** Unread email in every project: the Email icon's badge. */
export const unreadEmailCount = (role) => visibleThreads(role).filter((t) => isUnreadFor(t, role.personId)).length;

export function emailSections(role, moment, recordId) {
  const rows = emailRows(visibleThreads(role), moment, role)
    .sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt))
    .map((r) => ({ id: r.id, from: r.fromName, time: r.timeText, subject: r.subject, snippet: withProject(r.snippet, r.projectId), hasAttachments: r.hasAttachments, unread: r.unread, recordIds: r.recordIds }));
  return sectionsOf(rows, recordId);
}

/** A conversation as a list row: its name, who wrote last and what. */
export function chatItem(c, role, moment) {
  const at = moment(c.last.sentAt);
  const who = c.last.senderId === role.personId ? 'You' : ((getPerson(c.last.senderId) || {}).name || '').split(' ')[0];
  return {
    id: c.id,
    from: c.title,
    time: dayOf(c.last.sentAt) === dayOf(TODAY) ? at.format('HH:mm') : at.format('D MMM'),
    subject: `${who}: ${c.last.text}`,
    snippet: withProject(c.kind === 'direct' ? 'Direct message' : c.kind === 'record' ? 'Record conversation' : 'Project channel', c.projectId),
    hasAttachments: false,
    unread: c.unread > 0,
    recordIds: c.recordId ? [c.recordId] : [],
  };
}

export const chatSections = (role, moment, recordId) => sectionsOf(conversationsFor(role).map((c) => chatItem(c, role, moment)), recordId);
