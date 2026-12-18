# Findings log

Append-only. Newest at the bottom. One entry per finding, using the template below. Don't edit old entries except to add a `Resolved:` line. The findings the template's conventions came from (F-001 to F-074 of the first module) are in `linarc-prototypes/docs/findings-log.md`; the rules that resulted are in `CLAUDE.md`, `5-ui-patterns.md` and `3-verification.md`, with their F-numbers.

```
## F-NNN · YYYY-MM-DD · <short title>
Tags: figma | tooling | design-system | ai-workflow | security
What happened:
Why it mattered:
How it was caught:
What changed: (playbook / code / Figma / docs; link log IDs like P-NNN)
Case study: Y/N, with the one-line lesson if Y
```

---

## F-001 · 2026-10-15 · App created from linarc-prototype-base
Tags: tooling
What happened: scaffolded with `yarn create-app linarc-email`.
Why it mattered: records the template version this app started from.
How it was caught: —
What changed: —
Case study: N

## F-002 · 2026-10-15 · Module mega menu: the library's mock categories are out of date with Figma
Tags: figma | design-system
What happened: wiring the top nav's module mega menu, the obvious data source was the library's `megaMenuFullAppMock.js` (what Storybook shows). Checked against Figma Mega Menu / Size=lg (40017883:93451) it is stale: no Admin, Directory or Config rows; Financials has 5 rows instead of 8 (no Owner / Sub's Contract, Owner / Sub's Billing; "Prime Contract" instead of "OwnerContract"); Documentation is in a different order; Scheduler is cyan instead of indigo and Quality violet instead of red; Portfolio's row is "Project" instead of "Project Portfolio". The categories were transcribed from Figma instead (`src/modules/app/nav.js` MEGA_MENU, 7 sections, 29 rows). Figma's icons are "Main Menu / …" components with no code mapping; their exported SVG paths are lucide glyphs at 20px, so each maps exactly (Directory = Bolt, WBS = Network, T & M = CalendarClock, Punchlist = ListX, RFI = the package's FileSearchBottomRight).
Why it mattered: the Storybook menu would have shown the wrong areas of the product, wrong colours and missing rows.
How it was caught: comparing a Figma screenshot of the component with the mock before using it.
What changed: code (nav.js MEGA_MENU, AppShell, session bookmarks); library P-047 (module tile keyboard-operable). Flags for design, kept as drawn: "OwnerContract" has no space; Config repeats Closeout's tagline and icon; Admin's icon stroke is bound to border/default and Project Portfolio's to border/accent/grey (other sections use icon/accent/*). Library follow-up: refresh `megaMenuFullAppMock.js` from Figma.
Case study: Y — a Storybook mock is not the design; check the Figma component before reusing its data.

## F-003 · 2026-10-16 · PRD pass produced docs outside the skill's contract, with a decision that conflicted with a library change
Tags: ai-workflow | design-system
What happened: the Correspondence PRD was turned into a plan, spec, screen inventory, two candidate proposals and five draft code files by a generation pass. Reviewed against the repo: the files sat in `docs/prd/` with spaced names instead of `docs/<module>/00-plan.md|spec.md|status-model.md|screens.md` (no status model at all); every line carried generator citation markers (`cite: N` in square brackets) pointing at sources not in the repo; decisions D-35–D-38 were only in the plan, not in `4-decisions.md`, and D-34 was duplicated with narrower wording; candidates were outside `docs/components/` with no backlog rows; the draft `router.js` / `sessions.js` / `nav.js` would have replaced the template's wiring (against D-33); the status draft used a `danger` tone the template lacks; the user's real name was the demo user; the plan had zero open questions, no problem statement, no metrics and no test script. One "resolved" question (Q-02, inline guest creation by typing into `SelectV2 multiple`) depended on typing that P-041 had removed four days earlier.
Why it mattered: `spec-to-prototype` would not have found the module docs; the build would have started on a component change the library log had already rejected; and client sessions would have had nothing to measure.
How it was caught: a review pass comparing the docs with `SKILL.md` §0, `docs/README.md`, `4-decisions.md`, the template's `src/modules/app/*` and `session.js`, and the library's `PRPs/prototype-changes/README.md` tail.
What changed: docs restructured into `docs/correspondence/` (plan rewritten with bets, scope, personas, three test flows, metrics, Q-02 reopened and Q-05–Q-13 added, build order; spec gains Who sees what, inbound mail, AI rules, bounce handling, link lifecycle, states and copy; new `status-model.md`); D-35–D-39 in `4-decisions.md`; four proposals in `docs/components/` with backlog rows; drafts kept in `docs/correspondence/reference/` with a README saying what is superseded. Template follow-up: add to `spec-to-prototype` §0 "read the tail of the library change log for P-rows that touch the components the spec extends", and to the readiness checks "no generator citation markers in docs".
Case study: Y — a generated spec that answers all of its own questions hasn't met a user; check its decisions against the change log before building.

## F-004 · 2026-10-16 · `yarn check` runs Yarn 1's built-in integrity check, not the conventions linter
Tags: tooling
What happened: `CLAUDE.md` and the playbook say `yarn check`. Under Yarn 1.22 (`yarn --version`), `check` is a built-in command that shadows the `check` script in `package.json`, so the call printed dependency-integrity errors ("picomatch is wrong version", "vite@8.3.2 doesn't satisfy @vitejs/plugin-vue2") and never ran `scripts/check-conventions.mjs`. `yarn run check` (or `yarn verify`, which has no built-in to collide with) runs the linter.
Why it mattered: the documented command silently checks the wrong thing; a convention violation would pass unnoticed by anyone following the docs.
How it was caught: running the documented command after a docs-only change and reading the output.
What changed: docs (this entry). Template follow-up: rename the script to `lint` (or document `yarn run check`) in `linarc-prototype-base`, `CLAUDE.md` and `1-setup-playbook.md`; the integrity errors themselves (vite 8 vs the plugin's peer range) are worth a look separately.
Case study: N

## F-005 · 2026-10-16 · The platform already has Email; the PRD pass specified it as new
Tags: ai-workflow | design-system
What happened: the help centre (Email an RFI / Submittal / Change Order to external stakeholders; Exchange emails with collaborators; Distribution lists) shows a per-record Email tab and a project Email screen with compose to guest users, CC, prefilled subject, rich text, 20 MB attachments from device or project files, record PDF, per-recipient delivery status, auto-threaded replies and reply notifications. The first-pass spec described an "Inbox" tool and "Correspondence" tabs as new capabilities and never mentioned the existing ones, so it would have renamed and rebuilt what exists. Separately, the "original PRD" added to `source/` turned out to be the first-pass generated spec itself (same text, same `cite` markers), not the raw PRD.
Why it mattered: a client would have read the prototype as a regression (missing CC, record PDF, guest users) under a new name, and the real delta (compose from a drawing, inline guest creation, large files, triage, Unmatched inbound, internal notes, promote, open tracking) would have been buried.
How it was caught: the user pointed at the help articles; reading them against the spec.
What changed: `correspondence/00-plan.md` §0 parity table and D-40 (upgrade, not replace; Email naming); spec rewritten with "today" markers per field; Q-02 settled as an add-by-email row (no library change), Q-06 yes (Unmatched + Link to record); modal variant, proof-pack export, quick-response radios and Quick create item moved to follow-ups. Template follow-up: `spec-to-prototype` §0 should read the product's help centre for the area before distilling a PRD, and `source/` should hold the raw PRD, not a derivative.
Case study: Y — before specifying a "new" capability, read the help centre for the one that exists.

## F-006 · 2026-10-16 · A data module can be smoke-tested through Vite SSR before any screen exists
Tags: tooling | ai-workflow
What happened: build step 1 of Correspondence produced only data, status and session code, which `yarn verify` compiles but never executes. A node script that calls Vite's `createServer({ middlewareMode: true })` and `ssrLoadModule('/src/modules/correspondence/data/index.js')` loads the module with the repo's aliases and plugins, with `session.js` falling back to an empty in-memory session (no `window`). It loops every thread, entry, recipient and audit row against the status dimensions, checks each role's view (D-41), the link states (D-43) and runs every mutation in `actions.js`, in about five seconds. Kept as `scripts/smoke-correspondence-data.mjs`; Node must resolve `vite` from the repo's `node_modules` (a script outside the repo needs a `file:` import).
Why it mattered: the skill's §5 check "every status value in the data renders; every role renders" otherwise waits for the screens, and a data bug then looks like a screen bug.
How it was caught: wanting to verify step 1 without building a hidden check screen (which would be prototype-only code).
What changed: the script; this entry. Template follow-up: a generic `scripts/smoke-data.mjs <module>` that loops `getThreads`-style accessors against `status.js`, and a line in `spec-to-prototype` §3 to run it after the data step.
Case study: Y — verify the data layer on its own; the screens then only have to be right about layout.

## F-007 · 2026-10-16 · First screenshot of a cold dev server times out; a role switcher as `prototype.roles`
Tags: tooling
What happened: (1) `yarn shot` against a freshly started dev server failed with a 30s navigation timeout: the first request compiles the whole library (8 MB CSS, every component). The second run took 20s for six captures. (2) The Correspondence screens gate content by viewer role (D-41). Rather than a role control inside a screen (prototype-only UI in a product screen is not allowed), the sandbox bar gained a generic **role switcher**: a screen declares `prototype.roles = () => ({ options, value, set })` (as `prototype.records` does for the record picker, D-27), App.vue shows a "Viewing as" select, the choice is kept in the demo session (`settings.role`) and the screen remounts. An interaction script (`scripts/interact-correspondence-list.mjs`, puppeteer-core on the installed Edge) drives segments, the Link to record modal, the role switcher and Reset demo data, since static shots can't show state changes.
Why it mattered: a timeout on a healthy screen looks like a broken screen; and a role switch is the only way to verify D-41 without reading code.
How it was caught: running the documented verification right after `yarn dev`.
What changed: App.vue and `src/prototypes/index.js` (`roles` meta); the interaction script. Template follow-up: `screenshot.mjs` should warm the page once (or use a 90s timeout on the first navigation) and document "run `yarn shot` after the first page load"; `prototype.roles` belongs in `linarc-prototype-base` with a line in the skill's §5 ("every role renders").
Case study: N

## F-008 · 2026-10-16 · `lodash.throttle` default import fails through FormV2's rich-text field; disabled number badge blank in dark
Tags: tooling | design-system
What happened: (1) The first screen to import FormV2 (the Promote panel) went blank with "The requested module …/lodash.throttle/index.js does not provide an export named 'default'". FormV2 registers a rich-text field that imports TextEditorV2, whose colour picker (`vue-color`) does a default import of the CommonJS `lodash.throttle`; Vite serves packages from the sibling repo raw (not pre-bundled), so the import has no default. Same gap as `clamp` (F-036 in the first module). Fixed with an ESM shim, `src/shims/lodash.throttle.js`, aliased in `vite.config.mjs`; self-contained so it does not depend on how `lodash` itself resolves. (2) TabNavigation count badges (StatusIndicator `number`, status `disabled`) rendered as empty circles in dark mode in the thread's right panel; the §5 flag says Figma loses the digit in dark and "code renders it readably", which did not hold here. The thread drops the counts (they added nothing).
Why it mattered: a blank page with one console line looks like a broken screen, and it only appears once a prototype reaches FormV2; the badge issue would have shipped a tab bar with blank circles in dark.
How it was caught: `yarn shot` reporting the page error on every capture; reading the dark capture.
What changed: the shim and alias (template follow-up: add both `clamp` and `lodash.throttle` shims to `linarc-prototype-base`, and the playbook's resolution-gaps list); library follow-up: check StatusIndicator `number` + `disabled` in dark (`surface/*disabled` vs text) before any screen relies on count badges.
Case study: N

## F-009 · 2026-10-16 · Esc inside a dropdown closed the slide-over panel; the rich-text editor enables Send half a second late
Tags: design-system | tooling
What happened: (1) In the compose panel, pressing Esc to close the recipients dropdown (SelectV2 `multiple`) also closed the SlideOverPanel: the panel listened for Esc on its root and the select does not stop the event. Fix in the candidate: Esc is ignored while an `[aria-expanded="true"]` element exists inside the panel, so the dropdown gets its Esc and the next one closes the panel. (2) FormV2's `rich-text` field (TextEditorV2) emits its value debounced (~500 ms), so a Send button gated on the body enables about half a second after typing stops. Accepted as the product's editor behaviour. (3) Test-script lessons: with a panel over a screen there can be two visible buttons with the same label (the composer's Send behind the panel and the panel's Send); pick the last in DOM order, as the click helper already did.
Why it mattered: an Esc that closes the whole panel loses a half-written message; the check and the click disagreeing looked like a UI bug until the second button was found.
How it was caught: the interaction script's Escape step; a check that failed while the following click succeeded.
What changed: `src/candidates/SlideOverPanel/SlideOverPanel.vue` (`onEsc`); proposal doc behaviour line to add at promotion; `scripts/interact-correspondence-rfi.mjs`. Library follow-up: SelectV2 could `stopPropagation` on the Esc that closes its list, which would make every host dialog safe.
Case study: N

## F-010 · 2026-10-16 · The Email app map in Figma: what the library could and couldn't express
Tags: figma | design-system
What happened: the module's map was built on the Documentation file's existing (empty) **Email** page (4084:9896), two sections: Level 1 (01 Email → 02 Thread → 03 Promote panel → 04 RFI Email tab) and Level 2 (05 Sheet → 06 Compose → 07 Secure link page, 390). Reference frames were cloned from the Prequalifications map and retargeted; new content was built from auto-layout frames with every text style and colour, padding, gap and radius bound (audit: 0 unbound outside instances and the annotation layer). Four candidates were drawn as components on the library's `_ ☉ Candidates` page (unpublished). Gaps met: (1) `Side Nav Project` has no Communication › Email rail item, so 01 and 02 select the rail's Communication item while the prototype shows an Email rail; `Top Nav Bar Module=Project` has no Drawings or RFIs tool, so 04 and 05 select nothing (flag for design: the Project module's tool strip and rails). (2) Two look-alike sets: `Tab Navigation` (one tab, key f20ea14…) and `Tab Navigation Bar` (the strip, key 958c3272…); the skill's key list names the single tab, which rendered one lonely tab until swapped. (3) Setting a variant or property re-creates an instance's nested nodes: any list of nested ids taken before the change is stale (as F-053 says); classify first, then mutate by top-level id. (4) New Button, Input Field, Select Menu and Textarea instances arrive with every optional layer on (icons, label, helper, description, actions, button); the keys differ per component (`Show Icon L#…`, `Show Description#…`), so hide by matching keys loosely. The Button set's fallback variant is State=Disabled when a name filter misses. (5) `Top Nav Bar / Sizes` sm shows the Projects module tile; the Company variant with the logomark exists only at desktop size, so 07 carries the module tile (flag). (6) The map's arrows in the reference are not variable-bound (raw colours); the audit skips the annotation layer, as the first module did. (7) The reference "01→02 KPI filter" arrow is the dashed orange state-change arrow, not navigation; copying its paint made three navigation arrows orange until swapped for the "02→03 Review now" stroke.
Why it mattered: the design review happens on this page; wrong rails, blank tabs or default icon layers would read as design decisions.
How it was caught: one screenshot per frame after composition; the binding audit.
What changed: the Email page and `_ ☉ Candidates` page; `prototype.figma` on the five screens; records and backlog links. Template follow-up: correct the Tab Navigation Bar key in `spec-to-prototype` §6 (958c3272602e134ab7bea91a97e9526629cc20a1), add "hide optional layers by key pattern" and "classify instances before mutating them", and note the Button fallback. Library follow-ups for design: Project module rails and tools for Communication › Email, Drawings and RFIs; a Company (logomark) top nav at the sm size.
Case study: Y — clone the reference, retarget by property, and audit bindings; the library's gaps become the design review's agenda.

## F-011 · 2026-10-18 · `yarn shot` assumed Windows; `yarn` itself wasn't on the Mac
Tags: tooling
What happened: on a fresh Mac checkout, `yarn` was not installed and `corepack enable` failed (no write access to `/usr/local/bin`); Yarn 1 ran through `corepack yarn@1.22.22 …`. `scripts/screenshot.mjs` defaulted to the Windows Edge path, so every capture would have failed to launch without `EDGE_PATH`.
Why it mattered: `yarn verify` and `yarn shot` are the done-checks in CLAUDE.md; a setup that can't run them can't verify a screen.
How it was caught: setting the repo up to run, then the first screenshot on macOS.
What changed: `scripts/screenshot.mjs` picks the first installed browser (Edge on Windows; Edge, then Chrome, on macOS). Setup note for the playbook: `sudo corepack enable` once, or `corepack yarn@1.22.22 <script>`. Template follow-up: same change in `linarc-prototype-base`.
Case study: N

## F-012 · 2026-10-18 · `yarn check` runs Yarn's built-in, not the conventions linter
Tags: tooling
What happened: under Yarn 1, `yarn check` is a built-in command (dependency integrity) and wins over the `check` script, so it printed "picomatch is wrong version… Found 6 errors" instead of linting. `yarn verify` was unaffected (it calls the script file directly).
Why it mattered: CLAUDE.md lists `yarn check` as the linter; anyone running it gets unrelated dependency errors and no convention check.
How it was caught: running the linter after the attachments change.
What changed: use `yarn run check` (or `node scripts/check-conventions.mjs`); CLAUDE.md updated. Template follow-up: rename the script (e.g. `lint:conventions`) in `linarc-prototype-base`.
Case study: N

## F-013 · 2026-10-18 · Keys added to the root of `Vue.observable()` are not reactive in Vue 2
Tags: tooling
What happened: the file store kept `id → object URL` in `Vue.observable({})` and added keys with `Vue.set`. After a reload the stored files were read back, but tiles never showed their previews: Vue 2 only notifies for keys added to an object reached through a reactive property, and a computed that read a missing key at the root had no dependency to wake.
Why it mattered: a reply's photo looked lost after any reload.
How it was caught: the attach → send → reload flow test (`after reload tiles []`).
What changed: `src/modules/fileStore.js` nests the map (`Vue.observable({ urls: {} })`) and exposes `fileUrl(id)`. Rule of thumb for session-like modules: never `Vue.set` on an observable's root.
Case study: N

## F-014 · 2026-10-18 · Files attached to a reply vanished once sent; an iframe reports "loaded" for a 404
Tags: tooling | design-system
What happened: (1) The thread and RFI composers passed `attachmentIds` of files picked in the demo to `sendMessage`, but only the static file table resolves ids, so the sent reply showed no files at all. New threads already carried their files inline. (2) In the FileViewer, a PDF that 404s still fired the iframe's `load`, so the stage showed the browser's error page instead of the viewer's error state.
Why it mattered: (1) the demo silently dropped what the user attached; (2) a broken link would look like a blank viewer with no way forward.
How it was caught: (1) reading `sendMessage` while wiring real attachments; (2) the states test with the request intercepted to 404.
What changed: (1) `sendMessage` takes `attachments` and stores them inline (`attachmentIds` still works for static files); (2) FileViewer fetches a PDF before showing it and keeps the error state when the iframe's late `load` arrives. Both in D-45's change.
Case study: N

## F-015 · 2026-10-19 · The rich text editor wasn't the live app's or Figma's; two traps redrawing it
Tags: design-system | figma
What happened: the compose panel's Message field (FormV2 `rich-text` → the library's legacy `TextEditorV2`) showed filled navy icons, undo / redo and a bare select, unlike both the live app and Figma's Text Editor. The library checkout here (3.0.71, `feature/figma-code-connect`) has no newer editor; the live app's version is unknown for now. Redrawing the toolbar to Figma with library Buttons (P-049) hit two traps: (1) real `<button>`s take focus on mouse-down, so keys typed right after a click went to the button and a space toggled Bold again, losing text; (2) `bg-surface-input-default` / `border-border-input-default` are not classes (the config maps `DEFAULT`, so `bg-surface-input`), which left the select white in dark mode.
Why it mattered: reviewers compare the prototype with the live app; an editor that drops what you typed after pressing Bold would fail any test session.
How it was caught: comparing the user's live-app screenshot with Figma and the code; a typing test that clicked Bold mid-sentence; the dark capture.
What changed: P-049 (toolbar and surface to Figma, mouse-down prevented on tools, `todoList` honoured, strikethrough; FormV2 `props.toolbar`); the compose panel asks for Figma's tool set. Follow-up: bring in the live app's editor when its library version is known, then recheck parity. Rule of thumb: for a `DEFAULT` token, the class has no `-default` suffix; check `tailwind.config.js`, not the CSS variable name.
Case study: N

## F-016 · 2026-10-19 · InputV2 never shows an `errorMessage` set by the page
Tags: design-system
What happened: the compose panel's *Add by email* passed `state="error"` and `error-message` for an invalid address, but InputV2 only shows `errorMessage` when its own Vuelidate rules fail (`isInvalid` = `$v.$error` for the default variant), so the message never appeared, and `state="error"` colours the helper line only, not the border. Found while realigning the row (the Add button was Button medium 32px next to InputV2 large 40px, aligned to the bottom of the label stack).
Why it mattered: an invalid address silently did nothing.
How it was caught: the error-state screenshot after the alignment fix.
What changed: the panel passes the message as `helper-text` with `state="error"` (shown in the error colour); the row is heading + explanation above a label-less InputV2 (`id` tied to the heading's `<label>`) and Button large, aligned at the top. Library follow-up: InputV2 should show `errorMessage` and an error border whenever `state="error"`, as Figma's Input Field State=Error does.
Case study: N

## F-017 · 2026-10-19 · The editor's emoji, link and table pickers opened behind the compose panel
Tags: design-system
What happened: TextEditorV2 opens its emoji picker, link dialog and table dialog with the legacy `Modal`, mounted on `<body>` at `z-50`. The SlideOverPanel candidate sat at `z-index: 60`, so inside the compose panel the pickers opened behind it (only their left edge showed, under the backdrop). Visible once P-049 put the emoji and table tools in the compose panel's toolbar.
Why it mattered: the tools looked broken; a picker behind a backdrop can't be used or closed.
How it was caught: the user's screenshot.
What changed: SlideOverPanel moves to `z-index: 40` (above the page, whose highest layer is AppLayout's header at z-10; below the legacy Modal, ModalV2 at 9999, dropdowns and tooltips at 2000+, and the FileViewer at 70). Proposal doc's Behaviour line records the layer. Checked: emoji picker and Create Table on top and usable from the drawing's compose panel. Library follow-up: the overlay layers have no scale (z-50, 2000, 9999, 10000 and 10003 in different components); a z-index token scale would stop this recurring.
Case study: N

## F-018 · 2026-10-19 · RecipientField: two traps in the parts it reuses
Tags: design-system
What happened: (1) MemberCardV2 paints itself selected (blue fill, `#2B76E780`) whenever `index === selectedMemberIndex`; both props default to undefined, so a card placed alone (the chip's *View contact*) always looked selected. (2) Chip and StatusChip Type=Avatar took a photo URL only, while Figma nests a 16px Avatar with initials, and code Avatar had no xs; every recipient without a photo would have had no avatar.
Why it mattered: a contact card that looks like a selection, and chips missing the avatar the design shows.
How it was caught: the View contact screenshot; reading the chip anatomy in Figma before building.
What changed: the candidate passes `:index="0" :selected-member-index="-1"`; P-050 adds Avatar xs, `avatarInitials` on Chip / StatusChip, and an avatar on SelectV2ListItem detailed rows. Library follow-up: MemberCardV2 should treat an undefined selection as none, and its hardcoded colours need tokens (light avatar band in dark).
Case study: N

## F-019 · 2026-10-20 · Tab count badges were empty circles in dark mode
Tags: design-system
What happened: TabNavigation's default count badge (StatusIndicator number, subtle `disabled`) drew its digit in `text-on-surface-default`, which is #131313 in both themes, on `surface-warning-neutral-subtle` (#ffffff1a in dark). In dark the digit disappeared.
Why it mattered: every tab count in dark (the RFI's Q&A and Watchers, any screen using `count`) read as an empty circle.
How it was caught: the dark-mode screenshot of the rebuilt RFI at 390 and 1440.
What changed: P-051, the subtle disabled badge's text is `text-text-default` (unchanged in light). Flagged for design to confirm the Figma variable.
Case study: N

## F-020 · 2026-10-20 · Session patches replace arrays; a scripted list edit can delete instead of insert
Tags: process
What happened: (1) RFI Q&A steps, workflow steps and activity live in `session.patches[id]`, which is a shallow merge: writing `qa` replaces the whole array, so every action reads the current record and writes the full list. (2) While splicing the new RFI records into `records.js` with a script, the slice assignment ran without the new block and removed 49 lines (the RFIs and the end of DRAWINGS); caught at once by `git diff --stat` and restored from HEAD before re-splicing.
Why it mattered: (1) appending to a patched array in place would not be reactive and would drop earlier demo changes; (2) a silent deletion in mock data breaks every screen.
How it was caught: (1) by design; (2) printing the lines around the edit.
What changed: `rfi.js` writes whole arrays through `patchRecord`; large data edits are written to a scratch file and spliced with asserted line anchors.
Case study: N

## F-021 · 2026-10-21 · Two traps adding avatar colours and photos
Tags: design-system, figma
What happened: (1) The obvious palettes failed contrast: white initials (`text/default-invert`, white in both themes) on the chart colours turn unreadable in dark, where the charts are pastel; the accent palette is mid-tone in both themes. Only `text/on-surface/neutral` (white → #131313) works with the charts. (2) Figma `generate_image` with a `nodeId` didn't fill the target: it created new frames on the file's first page (the Thumbnail cover), returning their ids.
Why it mattered: (1) illegible initials in one theme; (2) generated images left on the cover page.
How it was caught: (1) computing contrast for every pair in both themes before choosing; (2) checking the returned node ids' page.
What changed: (1) Avatar uses charts + on-surface/neutral, minus teal (3.7:1) and red/grey by meaning (P-052); (2) the fills were copied into the slots by image hash and the stray frames removed. Generated photos are face-cropped (prototype files cropped with `sips`; Figma fills with an image transform) so faces read at 24px.

## F-022 · 2026-10-21 · Library work left uncommitted on another machine broke the build here
Tags: setup, process
What happened: the linarc-email commits of 2026-10-19 to 2026-10-21 were pushed from the Mac, but the library changes they use (P-048 to P-052, including the new `AttachmentThumbnail`) stayed uncommitted in the Mac's `../linarc-design-components`. After `git pull` on Windows, `yarn verify` failed: `Could not load …/componentsV2/AttachmentThumbnail/AttachmentThumbnail.vue`. Both library copies sat on the same commit (`30871507e`) with their own uncommitted work: 143 files on Windows (P-001 to P-047), the same plus 15 more on the Mac.
Why it mattered: this repo builds from the sibling library's working tree, so a pull is only complete when the library work it depends on travels with it. A zip of the folder is the only copy of that work until it is committed.
How it was caught: `yarn verify` after the pull.
What changed: the Mac folder was zipped and compared three ways (zip, Windows copy, shared HEAD, line endings ignored); the zip turned out to be a strict superset. The library now has the branch `feature/proto-linarc-email` with two commits: P-001 to P-047 as they were on Windows, then P-048 to P-052 from the zip. From now on, library changes are committed on that branch (and pushed) in the same sitting as the linarc-email commit that needs them.
Case study: N

## F-023 · 2026-10-22 · Figma nav icons: selected colour hard-coded, strokes mixed after an icon swap
Tags: figma, design-system
What happened: in the design system file (Navigation Bar page), switching a tool to Selected in `Top Nav Modules` gave it orange whatever the module (Document › RFI showed orange, with one orange stroke and three grey). `Navbar Tools Icon` has one `State=Selected` variant that colours its placeholder icon (`folder`, 1 vector) by overriding that vector to `border/accent/orange`; there is no module property, so each module's pre-selected tool had been hand-recoloured. Figma carries a variant's vector override across an icon swap only to layers whose name and position match, so an icon with more vectors gets the colour on its first layer only. The same pattern (state colour = override on a swappable icon's vectors) is in `Side Nav Icons` (selector bar hard-coded orange), `Top Nav Icons`, `Navbar Quick Links Icons`, the Mega Menu `Menu List`, and the Title Bar status icons.
Why it mattered: the top nav showed the wrong module colour and two-tone icons; in dark mode `icon/accent/*` and `border/accent/*` differ (green #4ade80 vs #22c55e, orange #fb923c vs #f97316), so mixed bindings were visible there too.
How it was caught: a designer switching RFI to Selected in Top Nav Modules › Document.
What changed: instances repaired, no structural change (as decided): Top Nav Modules 12 items / 31 layers (RFI now blue; Create in 9 modules, MPP Analytics and Admin Company back to `border/subtle`), Nav Bar 6 items / 16 layers, Mega Menu 17 rows unified to their section's `border/accent/*`; side nav module sets and Top Nav Bar were already consistent. Verified: 325 nav icons, none mixed; every selected tool uses its module accent. The code (`TopNavBar` `selectedColor`, `SideNavV2` `selectorColor`) colours the whole icon through `currentColor` and is not affected. Open for design: the component defaults are still orange and still recolour by vector override, so the next swap can re-break it (the durable fix is a `Module` variable collection plus an icon colour variable set by mode); Mega Menu sections mix `icon/accent` and `border/accent` rows (Project: 9 vs 4); Document has two tools in Selected (Plans, RFI). A mode-based permanent fix (two Figma-only variable collections, icon masters rebound to one icon variable) was applied the same day and reverted at the user's request after review: not the kind of fix wanted. The revert is exact except about 5 Mega Menu rows whose original accent token (icon/accent vs border/accent) was not recorded (grey: Admin and Resources & Analytics at md/sm; one green row); same colour in light, slightly different in dark. Lesson: snapshot every binding a script will change before changing it.
Case study: N

## F-024 · 2026-10-26 · A second product proposal arrived in the same shape as the first: markers, no screens, a catalog beyond the app's data
Tags: ai-workflow, process
What happened: the Unified Notifications proposal (`docs/notifications/source/`) carried `[file:N]` and `[cite:N]` markers from its generator, no screen inventory, product-stage metrics only, and an event catalog (pay applications, contracts, safety, critical path) with no record or screen in this app, so its cards would have been dead links. It also renamed Notifications to "Attention Center" and gave Critical no colour rule, both of which collide with standing rules (D-40's naming precedent; red reserved for failed states).
Why it mattered: the `spec-to-prototype` skill reads `docs/<module>/` (plan, spec, status model, screens); building from the proposal directly would have repeated F-003's rework, and the catalog question decides what data the module derives from.
How it was caught: the review pass before building (plan file), checking the proposal against `4-decisions.md`, the shell (`AppShell.vue` turns the bell on and nothing handles it), the library and the Figma component map (Notification Item `40021136:37768` and Notification Bar `363:652` exist in Figma with no code).
What changed: `docs/notifications/` created from the proposal (00-plan, spec with "shown vs assumed" per section, status-model, screens; markers stripped in `source/`); D-52 to D-55; the prototype catalog limited to events whose target screens exist, with one seeded Critical and the rest listed as product catalog; the two Figma-only components routed to library work (not candidates). The `spec-to-prototype` skill's §0 could gain a line: "a proposal's event catalog must map to records the app has; list the rest, don't seed dead cards".
Case study: Y: the second time a generated proposal needed the same four-file distillation; the distillation, not the proposal, is the build input.

## F-025 · 2026-10-26 · Shell surfaces: a prop name collided with a computed, the phone had no bell, a simulated event would have erased a draft
Tags: tooling, design-system, process
What happened: (1) `AppShell` already had a computed `rail` (the rail items), so a new `rail` prop for the rail-less Notifications screens produced "computed property already defined as a prop" on every screen; renamed `railMode`. (2) In hamburger mode the top nav replaces the account rail with the overflow drawer, and the sandbox overrides that drawer's actions (`overflowWithSettings`), which drops the library's default *Notifications* row: a phone had no way to the bell. (3) The sandbox's *Simulate inbound email* remounts the screen after receipt (`mailCount`), which the new *Simulate event* copied; a Critical arriving while composing would have wiped the draft the banner is meant to preserve. (4) The library's Notification Bar lays its message and icons on one row; at 390 the two action buttons squeezed the message to one word per line.
Why it mattered: (1) console errors fail the interaction scripts; (2) the proposal requires persistent mobile access; (3) spec §7's first promise; (4) the banner is a phone surface.
How it was caught: `interact-notifications-drawer.mjs` (console errors; the 390 pass), reading the banner screenshot.
What changed: `railMode` prop; a *Notifications* action in `sandbox.js` (AppShell handles `account-click` id `notifications` from both the rail and the drawer); `onFired` in App.vue never remounts (the bell, banner and drawer derive from the session); NotificationBar wraps its actions onto a second row below 640px (P-055 notes it). Rule for the playbook: a sandbox trigger that stands for a platform event must never remount the screen.
Case study: N

## F-026 · 2026-10-26 · Interaction scripts on grids and selects: text collisions, SVG checkboxes, read-only triggers, the write line's slot
Tags: tooling, process
What happened: (1) `clickText('Needs action')` hit a row's status chip instead of the view segment once rows with that status were on screen (the last visible match wins). (2) The DataGrid draws row checkboxes as SVG inside the sequence cell and only on hover / when any row is checked; there is no `input[type=checkbox]`, and the header's select-all is a custom element. (3) A SelectV2 with search off has a read-only input; clicking the input alone doesn't open it, the trigger wrapping it does. (4) `LoadStatus` renders nothing after a successful write unless the screen passes the done wording in its default slot (the announcer says it aloud, the line shows what the screen gives it). (5) A segment's filter is applied asynchronously; selecting rows right after the click took the unfiltered rows.
Why it mattered: four false failures and one real gap (no visible "Saved") before the scripts went green.
How it was caught: `interact-notifications-list.mjs` and `interact-notifications-prefs.mjs`.
What changed: scripts click segments inside the control's accessible group (`[aria-label="View"]` / `"Scope"`), select rows through `.dg-list-row .dg-list-cell--seq`, open selects by trying the input then its ancestors until an option is visible, and wait for the summary before selecting; the preferences screen passes *Saved* in the LoadStatus slot. For `3-verification.md`: a text-click helper must scope to a container whenever the words also appear in data.
Case study: N

## F-027 · 2026-10-26 · Figma map for Notifications: variant names, nested ids and what the Notification Item can't hold
Tags: figma, design-system
What happened: (1) Status Chip has no `Style=Solid`: its styles are `Strong` / `Subtle`, so a lookup for a solid Critical chip fell back to the set's default (a green Success chip) until the variant names were read. The code's `toneToChipStatus` names (`warning-medium`) and the Figma variant names (`Warning-Medium, Style=Strong`) differ by convention only. (2) Hiding a Button's icon with `setProperties` removes the nested icon instance, so a list of instances collected before the loop held stale ids and the script threw mid-way; the retry collected top-level instance ids first and re-fetched each (as F-010 noted for `getMainComponentAsync`). (3) Figma's Notification Item has no meta or actions slot: the card's severity chip, timing, routing, reason and buttons sit in rows under the instance inside a column that repeats the row's tint and left rule, which is what the code's `meta` / `actions` slots render inside the row. (4) Figma's Notification Bar has no actions slot and a nowrap label; the banner's two buttons sit over the bar and the label was shortened to clear them.
Why it mattered: a wrong chip colour on the one Critical card would have misled the review; the Figma components need the slots the code already has.
How it was caught: the frame screenshots after composition; the error message's node id.
What changed: variants chosen from the set's own names; the fix script iterates by id; for design: add `Meta` and `Actions` slots to Notification Item and an `Actions` slot plus wrapping to Notification Bar (P-054, P-055 notes), so the map's cards can be pure instances. Page: [Notifications](https://www.figma.com/design/9ANM41f3QwNjt27Sl08i8O/Documentation?node-id=4187-3492).
Case study: N

## F-028 · 2026-10-26 · A secondary outline button disappears on the primary surface
Tags: design-system
What happened: the Critical banner (NotificationBar, P-055, `surface/primary/default`) carried Acknowledge as a secondary outline button: `border/secondary` and `text/secondary` are the primary blue, so the button blended into the bar. The library Button has no on-primary (inverse) scheme; only the secondary solid variant (container surface, default text) reads on that bar.
Why it mattered: the banner's first action was invisible in a review.
How it was caught: the user, in review.
What changed: both banner buttons are secondary solid (app and Figma frame 02). For the library: a Button `colorScheme` for primary surfaces (inverse outline / text), or a Notification Bar actions slot drawn by design, is the durable fix (P-055 notes).
Case study: N

## F-029 · 2026-10-27 · A slide-over panel covered the sandbox bar, and the demo steps had not been run as written
Tags: prototype-setup, process
What happened: SlideOverPanel is a fixed full-viewport overlay, so an open compose panel or the Notifications drawer covered the sandbox bar: *Simulate event* could not be clicked while composing, which is exactly what the Critical-arrival demo step asks for. The step also said "type a line in the message" without naming a recipient, so *Send* stayed disabled and a presenter who closed the panel lost the draft. The three interaction scripts verify behaviour, not the demo guide's wording.
Why it mattered: the demo could not be run from the guide; the user hit both in the first rehearsal.
How it was caught: the user, rehearsing Part B of `docs/notifications/overview-and-demo.md`.
What changed: App.vue publishes the bar's height as `--sandbox-offset` on `<html>` (observed, since the bar wraps on a phone) and SlideOverPanel starts under it (`top: var(--sandbox-offset, 0px)`; 0 in the product, so the candidate is unchanged there). The RFI card's *Open step* now lands on the Workflow tab (`#RFI-142/workflow`; the screen reads the tab after the slash, as spec §2 promised). `scripts/demo-notifications-walkthrough.mjs` runs every step of the guide as written and asserts each "See"; the guide, spec §12, the plan and the status model were corrected where the copy they quoted was not what the card renders (the card says *Waiting on Kenji Takahashi* and *Acknowledge by 11:45 · then Carlos Reyes is told*; *You asked for this* shows only for an item with no eligible owner; the cover preview says *Not covered: 2 (Alex Morgan is not a participant of this Confidential thread)*).
Case study: Y. Lesson for the playbook: a demo guide is a test script; run it as written (a walkthrough script per guide) before handing it over, and quote copy from the rendered card, not from the spec.

## F-030 · 2026-10-27 · A panel mounted already open never said it had opened, so the drawer stayed empty
Tags: prototype-setup
What happened: the Notifications drawer loads its cards on the panel's `opened` event (the end of the enter transition). When the drawer was still open while the screen remounted (the sandbox role switch, which keeps `ui.drawerOpen`), the panel rendered open at mount with no enter transition, `opened` never fired, and the drawer showed its tab counts over an empty body: no cards, no empty state, no skeleton.
Why it mattered: a presenter who switches role with the drawer open gets a blank drawer and no hint why.
How it was caught: `scripts/demo-notifications-walkthrough.mjs`, step 21 (Esc had closed the card's menu, not the drawer, before the role switch).
What changed: SlideOverPanel's transition has `appear`, so a panel mounted open animates in and emits `opened` like any other open. The candidate proposal notes it.
Case study: N

## F-031 · 2026-10-27 · Cover dates showed a day early
Tags: prototype-setup
What happened: the preferences screen formatted the cover dates with `new Date('2026-10-16')`, which is UTC midnight and reads as 15 Oct in any time zone west of Greenwich; the default cover "from today" showed yesterday.
Why it mattered: the preview sentence contradicted the date inputs beside it.
How it was caught: the walkthrough printed the preview (*from 15 Oct to 29 Oct* on a 16 Oct demo clock).
What changed: a date-only value is parsed as local midnight before formatting. The same rule applies anywhere a `YYYY-MM-DD` input value is displayed.
Case study: N

## F-032 · 2026-10-28 · A select's list closed as soon as a script opened it
Tags: prototype-setup
What happened: `interact-correspondence-thread.mjs` opened the sandbox's *Viewing as* select after typing into the new composer and found no options: SelectV2 closes its list on any scroll (a capture-phase listener, so a scroll inside any element counts), and `input.focus()` on an off-screen select scrolls it into view, which closed the list the same click had opened. With the old textarea the select happened to be on screen.
Why it mattered: two passing scripts failed after the composer change with no product bug behind them.
How it was caught: a debug copy of the script dumped the list state right after the click: focused input, no items.
What changed: the scripts' `openSelect` scrolls the select into view, waits for that scroll to settle, then focuses and clicks. Any script that opens a SelectV2 should do the same.
Case study: N

## F-033 · 2026-10-28 · The search box of a picker could not be a combobox

Symptom: the SmartPicker candidate (D-61) uses InputV2 as its search box. The list under it is a `listbox` with an active row, so the input must carry `role="combobox"`, `aria-expanded`, `aria-controls` and `aria-activedescendant`; otherwise a screen reader hears a plain text field and never the active result. InputV2 puts `$attrs` on its root `div`, so there was no way to reach the native `<input>`.
How it was caught: the probe script asserted `input[role="combobox"]` inside the dialog.
What changed: InputV2 gained an additive `inputAttrs` object prop, bound on the native input before the component's own bindings (P-058, `feature/proto-linarc-email`). RecipientField draws its own input and did not need it; any future typeahead on InputV2 does.
Case study: Y (a design-system input that hides its native element from ARIA is a common gap; one object prop closes it without touching Figma).

## F-034 · 2026-10-28 · ModalV2 and InputV2 had drifted from the Figma Modal and Input Field

Symptom: the first SmartPicker modal looked tight at the top, had no close button, was too narrow, and its search icon floated 16px from the placeholder. The host code used ModalV2 and InputV2 as they are.
How it was caught: design review of the screenshots; then measured in Figma with a read-only script over Modal `40011190:10219`, Modal Components Title Bar / Content Slot / Bottom Bar and Input Field Type=Search Bar.
What changed: ModalV2's title bar padding (8 → 16 vertical), body padding (16 → 20 horizontal), Close button (now on by default, as Figma's Show Close; its aria-label was the id string `modal-v2-N-close`), and a `size` prop (sm 486 = Figma, md 640, lg 800 proposed on `_ ☉ Candidates`); InputV2's icon-to-text gap (16 → 8, Figma's Input row gap). P-059, P-060. Every existing modal gains the close button.
Case study: Y (a component that "matches Figma" by token names can still miss its spacing; measure the frame before reviewing a screen that uses it, and keep one read-only measuring script around).

## F-035 · 2026-10-28 · A hidden file input gave the RFI and thread screens a second, page-level scrollbar

Symptom: on the RFI's Email tab (and the thread screen) the page itself scrolled by about 400px on top of the content and Activity scrollports: the top nav slid away, and three scrollbars showed at once.
How it was caught: design review (screenshot); then a probe that hid body children one by one and compared `documentElement.scrollHeight`: the only element below the viewport that escaped every `overflow` box was the composer's `<input type="file" class="sr-only">`.
Why: `sr-only` is `position: absolute`. With no positioned ancestor its containing block is the document, so no scroll box between it and the page clips it; it sat at its static position below the composer, 400px past the viewport, and stretched the document. Same mechanism as the sr-only label that widened a page earlier (F-064).
What changed: `MessageTools`' tool row is `relative`, so the input is positioned inside the composer and scrolls with it. Rule added to `5-ui-patterns.md` §2: anything `absolute` inside a scroll area needs a positioned wrapper. AppLayout's scrollport is unchanged (making it `relative` would move the containing block of every consumer's absolute descendants; a library change for later, if it recurs).
Case study: Y (a screen can own three scrollports and still scroll the page; check `documentElement.scrollHeight === innerHeight` in the probes).

## F-036 · 2026-10-28 · The compose UI and flow were built and revised without being drawn in Figma

Symptom: the user found the compose email UI and flow (the thread composer's tool row and chips, the Attach link / cloud drive / record pickers, Discard, Save draft, the lg compose panel with its full-screen toggle) missing from the Documentation file: the Email page still drew the 2026-10-16 composer (Textarea, *Attach files*, Send) on 02, 04, 06 and 09, and no frame showed a picker or the panel from the Email screen or an RFI.
How it was caught: design review of the Figma file against the running prototype.
Why: D-58 to D-62 (2026-10-28) changed the composer four times in one day (tool row, SmartPicker, modal sizes, Linarc Drive first) and each change was verified in the browser and the scripts, with the Figma update treated as a later step; frames cloned from 02 (04, 09) kept the old composer because nobody searched the page for it.
What changed: the composers on 02, 04, 06 and 09 redrawn as the D-58 composition; a fourth section, Level 4 · Compose (15 Email › Compose, 16 full screen, 22 RFI › Email tab › Compose, 17 composer states, 18 Attach link, 19 Choose from cloud drive, 20 Attach a record, 21 Discard this draft?), with hotspots, leaders and pills; the Level 2 Send hotspot moved with the button. Rule: the Figma update is part of the change, not a follow-up (`CLAUDE.md`, `3-verification.md` § Figma follows the change); when a frame changes, search the page for clones of the old state. Two library gaps flagged for design: the Text Editor has no one-line / trimmed variant (P-056, P-057; drawn by hiding tools inside the instance), and ☉ Icons has no `file-box` (the record tool and chip use `file-text`).
Case study: Y (four code revisions in a day with a Figma step "later" is how an app map falls behind; a search for the old copy across the page catches the clones).


## F-037 · 2026-10-29 · The Input Field and Select Menu drifted by state, size and type, and production disabled Select icons were invisible

Symptom: the user saw spacing and icon inconsistencies in the Figma Input Field (33113:20532) and Select Menu (33214:3536) and asked for a normalised, documented form-control system.
How it was caught: a read-only measuring script over every variant (geometry, bindings, property refs), not screenshots.
- Icons changed size with state (lg Default 16, Filled 24), so text moved 40 → 48.
- Every sm shell was 32 with 8 + 24 + 8 inside.
- Currency had a gap −40 wrapper and 36px shells inside 32.
- Show Icon L and Show Currency Icon were bound to whole frames.
- Swap refs existed only in some states.
- A hidden label left a gap.
- Disabled Select icons used `border/inactive` on `surface/input/disabled`, both zinc-100, so they could not be seen.
- The Select description held escaped markup and two contradictory Tags specs.
What changed:
- Both sets were cloned to `_ ☉ Proposal — Form Controls (2026-10-29)` and normalised: shells 32 / 40 with content centred, inset 12 (the user's choice on the comparison board, for fields and option rows), icons 16 / 20, gap 8, focus ring 3, helper rows that wrap, and every binding restored.
- Five boards: inset comparison, before/after, QA matrix, proposed additions, acceptance.
- An assertion script passes every check.
- Production is untouched until Phase 2.
- Dev spec: `linarc-design-components/PRPs/figma/form-controls-spec.2026-10-29.md`, which also covers code drift: SelectV2 40 / 48 against Figma's 32 / 40, InputV2 sm text 12/16, 2px error border, and SelectV2's disabled class `border-border-border-input-disabled`.
Case study: Y (on a library component, measure every variant with a script and assert on the result; the same node can be right in one state and wrong in four others, and an invisible-icon defect looks like "no icon" in a screenshot).
Follow-up (same day): applied in place to the production Input Field, Select Menu and Select Menu Item after the user saved a named version. Decisions:
- Multi-Select grows to 4 rows, then scrolls.
- Disabled border is code's `border/input/disabled`.
- Option rows get inset 12 and sm icons 16.
- New states: Select Error / Read-only / Show Required / helper row, Input Read-only, and Phone Focused / Success / Disabled.
Code Connect updated (P-061); the library is not published yet. Two new lessons:
- Variants cloned inside a set lost their property bindings, so copy the refs back by layer path and assert on them.
- Paints built with `setBoundVariableForPaint` on a placeholder colour keep that colour as the stored fallback, which screenshots render. Set the base colour to the resolved value.

Follow-up (2026-10-31): the Vue components now follow Figma too (library P-067, linarc-email D-64).
- InputV2, SelectV2, SelectV2ListItem and FormV2 SelectField / DateField draw the new geometry.
- The app's form selects are `large`.
- Measured in the running app:
  - Fields: InputV2 40, SelectV2 large 40 and small 32; inset 12; text starts at 13 (12 + the 1px border); value 14/20; trigger icons 16 / 20; 1px border.
  - The Simulate inbound modal's selects line up with its Subject input.
- PhoneInput and DatePicker (legacy V1) are still to do. The app doesn't use either.

## F-038 · 2026-10-29 · Text buttons gave no hover feedback, and the Figma Notification Item still drew the old action

Symptom: the user saw no hover feedback on the notification cards' text buttons (More, Acknowledge, Open step) and found the Figma Notification Item and its documentation unlike the app.
How it was caught:
- Design review.
- A puppeteer probe hovered each card button and read the computed style. The background stayed transparent, and the secondary label went from #2b2e33 to #202226, a change no one can see.
- The Figma Notification Item (40021136:37768) still drew one medium solid primary View Item, indented 32px, and its description said it had no code counterpart.
- The app has drawn card actions as small text buttons, right-aligned under the content, since D-56 (2026-10-26). The library's default action was also still the solid button.
What changed (D-63, library P-062):
- Button `variant="text"` shows `surface/subtle` on hover and press, and the Figma Button Type=Text Hover / Active variants draw it.
- The Figma Notification Item has an Actions row matching the app (Secondary Actions slot, then an exposed Primary Action text button, right-aligned), plus a Meta slot and a rewritten description.
- NotificationItem's default action is a small primary text button, right-aligned. Its README, stories and Code Connect are updated.
- The NotificationBar Code Connect waiver now parses.
- The drawer's *snoozed* line is described as the *Show* text button it is.
Case study: Y (a pattern decided in the app, D-56, stays half done until the library default and the Figma component follow; and a hover state that only changes text colour needs measuring, since a screenshot can't show it).

## F-039 · 2026-11-04 · A DataGrid custom view wiped the hidden filter columns, and the first pane tokens were the wrong blue

Tags: design-system | tooling
What happened:
- The Email screen's Reading view is registered through DataGrid `customViews`. Switching to it from List, then back, showed every hidden filter-only column (View, Object type, Record, Company, Last activity within) in the grid: `onStandardViewClick` calls `columnModel.resetVisibility()` for any switch that is not grid ⇆ list or gantt / lookahead, and `resetVisibility` turns every `invisible` column on.
- The selected row of the new list and the chosen view in the pane were first painted with `surface/primary/subtle`, which is #60a5fa (a mid blue), not a tint: the row read as a pressed button.
- `yarn shot` and the interaction scripts failed to launch Edge again (F-041 pattern); Chrome through `EDGE_PATH` worked.
Why it mattered: a view that leaks hidden columns breaks the screen it was added to; a saturated selection colour contradicts "colour means act here" (D-17).
How it was caught: the view's interaction script (`scripts/interact-correspondence-reading.mjs`) asserts the list header after a round trip; the 1440 screenshot showed the blue row.
What changed:
- Library P-068: a switch to or from a `customViews` entry gets the gantt / lookahead exception (same ColumnModel, no visibility reset).
- The selected row and the chosen view use `surface/datatable/row-active` (the grid's active-row tint, #eff6ff / #282e38) and hover `surface/datatable/row-hover`; the candidate docs and the pane follow.
- The reading-view script runs with `EDGE_PATH` pointing at Chrome; nothing to change in the scripts.
Case study: Y: a token's name says "subtle" but its value decides; check the value in `tokens.css` before using a tint, and give every custom DataGrid view a round-trip assertion.

## F-040 · 2026-11-04 · `vercel link --yes` appended duplicate ignore rules that would re-hide `.env.example`

Tags: tooling | hosting
What happened:
- First deploy of this repo (D-09): no `.vercel/` link existed, so `vercel link --yes` created the project `linarc-email` under the team non-interactively. It also appended `.vercel` and `.env*` to `.gitignore` (already covered by `.vercel/`, `.env` and `.env.*` at the top) and wrote `.env.local` with a `VERCEL_OIDC_TOKEN`.
- The appended `.env*` comes after `!.env.example`, so it would have ignored the example file again.
Why it mattered: a template file silently dropping out of the repo on the next add; the token file must never be committed (F-001).
How it was caught: `git status` after the link showed `.gitignore` modified; the diff was read before `yarn deploy`.
What changed: the `.gitignore` edit was reverted (`git checkout -- .gitignore`); `.env.local` stays, ignored by the existing `.env.*` rule. Production URL: https://linarc-email.vercel.app (200 anonymously; the new build's Reading view is in the bundle).
Case study: Y: after any CLI "link" or "init", diff `.gitignore` before trusting it.

## F-041 · 2026-11-04 · The Email demo guide drifted because nothing ran it as written

Tags: process | docs
What happened:
- The Email guide (`docs/correspondence/demo-guide.md`) had no walkthrough script, unlike the Notifications guide (80/80). Writing one (`scripts/demo-correspondence-walkthrough.mjs`) found six stale or wrong steps: step 9 quoted reset counts (All 12) although Act 1 has already sent a thread (All 13); "Dave Miller's row" is Marcus Vance's row once his portal reply lands (the list shows the last sender); step 5 promised an RFI-143.pdf chip and "a line under the chips" that exist only on the RFI compose and as the ⓘ tooltip; step 10 said *Open* (a table action) where the default Reading pane offers *Open thread*; step 16's *Link to record* is a table row action the Reading pane does not have; §9's bell count was 1, not 2 (Kenji's answer, 2026-10-28).
- Three selector facts the script needed and the per-screen scripts never did: *Reset demo data* renders only once the session changed; the receipt's *Open* is an `<a>` in the sandbox bar, not a button; the inbound modal's SelectV2 labels are not `<label>` elements (found by current value), and typing into one appends to the shown value instead of filtering.
- The thread of Act 1 and Act 2b's revision email both count in the table total (15 threads at step 16), so the guide states where totals come from.
Why it mattered: a presenter reading counts and button names that the screen does not show loses the room.
How it was caught: the review question "is the guide up to date?"; the script then failed exactly on the stale steps.
What changed: the guide's steps 2, 5, 8, 9, 10, 12, 14, 15, 16, 17, §5, §8 and §9; the walkthrough (87 checks, exit 0) listed in §2 and §8.
Case study: Y: a demo guide is a test script (memory note); write the walkthrough with the guide, and quote counts at the step's point in the flow, never at reset.

## F-042 · 2026-11-06 · Cost impact was a list-only, seed-only field; the thread never showed it
Tags: docs | figma
What happened: Explaining the status model showed that `estimatedCostImpact` appeared only as the Email screen's column. The thread screen (where the PM reads the message that raised the cost) had nowhere for it, the RFI's cost is a separate record field seeded by hand to agree, and no decision had placed cost on the thread; `spec.md` §3 only said who may see it. While drawing the change, the 02 · Email thread frame still carried the forward-address line removed from the screen on 2026-10-27.
Why it mattered: A number on the list that the detail does not repeat reads as a bug in review, and a field with no placement decision gets dropped quietly in the next redesign.
How it was caught: The question "where does cost impact come from and why isn't it on the details?".
What changed: Code: `costImpactText` in `view.js` shared by the list column, the thread title bar and the Reading pane header (D-66). Docs: `spec.md` §3, §6.0, Q-15; `screens.md`; the thread record. Figma: the text group after the Status chip on 02 · Email thread and 05 · Email — Reading pane. The stale forward-address line is left for design to remove.
Case study: Y: when a field is role-gated in the visibility table, record where it shows on each screen, not only who sees it.

## F-043 · 2026-11-06 · A sticky reply footer: Chrome keeps it inside the scroller's content box, and a component root hides it

Tags: css | tooling
What happened:
- The composer's chips and tool row were made `position: sticky; bottom: 0` so Send and the attachments stay in view (D-67). First try: nothing stuck. A sticky element sticks within its parent box, and the composer's root (a short flex column) was that parent: it was never taller than the viewport, so there was nothing to stick against.
- Second try: the composer's root became `display: contents` (Tailwind `contents`), so its two parts are children of the host's tall column. Now the footer stuck, 20px short of the scroller's bottom edge, with the thread showing through the gap: Chrome keeps a sticky element inside the scroll container's *content* box, so the scroller's 20px padding stayed visible under it. Negative margins did nothing (sticky ignores the margin box here).
- The DataGrid's row checkboxes render only on hover or when checked (`showCheckbox`): a script checks a row by clicking its sequence cell (`.dg-list-cell--seq`), not an `input`. Every deleted row also carries a *Restore* action, so a script that clicks "the last visible Restore" restores the wrong thread; the toolbar's button has to be addressed through `.dg-toolbar--selection`.
Why it mattered: the whole point of the footer is that it sits on the edge; a 20px band of scrolling text under it looks broken.
How it was caught: `getBoundingClientRect()` of the footer against its scroll container in a puppeteer check (now `interact-correspondence-mail.mjs`, "sticks flush").
What changed: Composer.vue's root is `contents`; hosts pass `footerClass` with `-bottom-space-20 pb-space-20` (the scroller's padding as the sticky offset) and their side bleed; `scripts/interact-correspondence-mail.mjs` asserts the footer's bottom equals the scroller's.
Case study: Y: a sticky element needs a tall parent and an offset equal to the scroller's padding; measure it, don't eyeball it.

## F-044 · 2026-11-06 · The grid toolbars' tooltips were the browser's, and `title` doubled as the test hook

Tags: design-system | tooling
What happened:
- Every icon button in the DataGrid toolbars (Search, Filter, Group, the view switcher, Print, Download, View Settings, the selection toolbar's Delete) named itself with a native `title`: the browser's slow grey tooltip, not the design system's black Tooltip (Figma Tooltip, 200ms). The prototype's own icon buttons (MessageTools) already used the Tooltip component, so the Email screen showed two kinds.
- The interaction scripts selected those buttons by `button[title="…"]`, so removing `title` broke the selectors; `aria-label` now carries the name and the scripts select on it.
- Vite served the patched `DataGridToolbar.vue` only after the file was touched again: the first edit through the Python patch did not wake the watcher for that one file although the sibling `index.vue` edit did. Check the served module (`/@fs/…`) before concluding a library change "didn't work".
Why it mattered: the user asked that every tooltip be the design system's; a native one on the most-hovered buttons would have been the first thing seen.
How it was caught: hovering the grid's Filter button in `interact-correspondence-mail.mjs` (the script asserts a `[role="tooltip"]` and no `title`).
What changed: library P-070 (Tooltip wrappers, `aria-label`, in DataGridToolbar, SelectionToolbar and the grid's right cluster); the scripts' selectors.
Case study: Y: a `title` attribute is a native tooltip, not a free label; name a control with `aria-label` and show the Tooltip component.

## F-045 · 2026-11-06 · A one-off puppeteer script in the scratchpad can't find `puppeteer-core`

Tags: tooling
What happened:
- A throwaway screenshot script written to the scratchpad and run with `node <scratchpad>/shot.mjs` failed with `ERR_MODULE_NOT_FOUND: Cannot find package 'puppeteer-core'`, although the same import works in `scripts/*.mjs`. ESM resolves bare imports from the importing file's folder upwards, not from the working directory, so a script outside the repo never sees the repo's `node_modules`.
- Fix: copy the script into `scripts/` under a `_tmp-` name for the run and delete it after (or keep it in `scripts/` as a named check if it earns its place).
Why it mattered: the D-71 dark-theme and 1024px screenshots were blocked until the script moved.
How it was caught: the first run's stack trace.
What changed: nothing in the repo; this note.
Case study: Y: the scratchpad is for outputs; a Node script that imports the repo's dependencies runs from inside the repo.

## F-046 · 2026-11-11 · Candidate proposals drift from the code where a composition reuses them

Tags: process, candidates
What happened:
- An audit of every `docs/components/<Name>.md`, candidate folder README and backlog row against the `.vue` found: *Used on* missing `correspondence-list` for ThreadStream, AiSummary and FileViewer (the Reading pane, a composition, brought them there) and crediting `correspondence-thread` with DrawingPinPreview, which it never imports; SlideOverPanel's *Used on* missing the Notifications drawer and card; *Stage* lines reading "candidate" while the backlog row said "figma" (SmartPicker, RecipientField); props that no longer exist (ThreadStream `role`), events never emitted (`select`), a behaviour never built (*Show quoted text*), a claimed focus ring that was not in the code (ThreadList), a prop shape from before the build (DrawingPinPreview), the first module's KpiCard row in LoadingStates, and a SmartPicker Figma id in the backlog that never existed (`40024675-1709`; the set is `40024682-1515`).
- The prototype records had the same drift: six regression counts were from earlier runs (dwg 18 → 19, portal 17 → 19, reading 21 → 23, RFI 51 → 52, composer 49 → 47 after D-69), the Metrics rows never listed the ComposePanel, Reading-view or FileViewer candidates the screens reuse, the thread's Composer row predated `MessageTools.vue` / `AttachmentChips.vue`, and the screens table's sheet row still said *Add a guest user* (removed by D-60) on an `md` panel (now `lg`, D-59). In the library, P-011's row still said the tree indent was 20 although upstream had moved the default to 16, and P-066 had no comment at its spot in `build.js`.
- Fix: every proposal, README and backlog row corrected from the code; the ThreadList listbox got the ring the proposal described; the loading trio's READMEs got the API tables the rule asks for; the Figma acceptance box on each proposal now carries a dated note of what is drawn and stays open until dark mode is checked.
Why it mattered: the proposals are what design reviews and the promotion into the library are read from; a wrong *Used on* hides a screen from the review and a wrong API table ships a wrong `.figma.js`.
How it was caught: a read-only audit (three agents, one per group of candidates) comparing props, `$emit`, slots and imports with the docs, a week after the last component change.
What changed: 13 proposals, 7 candidate READMEs, the backlog, three `.vue` comments, one `.vue` class.
Case study: Y: a candidate reused through a composition (ReadingPane, the Notifications drawer) must be added to its proposal's *Used on* in the same piece of work as the composition; re-run the audit before any promotion.

## F-047 · 2026-11-14 · A reply written in the composer had no recipients

Tags: data, email
What happened:
- `sendMessage` took `recipients` from its caller, and neither the thread screen, the reading pane nor the RFI tab passed any for a reply, so every reply composed in the demo was an outbound message with an empty recipient list: no *to Dave Miller* line in the stream, no per-recipient delivery, and (found while building D-72) nothing for a reminder to go to.
- Fix: a reply to all defaults to everyone on the thread but the writer (`participantIds`), as the mode's own label promises; a caller can still name the recipients.
Why it mattered: the Delivery tab is the claim evidence (bet 3); a reply with no recipients recorded nothing about who got it.
How it was caught: the triage script asserted *Send reminder* after a reply and `canRemind` found no recipients.
What changed: `src/modules/correspondence/data/actions.js` (`sendMessage`).
Case study: Y: when a write defaults a field to "nothing", check what the screen says about that field (*Reply to all* said everyone).

## F-048 · 2026-11-14 · A grid Download that the app said it would handle, and never did

Tags: library, email
What happened:
- The Email screen set DataGrid `application-should-handle-download` (so the grid's own export modal stays off) but listened to nothing: the toolbar's Download button did nothing for a month. Found while building the correspondence log export (D-79): the grid emits `download-click` in that mode.
- Fix: `@download-click="exportLog"` writes the CSV of the rows as filtered; `scripts/interact-correspondence-export.mjs` reads the browser's download back from disk (CDP `Page.setDownloadBehavior`), so a dead button is now a failing check.
Why it mattered: a toolbar button that does nothing reads as a broken product in a client session.
How it was caught: reading the grid's `onDownloadClick` while wiring the export.
What changed: `src/prototypes/correspondence-list/index.vue`, `src/modules/correspondence/export.js`.
Case study: Y: every toolbar flag that turns a built-in off must name the handler that replaces it, and a script should click it.

## F-049 · 2026-11-14 · FormV2 has no per-field helper line, so one note needed two forms

Tags: library, forms
What happened:
- The compose panel wanted one line under Response due (*Per the contract: 10 working days …*, D-76). FormV2 renders its fields in a grid with no `helperText` per field, so a note placed after the form fell under the Message editor. The panel is now two forms (Subject + Response due, then Message) with the note between them; a template (D-78) remounts both.
Why it mattered: the note explains a date people would otherwise overwrite.
How it was caught: the first screenshot after the change.
What changed: `ComposePanel.vue` (`values` and `message.body`; drafts keep `values.body` for `data/drafts.js`).
Case study: N: a FormV2 per-field helper (InputV2 has `helperText`) is a library follow-up; log it as needs-review when the forms are next touched.

## F-050 · 2026-11-14 · App-map labels grew into paragraphs and kept a neighbour's copied line

Tags: figma, documentation
What happened:
- The Email app map's labels 08–12 and 23–30 were cloned from one another and given long descriptions (three to five lines of 30px bold, horizontal next to the badge), so they ran wider than their frames, collided with the frame above and the next column, and 08–11 still carried 07's route line ("Arriving from the switcher: no row is selected…") under a description about Drafts, Deleted or ticked rows.
- Fix: one format for every label: badge, then the description under it (two lines at most at the frame's width), then the breadcrumb and a route line of `/?p=<slug>#<hash> · <script>.mjs`; the label is as wide as its frame and sits 24px above it; frames 24, 27 and 29 moved down to clear the taller labels. The `spec-to-prototype` skill's map-layer step now says so.
Why it mattered: the app map is where design reviews the prototype; a label that lies about its route, or hides under the frame above, costs the reviewer the context the frame was drawn for.
How it was caught: the user, reading the section after the D-72…D-80 frames landed.
What changed: Figma Documentation `4090:74` (labels 03, 07–12, 23–30; frames 24, 27, 29), `.claude/skills/spec-to-prototype/SKILL.md` step 3.
Case study: Y: a label cloned from a neighbour must have every text node rewritten, and a label audit (text inside its label, label inside its column, no overlap with frames) belongs in the Figma step of every change.

## F-051 · 2026-11-15 · The record Email tabs' reply footer let the thread show through under it

Tags: email, layout
What happened:
- On the Submittal and Change Order Email tabs (D-74), and the RFI's, the composer footer stuck 20px above the bottom of the scroll area, so the thread's attachment tiles scrolled into view in the strip under it and the footer read as transparent. The cause is F-043: Chrome keeps a sticky element inside the scroller's content box, and `AppLayout`'s scroller has 20px padding. The thread page bleeds the footer with `footer-class="-bottom-space-20 pb-space-20"`; the record tabs never passed it.
- Fix: the same `footer-class` on `RecordEmailTab.vue` and the RFI tab. `scripts/shot-record-footer.mjs` scrolls each tab so the composer sticks and asserts the footer reaches the scroller's edge and is opaque (6/6).
Why it mattered: a footer with content showing through it looks broken in a review, and the Submittal tab was the first screen a client would open after the D-74 demo step.
How it was caught: the user, on the Submittal's Email tab.
What changed: `src/modules/correspondence/components/record/RecordEmailTab.vue`, `src/prototypes/correspondence-context-rfi/index.vue`, `scripts/shot-record-footer.mjs`.
Case study: Y: every host of `Composer` passes the bleed for its scroller; the F-043 rule now has a check that runs on every record tab, not only the thread page.

## F-052 · 2026-11-16 · A check that asserts an absence passed for the wrong reason, and a menu lowercased a day name

Tags: tooling, email
What happened:
- The review of every doc, script and demo guide (2026-11-16) found `interact-notifications-list.mjs` asserting "no rail on the page" with `nav[aria-label="Communication"]`: the page has carried the Communication rail since the D-52 amendment of 2026-10-26, but the rail's `aria-label` is the tool's label, so the selector matched nothing and the check passed. The screen's header comment said "no rail" too.
- The Snooze menu rendered *Snooze until next monday*: the card lowercased the whole option label to join it to the verb, and the two guides had been edited to quote the slip "as the menu spells it". The labels are now lowercase-first in `actions.js` (`until next Monday`) and the card joins them unchanged.
- Fix: the check now asserts the rail is present with Notifications beside Email; the guides and scripts quote *Snooze until next Monday*.
Why it mattered: a check that asserts an absence proves nothing when its selector is wrong, and a guide that copies a UI slip "as rendered" hides the slip instead of fixing it.
How it was caught: the four-way audit (docs vs code, candidates vs proposals, root docs, guides vs UI copy); the rail check only because the audit read the assertion against the nav config.
What changed: `scripts/interact-notifications-list.mjs`, `src/prototypes/notifications-list/index.vue` (comment), `src/modules/notifications/data/actions.js`, `ItemCard.vue`, `demo-notifications-walkthrough.mjs`, `interact-notifications-drawer.mjs`, the two guides.
Case study: Y: an absence check names what *is* there instead (the rail with its items); when a guide and the UI disagree on copy, fix the UI unless the copy is a decision.

## F-053 · 2026-11-19 · The production URL served 404: Vercel was building from GitHub pushes, not from the uploaded `dist/`

Tags: tooling, hosting
What happened:
- https://linarc-email.vercel.app returned `NOT_FOUND` for every path while `vercel ls` showed eight *Ready* production deployments. Their logs start with *Cloning github.com/damiensolo/linarc-email* and end with *Build output contains no "static" directory*: the project had been connected to the GitHub repo (the first `vercel link --yes`, F-040, connects a repo it finds), so every push to `main` made a Git deployment, which has no `dist/` (gitignored) and no build (the `buildCommand` is an echo), and that empty deployment took the production alias. The deployments uploaded by `yarn deploy` were simply the older ones.
- Fix: `vercel.json` gains `"git": { "deploymentEnabled": { "main": false } }`, so a push no longer deploys; `yarn deploy` (local `vite build`, then `vercel deploy --prod`) restores the site. The setting is read from the pushed commit, so it takes effect once this change is on `main`.
Why it mattered: the link in every demo and review invitation was dead for as long as the last push was newer than the last `yarn deploy`.
How it was caught: the user, opening the link on 2026-11-19; `vercel inspect <deployment> --logs` showed the clone.
What changed: `vercel.json`.
Case study: Y: a prebuilt-upload project must have Git deployments off, or every push replaces the site with nothing; check `vercel ls` for *Cloning* in the newest production deployment's logs when the alias 404s.

## F-054 · 2026-12-14 · One red chip had two meanings: Overdue was computed for whoever held the thread

Tags: email, notifications, status model
What happened:
- A review of app-map frame 01 (Email, List view) asked: does Overdue mean they missed the reply date we gave them, or that we owe a reply? Response due is set on our outgoing email, yet the SUB-088 row (THR-1031) read *Needs action* and *Overdue · 13 Oct*, and the clash thread (THR-1042) read *Needs action* and *Due today* after Dave had already answered.
- Cause: `slaFor` compared `responseDueAt` with today on every thread that was not resolved, whoever held the next move. The date stayed on the thread after their reply and after a bounce, and a reply sent later inherited it (a message sent today could be Overdue today). Notifications copied the same date onto the reply we owed (*Reply to Dave Miller · Due today*) and kept an *Overdue* response card on a thread whose only message had bounced.
- The seed hid it: the one Overdue thread was the bounced one, and no thread was Waiting at reset, so the Waiting view was empty and Overdue never appeared where it belongs.
- Fix (D-82): the reply date runs only while the thread is Waiting on them; a reply stops it, a bounce means it never started, a resend / reply / promotion restarts it; THR-1025 is seeded as the Waiting thread whose date passed; Notifications give a thread's response card timing only for the side that waits.
Why it mattered: a reviewer could not tell who was late from the screen, and the product would have called an owner's representative overdue, with a reminder count, for a message that never reached her.
How it was caught: the design team's question on the frame, not a script. Every script passed, because each asserted the count (Overdue 1) and not who the Overdue row was waiting on.
What changed: `data/threads.js` (`responseDueOf`, `slaFor`), `data/actions.js` (`sendMessage`, `updateContactAndResend`, promote, `receiveMail`), `emailColumns.js`, `ReadingView.vue` (row signal), `data/threads-archive.js` (THR-1025), `notifications/data/items.js`, `actions.js`, `seed.js`, the thread screen's resend confirmation; the smoke and interaction scripts (the Email smoke now fails if any thread that is not Waiting has a timing); `status-model.md`, `spec.md` §7, `screens.md`, `flows.md`, both demo guides, the Notifications spec and status model; app-map frames on the Email and Notifications pages.
Case study: Y: a status computed from a date needs to say whose date it is; assert the relation (every Overdue thread is Waiting), not only the count; and seed each state on a thread where it is true, or the one example teaches the wrong rule.

## F-056 · 2026-12-14 · The Delivery tab was built but never drawn, and it did not answer its own question

What happened: the design review asked for the thread's Delivery tab to be drawn and listed what it expected there: a row per recipient, who sent the message and when, the reminder count. The tab existed in the prototype since 2026-10-16 but only as the event log, and no app-map frame showed it: frame 02 has the tab bar with Linked items selected.
Why it mattered: the docs promise "delivery per recipient", yet the only per-recipient state on screen was the weakest one on the message. A message to two people (THR-1042: Dave downloaded the files, Sarah only received it) read as one state, and the reminder count was a line of relay text in one event row.
How it was caught: the design team's question, not a script. The scripts clicked the tab and looked for one event label each.
What changed: `deliverySummary` (`view.js`) and the *Last message* block in `DeliveryList` (D-83); assertions on the block in the thread and triage scripts; app-map frames 32 to 34 with a hotspot from 02; the IA node on the Email Flows board.
Case study: Y: a tab that is one click away still needs its own frame, or nobody reviews it; and drawing it is when the gap between the log we kept and the question the user asks shows up.

## F-057 · 2026-12-14 · Dark mode was never reviewed: the amber chip failed contrast and the Overdue count was white

What happened: the design review asked for dark colours for the status chips, the Overdue count and the shaded message. Measured against the dark backgrounds, every variable had a Dark value except one: `text/warning/low` (and `icon/warning/low`) stayed yellow/600 #ca8a04, 4.07:1 on surface/container, 3.83:1 on the page and 2.96:1 on a selected row, under WCAG AA's 4.5:1. The Overdue count in the Views pane used `text-text-error-default`, a class that matches nothing (the Tailwind key is `text-text-error`), so its number took the inherited white in dark and black in light; Figma drew it red.
Why it mattered: *Needs action* is the most common chip on the Email screen. Every app-map frame is light, so nobody had looked.
How it was caught: the design team's question; then computed colours read from the running prototype in `?theme=dark`, and WCAG ratios worked out over each background.
What changed: Figma `mapped` Dark values for `text/warning/low` and `icon/warning/low` → yellow/400 (7.35 to 7.81:1), mirrored in the library's `Dark.json` and `tokens.css` (P-072); the ViewsPane class fixed; dark-mode frames 44 to 46 (D-91). Still open: the AI chip (3.05:1 in Dark, 3.86:1 in Light) and three light chips (amber 2.64, orange 3.11, red 3.95:1).
Case study: Y: a theme that is never drawn is never reviewed; and `yarn check` does not catch a colour class with a wrong name, because it is a valid-looking class that simply resolves to nothing.

## F-058 · 2026-12-17 · My team showed a Confidential item to someone not on the thread

What happened: `teamItems()` listed each teammate's items by that teammate's access and never checked the viewer's, so the project engineer saw the project manager's bounce on the Confidential SUB-088 thread, and could have seen its cost. Separately, a resolved *Delivery failed* card still offered *Update contact and resend* and warned that the response couldn't arrive.
Why it mattered: `spec.md` §3 limits Confidential items to participants and project managers.
How it was caught: writing the app-map notes and checking each one against the code. The scripts only opened My team as the project manager, who may see everything.
What changed: `src/modules/notifications/data/items.js` (My team filters by the viewer and hides cost from roles without it; a resolved bounce says *Open thread*, no warning); one new check in each of `interact-notifications-list.mjs` and `demo-notifications-walkthrough.mjs`. The app map already drew both correctly.
Case study: Y: test a shared list as the person with the least access, not the most.

## F-059 · 2026-12-17 · Moving Communication out of Project showed which screens had no rail item

What happened: the RFI page and the email thread were listed on no rail, so the shell fell back to the first tool. While that was Communication the thread looked right by luck and the RFI page highlighted Communication; with Communication gone, RFIs highlighted Drawings.
What changed: both are listed (`screens` in `nav.js`). A detail screen always goes in its list item's `screens`.
Also: `history.replaceState(null, …)` in App.vue and the Email screen wiped the history entry's state, which now carries the way back (D-92); both keep `window.history.state`. And the module tile is 82px wide: *Communication* is cut off, so the tile says *Comms* (the menu and labels use the full word).

## F-060 · 2026-12-18 · The Overdue count sat 8px left of the other counts in the Views pane

What happened: the Overdue count is a tinted pill with 8px padding each side, inside a row that already has 12px right padding, so its digit ended 8px left of every plain count, chosen row or not.
What changed: the pill's padding now extends into the row's right padding, so the digits line up at the right edge in every state. In code, `-mr-space-8` on the error-tone count plus `tabular-nums` on all counts (`src/candidates/ViewsPane/ViewsPane.vue`). In Figma, the Overdue row's right padding is space-4 (12 − 8) in the ViewsPane candidate (DS file, bound to `spacing/space-4`) and in the hand-built panes of Email app-map frames 05–09, 11, 12, 24, 43 and 45.
Rule: a tinted count's padding goes into the row's padding, never on top of it, so plain and tinted counts share one right edge.

## F-061 · 2026-12-18 · Reading a screen recording with no ffmpeg on the machine

What happened: the Chat redesign started from a recording of the platform's Collaboration screen (`docs/chat/current-state.md`). The machine has no ffmpeg, so there was no direct way to get frames out of the .mp4.
What worked: headless Edge through the repo's puppeteer-core. A page with one `<video>` element, set `currentTime`, wait for `seeked` and two animation frames, then `page.screenshot`. One frame every 4 seconds for a first pass (29 frames for 113 seconds), then 1.5 seconds apart where a menu was open. Drawing the video to a canvas fails on `file://` (the canvas is tainted); a screenshot of the page doesn't.
Rule: sample wide first, then close in on the moments a menu or modal is open; keep the frames that carry a finding in the module's `reference/` folder and leave out any that show the person's own files (the system file dialog).

## F-062 · 2026-12-18 · The library's EmojiPicker is a modal with its own colours

What happened: Chat's plan put the library `EmojiPicker` in a Popover for reactions and the composer. It is a legacy component that opens as a modal over the page, with hard-coded colours and no dark theme.
What worked: a small candidate, `EmojiMenu`, that shows six common emoji and the full list behind *More emoji*, placed by a Popover. It reuses the library's `AllEmojiList` data (`emojiList()`, `emojiBySearch()`), so the set is the same.
Rule: before a plan names a library component for a new place, open it in Storybook. "It exists" is not "it fits": check how it opens (modal, popover, inline) and whether it uses tokens.

## F-063 · 2026-12-18 · A compact TextEditorV2 is a different component, not a mode

What happened: the plan extended TextEditorV2 with a `compact` mode for the chat composer (no border, toolbar hidden, grows from one line, Enter sends, `@` and `#` lists). Each of those goes against how the editor is built: its toolbar and border are its layout, and Enter belongs to ProseMirror.
What worked: `MessageComposer` owns a plain textarea that grows to eight lines and writes simple marks (`**bold**`, `_italic_`, `- item`, links), which `ChatMessage/format.js` renders. A message stays text, which is also what search, previews and notifications want.
Rule: when an extension needs more than two or three props that each switch off part of the component, it is a new component. Say so in the plan instead of forcing the extension.

## F-064 · 2026-12-18 · ModalV2's body goes in the `modal-body` slot, and a fixed panel has no offsetParent

What happened: two things cost a test run each while building Chat. (1) Content placed as ModalV2's default slot is not rendered; the modal shows its placeholder text. The body slot is named `modal-body`. (2) An interaction script that filters visible elements with `offsetParent` sees nothing inside a SlideOverPanel or a modal, because `position: fixed` elements (and `body`) have no offsetParent.
What worked: `<template #modal-body>`; and `getClientRects().length` as the visibility test in scripts.
Rule: open a new modal once in the browser before writing its test. In scripts, test visibility with `getClientRects()`, and put `&chrome=0` before the hash, not after it. SplitPane, for the record, sizes its end pane; a layout whose fixed pane is at the start (Chat's list) uses plain flex.

## F-065 · 2026-12-18 · `border/default` is near black: a field outlined with it looks like a black box

Tags: tokens | css
What happened: the chat composer (MessageComposer) had a black outline. It used `border-border-default`, which reads like the ordinary border but resolves to `--border-default: #18181b` in light mode. The same variable was bound on the composer in the Figma Chat frames. The linter passes it because it is a real token, and CLAUDE.md's token table listed it as the example border class.
What worked: a field's outline is `border-border-input` (`--border-input-default`, #e5e7eb), with `focus-within:border-border-info` on focus, the same pair InputV2 uses. Containers and hairlines are `border-border-subtle`.
Rule: a new control that takes text copies InputV2's border classes; never `border-border-default` for a field or a container. The CLAUDE.md table now says so.

## F-066 · 2026-12-18 · A dropdown sized from its field once goes stale when the window resizes

Tags: candidates | layout
What happened: RecipientField's suggestion list takes the field's width (`boxWidth`), but the width was read only on focus and on input. With the list open, resizing the window from 1440 to 1100 px left the list 955 px wide over a 615 px field.
What worked: a ResizeObserver on the field box (set up in `mounted`, disconnected in `beforeDestroy`) updates the width whenever the field changes size. Measured with the list open: 955 → 615 → 955 px, left edge fixed.
Rule: a popup that copies an element's size observes that element; reading it on an event is not enough.
