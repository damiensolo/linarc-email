// The module this app prototypes: its top-nav module tile, its tools (the top-nav strip) and one side-nav rail per tool.
// AppShell.vue reads this file; a new module edits this file only. Figma: Top Nav Bar (Module=…) and Side Nav <Module>.
//
// PLACEHOLDER DATA — an example "Project › Submittals" module. Replace the module, tools and rails with yours.
import {
  AlertCircle,
  Bolt,
  BookOpenText,
  Calendar,
  CalendarClock,
  CalendarDays,
  FileCheck,
  FileClock,
  FileQuestion,
  FileSearchBottomRight,
  FolderCheck,
  FolderOpen,
  Folders,
  HardHat,
  Info,
  List,
  ListChecks,
  ListX,
  Mail,
  MapPinned,
  MessageCircle,
  MessageSquareMore,
  Network,
  PencilRuler,
  ProjectModuleIcon,
  Receipt,
  ScrollText,
  ShieldCheck,
  UserCog,
  Bell,
  BanknoteArrowDown,
  Calculator,
  FileText,
} from '@development/linarc-icons';
import CommunicationModuleIcon from './CommunicationModuleIcon';

/** Top-nav module tile. `icon` is a module icon from @development/linarc-icons (ProjectModuleIcon, FinanceModuleIcon,
 *  DocsModuleIcon, FieldModuleIcon, ScheduleModuleIcon, QualityModuleIcon, PayrollModuleIcon). A module whose icon
 *  isn't in the package yet is built like the library's PreconstructionModuleIcon.js (P-014) until it moves there. */

/** Accent for the selected tool (on the dark top nav) and the rail's selector: the module's accent tokens, which are the
 *  same in both themes (orange for Project, teal for Preconstruction, …). Never `--text-primary`: on the dark nav it
 *  disappears in light mode. */
export const MODULES = {
  project: {
    tile: { label: 'Project', ariaLabel: 'Project', icon: ProjectModuleIcon, showChevron: true },
    accent: { text: 'var(--text-accent-orange)', icon: 'var(--icon-accent-orange)' },
  },
  // D-92: Email, Chat and Notifications for every project a person is on. Its sections are the rail; the tool strip is
  // empty, because it would repeat the three icons beside it. "Comms": the full word doesn't fit the 82px tile. Violet is proposed (no menu section uses it).
  communication: {
    tile: { label: 'Comms', ariaLabel: 'Communication', icon: CommunicationModuleIcon, showChevron: true },
    accent: { text: 'var(--text-accent-violet)', icon: 'var(--icon-accent-violet)' },
  },
};

/** Tools in the top-nav strip, in order. One rail each below. `menuItem` is the tool's row in the module mega menu
 *  (MEGA_MENU item id): that row shows as current, and picking it opens the tool. */
export const TOOLS = [
  // The Project module's tools. Drawings and RFIs are stand-ins for the compose and Email-tab hosts. Email and
  // Notifications left this strip for their own module (D-92).
  { id: 'drawings', label: 'Drawings', icon: PencilRuler, menuItem: 'plan-sheets' },
  { id: 'rfis', label: 'RFIs', icon: FileQuestion, menuItem: 'rfi' },
  { id: 'submittals', label: 'Submittals', icon: FileCheck, menuItem: 'submittals' },
  // D-74: the Change Order stand-in with the Email tab
  { id: 'change-orders', label: 'Change orders', icon: FileClock, menuItem: 'change-order' },
];

const rail = (tool, items) =>
  items.map(([label, icon, extra]) => {
    const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return { id, label, icon, href: `/${tool}/${id}`, ...extra };
  });

// One side-nav rail per tool. `screen` names the prototype screen a rail item opens (router.js SCREENS); items without
// one stay inert until that screen is built. Labels must fit the 82px rail: two short lines at most ("Qualified Subs",
// "Comparison & Awards"); put the full name in `ariaLabel` / `tooltip` when the rail label is shortened.
export const RAILS = {
  // Only rails with a screen (docs/correspondence/screens.md: no dead rails). Needs action, Waiting, Overdue and
  // Unmatched are segments on the Email screen, not rail items.
  // `screens` names the other screens that keep an item highlighted (a thread, the preferences page).
  communication: rail('communication', [
    ['Email', Mail, { screen: 'email', screens: ['thread'] }],
    ['Chat', MessageCircle, { screen: 'chat' }],
    ['Notifications', Bell, { screen: 'notifications', screens: ['notificationsPrefs'] }],
  ]),
  drawings: rail('drawings', [['Sheets', PencilRuler, { screen: 'sheet' }]]),
  rfis: rail('rfis', [['All RFIs', List, { screen: 'rfis', screens: ['rfi'] }]]),
  // Submittals and Change orders (D-74): one stand-in record each, with the upgraded Email tab; no log screens yet.
  submittals: rail('submittals', [['Submittals', List, { screen: 'submittal' }]]),
  'change-orders': rail('change-orders', [['Change orders', List, { screen: 'changeOrder' }]]),
};

/** Module mega menu, opened from the top-nav module tile (Figma Mega Menu 40023243:158917 = StaticMegaMenu). Every area
 *  of the app, as drawn in Size=lg: four authored columns that StaticMegaMenu reflows to 2 (520–920px) and 1 (<520px).
 *  Each section's icon tile and stroke are its Figma accent (miscellaneous/fills/* + icon/accent/*); icons are the
 *  lucide glyphs the Figma "Main Menu / …" components draw. Sections follow the product's menu as revised on 2026-12-17
 *  (D-93); descriptions are shortened to fit one line in the wider columns (D-94, docs/navigation/main-menu.md).
 *  `bookmarked` is the starting state; the demo session keeps the user's changes (session.js setBookmark). */
const section = (id, sectionTitle, tile, stroke, items) => ({
  id,
  sectionTitle,
  iconColor: stroke && `var(--${stroke})`,
  items: items.map(([itemId, name, secondary, icon, extra]) => ({
    id: itemId,
    name,
    secondary,
    icon,
    iconBgColor: `miscellaneous-fills-${tile}`,
    showBookmark: true,
    ...extra,
  })),
});

export const MEGA_MENU = [
  {
    id: 'col-1',
    groups: [
      section('portfolio', 'Portfolio', 'grey1-default', null, [
        ['project-portfolio', 'Project Portfolio', 'All Projects & Performance', Folders,
          { iconColor: 'var(--border-accent-grey)', bookmarked: true }],
        ['admin', 'Admin', 'Settings & Users', UserCog, { iconColor: 'var(--border-default)' }],
      ]),
      // D-93: Config left the menu; Coordination's issues live under Quality & Safety.
      section('project', 'Project', 'orange', 'icon-accent-orange', [
        ['information', 'Information', 'Project Details & Activity', Info],
        ['directory', 'Directory', 'People, Companies & Templates', Bolt],
        ['closeout', 'Closeout', 'Field, Finance & Docs Closeout', FolderCheck],
      ]),
      section('scheduler', 'Scheduler', 'indigo', 'icon-accent-indigo', [
        ['schedule', 'Schedule', 'Tasks, Dates & Dependencies', Calendar],
        ['schedule-analytics', 'Schedule Analytics', 'Progress, Delays & Forecasts', Network],
      ]),
    ],
  },
  {
    id: 'col-2',
    groups: [
      // D-92/D-93: each row opens its section (`screen`, router.js). Communication heads column 2, above the documents its
      // emails are about, and Scheduler sits under Project: Financials (9 rows) sets the menu's height, and this order
      // leaves the least space under the other columns.
      section('communication', 'Communication', 'violet', 'icon-accent-violet', [
        ['email', 'Email', 'Project Email', Mail, { screen: 'email' }],
        ['chat', 'Chat', 'Messages & Channels', MessageCircle, { screen: 'chat' }],
        ['notifications', 'Notifications', 'What Needs Your Action', Bell, { screen: 'notifications' }],
      ]),
      section('documentation', 'Documentation', 'blue', 'icon-accent-blue', [
        ['plan-sheets', 'Plan Sheets', 'Drawings, Markups & Versions', PencilRuler],
        ['cloud-drive', 'Cloud Drive', 'Central Document Storage', FolderOpen],
        ['rfi', 'RFI', 'Questions & Responses', FileSearchBottomRight],
        ['submittals', 'Submittals', 'Spec Submittals & Approvals', FileCheck],
        ['specbook', 'Specbook', 'Tagged & Annotated Specs', BookOpenText],
      ]),
    ],
  },
  {
    id: 'col-3',
    groups: [
      section('financials', 'Financials & Controls', 'green', 'icon-accent-green', [
        ['owner-contract', 'Owner Contract', 'Contract, Budget & SOV', ScrollText],
        ['commitments', 'Commitments', 'Subcontracts, Scope & SOV', FileText],
        ['owner-billing', 'Owner Billing', 'Owner Pay Apps & Invoices', Calculator],
        ['subs-billing', 'Sub’s Billing', 'Sub Pay Apps & Invoices', Receipt],
        ['change-order', 'Change Order', 'Scope Changes & Approvals', FileClock],
        ['recurring-cost', 'Recurring Cost', 'Scheduled Recurring Expenses', BanknoteArrowDown],
        ['cost', 'Cost', 'Actual & Job Cost', BanknoteArrowDown],
        ['time-and-material', 'T & M', 'Field T&M Tickets & Payment', CalendarClock],
        ['financial-analytics', 'Analytics', 'Reports & Dashboards', Network],
      ]),
    ],
  },
  {
    id: 'col-4',
    groups: [
      section('field', 'Field', 'yellow', 'icon-accent-yellow', [
        ['jobsite', 'Jobsite', 'Site Map & Geofences', MapPinned],
        ['field-crew', 'Field Crew', 'Crews, Shifts & Timecards', HardHat],
        ['feeds', 'Feeds', 'Photos, Videos & Updates', MessageSquareMore],
      ]),
      section('quality', 'Quality & Safety', 'red', 'icon-accent-red', [
        ['punchlist', 'Punchlist', 'Inspections & Walkthroughs', ListX],
        ['issues', 'Issues', 'Field & Office Issues, Risk', AlertCircle],
        ['checklists', 'Checklists', 'Field & Office Checklists', ListChecks],
        ['safety', 'Safety', 'Incidents & Toolbox Talks', ShieldCheck],
      ]),
    ],
  },
];

/** Top-nav Create menu (Figma Quick Create Menu = StaticMegaMenu). Set to null to hide the Create cell. Picking an
 *  item does nothing until a create screen exists for it (router.js). */
export const QUICK_CREATE = [
  {
    id: 'quick-create',
    groups: [
      {
        id: 'create',
        sectionTitle: 'Quick Create',
        items: [
          ['submittal', 'Submittal', FileCheck],
          ['rfi', 'RFI', FileQuestion],
        ].map(([id, name, icon]) => ({ id, name, icon, url: `/create/${id}`, iconBgColor: 'transparent' })),
      },
    ],
  },
];

// Project context shown in the top nav.
export const PROJECTS = [
  { value: 'northern-heights', label: 'Northern Heights' },
  { value: 'riverside-medical', label: 'Riverside Medical Center' }, // the Correspondence module's project (data/project.js)
];
export const CURRENT_PROJECT = 'riverside-medical';

export const PLACES = [
  { key: 'all', label: 'All locations', value: 'all' },
  { key: 'tower-a', label: 'Tower A', value: 'tower-a' },
];

export const USER = { name: 'Alex Morgan', email: 'alex@example.com' };
