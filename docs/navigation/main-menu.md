# Main menu: current and optimized

The module menu opens from the top-left tile. This page compares the menu in the product today with the version in the prototype. The prototype version adds the Communication section (D-92), revises the sections (D-93) and makes the menu wider with shorter descriptions (D-94).

- Code: `src/modules/app/nav.js` (`MEGA_MENU`), with `:max-column-width="280"` in `src/modules/app/AppShell.vue`. The library change is P-074 (StaticMegaMenu `maxColumnWidth`).
- Figma: Documentation file, Communication page, frame 06.

## Result

Measured at 1440 × 900 in the prototype.

| | Current | Optimized |
|---|---|---|
| Column width | 224px | Grows with the window up to 280px (224px below about 1000px) |
| Menu width | about 920px | about 1145px |
| Menu height | about 790px, with Communication added to the current layout | 600px |
| Descriptions | Most wrap to 2 lines, some to 3 | All fit on 1 line |
| Space under the shortest column | about 150px | about 70px (one row) |
| Sections | 8 | 8 (Admin folds into Portfolio; Communication is added) |
| Items | 29 | 31 |

At 1024 wide the columns are about 240px, so a few descriptions wrap and the menu is 680px tall. Below 920px the menu shows 2 columns, and on a phone 1 column, as before.

## Layout

**Current**

| Column 1 | Column 2 | Column 3 | Column 4 |
|---|---|---|---|
| Portfolio | Documentation | Financials & Controls | Field |
| Admin | Scheduler | | Quality |
| Project | | | |

**Optimized**

| Column 1 | Column 2 | Column 3 | Column 4 |
|---|---|---|---|
| Portfolio | Communication | Financials & Controls | Field |
| Project | Documentation | | Quality & Safety |
| Scheduler | | | |

- **Communication** heads column 2, above the documents its emails are about. Like Portfolio, it covers every project.
- **Scheduler** moves under Project to balance the columns. Financials, with 9 items, sets the menu's height, and this order leaves the least space under the other columns.
- **Admin** is an item under Portfolio, not a section of its own. This saves a heading.

## Sections and items

Descriptions are cut to about 30 characters so they fit on one line in a 280px column. They keep Title Case and "&", as in the product.

### Portfolio

| Item | Current description | Optimized description |
|---|---|---|
| Project → **Project Portfolio** | All Projects & Resource Performance | All Projects & Performance |
| Admin (was its own section) | Settings & User Management | Settings & Users |

### Communication (new)

| Item | Description |
|---|---|
| Email | Project Email |
| Chat | Messages & Channels |
| Notifications | What Needs Your Action |

Replaces *Collaboration* under Project.

### Project

| Item | Current description | Optimized description |
|---|---|---|
| Information | Project Information & Activity | Project Details & Activity |
| Directory | Details Directory & Templates | People, Companies & Templates |
| Coordination | Field & Office Issues, Ownership & Resolution | Removed: its issues are under Quality & Safety › Issues |
| Collaboration | Communications & Notes | Removed: now the Communication section |
| Closeout | Field, Financial & Document Closeout | Field, Finance & Docs Closeout |

### Documentation

| Item | Current description | Optimized description |
|---|---|---|
| Plan Sheets | Drawings, Markups & Version Control | Drawings, Markups & Versions |
| Cloud Drive | Central Document Repository | Central Document Storage |
| RFI | RFI, Workflows & Responses | Questions & Responses |
| Submittals | Spec-Driven Submittals & Approvals | Spec Submittals & Approvals |
| Specbook | Specifications with Tags & Annotations | Tagged & Annotated Specs |

### Scheduler

| Item | Current description | Optimized description |
|---|---|---|
| Schedule | Schedule Tasks With Dates & Dependencies | Tasks, Dates & Dependencies |
| Analytics → **Schedule Analytics** | Reports & Dashboards | Progress, Delays & Forecasts |

### Financials & Controls

| Item | Current description | Optimized description |
|---|---|---|
| Owner Contract | Contract, Scope Breakdown, Budget, & SOV | Contract, Budget & SOV |
| Commitments | Contractor Scope, SOV, & My Commitments | Subcontracts, Scope & SOV |
| Owner Billing | Owner-Facing Pay Apps, Invoices & Approval | Owner Pay Apps & Invoices |
| Sub's Billing | Sub-Contracor Pay Apps, Invoices & Approval | Sub Pay Apps & Invoices |
| Change Order | Scope Changes, Estimates & Owner Approval | Scope Changes & Approvals |
| Recurring Cost | Automated Expense Scheduling & Approval | Scheduled Recurring Expenses |
| Cost | Actual & Job Cost | Actual & Job Cost |
| T & M | Field-Initiated T&M Tickets, Approval, & Payment | Field T&M Tickets & Payment |
| Analytics | Reports & Dashboards | Reports & Dashboards |

### Field

| Item | Current description | Optimized description |
|---|---|---|
| Jobsite | Geofenced Site & Location Mapper | Site Map & Geofences |
| Field Crew | Crew by Shift & Timecards | Crews, Shifts & Timecards |
| Safety | Incidents, Toolbox Talks & Safety Events | Moved to Quality & Safety |
| Feeds | Photos, Videos & Updates | Photos, Videos & Updates |

### Quality → Quality & Safety

| Item | Current description | Optimized description |
|---|---|---|
| Punchlist | Pre-Inspection, Closeout & Owner Walkthroughs | Inspections & Walkthroughs |
| Issues (new here, from Coordination) | — | Field & Office Issues, Risk |
| Checklists | Field & Office Checklists | Field & Office Checklists |
| Safety (from Field) | Incidents, Toolbox Talks & Safety Events | Incidents & Toolbox Talks |

## Open points

- **Owner Billing** shows as unavailable in the current product's screenshot, probably because of access rights. The prototype shows it as available.
- **Product to confirm** the shorter descriptions. The ones that drop the most detail:
  - Owner Contract loses "Scope Breakdown".
  - Change Order loses "Estimates".
  - Punchlist loses "Pre-Inspection, Closeout".
- **Design:** the Figma Mega Menu has 224px columns. If the wider menu is adopted, it needs a wide variant, which is a design-system change.
