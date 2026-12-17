// The project filter of the Communication module (D-92): Email, Chat and Notifications cover every project a person is
// on and open on the project they came from. The top nav's project picker changes it there ("All projects" first); it
// never changes the project of the record screens. Kept in the demo session.
import { session, setSetting } from '~/modules/session';
import { CURRENT_PROJECT, PROJECTS } from './nav';

export const ALL_PROJECTS = 'all';

/** The picked project id, or ALL_PROJECTS. Reactive (reads the session). */
export const projectScope = () => session.settings.projectScope || CURRENT_PROJECT;

export function setProjectScope(id) {
  if (id !== projectScope()) setSetting('projectScope', id);
}

/** Does something of this project show under the filter? No project id = the current project. */
export function inScope(projectId) {
  const scope = projectScope();
  return scope === ALL_PROJECTS || (projectId || CURRENT_PROJECT) === scope;
}

/** An item opened from a panel must not land on a screen whose filter hides it: widen the filter when it would. */
export function revealProject(projectId) {
  if (!inScope(projectId)) setProjectScope(ALL_PROJECTS);
}

export const projectLabel = (projectId) => (PROJECTS.find((p) => p.value === (projectId || CURRENT_PROJECT)) || {}).label || '';

/** The project's name when it is not the one in hand, else ''. Rows say it only when it tells the reader something. */
export const otherProjectLabel = (projectId) => (projectId && projectId !== CURRENT_PROJECT ? projectLabel(projectId) : '');
