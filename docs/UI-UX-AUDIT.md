# PCB Design Hub: UI/UX audit (before Phase 6)

**Project Lead & Faculty Advisor:** Dr. María Mercedes Larrondo-Petrie, Professor of Computer Engineering, Florida Atlantic University
**Research & Development:** Arun Kumar Gharami, Ph.D. Student in Computer Engineering, Florida Atlantic University

## Scope and baseline

| Item | Finding |
|---|---|
| Production URL | https://pcb-design-hub.vercel.app/ (Vercel project `pcb-design-hub`) |
| Production deployment | `dpl_5HZxWsSjpgjFF8o5J2PM6fVtw7cQ`, built from commit `38d1bcc` |
| PR #3 (`feat/pcb-drawing-viewer`) | Merged into `main` as `be0f1d5`. Tree identical to the deployed commit. |
| Redesign base | `main` at `e22ee1b` (branch `feat/pcb-design-hub-premium-experience`) |
| Deployment shape | The project builds the repository root and serves the `pcb/` subtree. `/` is a copy of `pcb/index.html` with `href="/"` rewritten to `/pcb/`. `/style.css`, `/room.js` and `/photos/` return 404 there, so the lab planner stays isolated in its own project. |
| Screenshots | `docs/screenshots/before/`: 41 captures. 12 routes at 375, 768 and 1440 px, plus the homepage at 390, 1024, 1280, 1920 and 2560 px. |
| Console errors / horizontal overflow | None found on production. |

## Findings

Severity: **H** blocks the faculty-demonstration goal, **M** degrades a core task, **L** polish.

| # | Area | Finding | Severity |
|---|---|---|---|
| 1 | Navigation | Header links overflowed and scrolled sideways on phones. There was no global search, command palette or "where am I" state. | H |
| 2 | Entry | `/` showed the advanced-boards landing rather than a platform overview. Nothing explained what the site offers in the first viewport. | H |
| 3 | 3D | The "3D" view was a CSS perspective tilt of a 2D image, which misrepresents what users see. | H |
| 4 | Workspace | The board canvas was small inside its panel, and the inspector dominated. There was no resizable or collapsible layout and no bottom drawer for BOM or validation. | H |
| 5 | Drawings | Schematics and layouts were raster `.webp` previews. They could not be searched or zoomed sharply, and component highlighting was not possible. | H |
| 6 | Library | The mobile library was 17,720 px tall in one column. Filtering covered category only, with no sort, comparison or favorites. | M |
| 7 | Visual system | No design tokens, inconsistent button styles, no dark mode, and system fonts only. | M |
| 8 | Accessibility | Several icon buttons had no accessible name and focus styles were inconsistent. The tilt view had no reduced-motion handling. | M |
| 9 | Code | One 50 KB `studio.js` and one stylesheet held all routes, which was hard to maintain or lazy-load. | M |
| 10 | Create | The draft editor had no wizard, undo/redo, autosave indicator or unsaved-work protection. | M |
| 11 | Learning | Workflow and introduction pages were static text: no progress, quizzes or simple/engineering modes. | M |
| 12 | Machines | The page did not separate FAU's existing equipment from proposed purchases or show the source of each claim. | M |
| 13 | Persistence | There was no personal page, no backup or restore, and favorites were not shared across views. | L |

## Preserved assets (must not change)

- 44 boards and their layout data (`pcb/data.js` plus the 4 advanced boards)
- 88 original PDFs and 88 preview images (`pcb/sheets/`)
- 4 KiCad packages with ERC/DRC reports (`pcb/kits/`)
- Existing URLs: `/pcb/`, `/pcb/single-sided/`, `/pcb/double-sided/`, `/pcb/advanced/`, `/pcb/blueprints/?id=N`, `/pcb/designer/`, `/pcb/introduction/`, `/pcb/workflow/` and `/pcb/machines/`

`scripts/pcb/verify_integrity.cjs` checks every item above against SHA-256 hashes recorded from `be0f1d5` (`scripts/pcb/baseline.json`).

How each finding was resolved is described in [REDESIGN-ROADMAP.md](REDESIGN-ROADMAP.md).
