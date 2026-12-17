# PCB Design Hub: Phase 6 redesign roadmap, feature matrix and limitations

**Project Lead & Faculty Advisor:** Dr. María Mercedes Larrondo-Petrie, Professor of Computer Engineering, Florida Atlantic University
**Research & Development:** Arun Kumar Gharami, Ph.D. Student in Computer Engineering, Florida Atlantic University

Branch: `feat/pcb-design-hub-premium-experience`. Production is unchanged until this branch is reviewed and merged.

## Architecture

The site is static, with no build step, served by Vercel from the `pcb/` folder.

- **Shell:** `scripts/pcb/build_shells.cjs` writes one identical `index.html` into every route folder, so all existing URLs keep working. The shell loads:
  - the classic data scripts (`pcb/data.js`, `pcb/app/data-advanced.js`)
  - the ES module router (`pcb/app/main.js`)
- **Pages:** the router imports one module from `pcb/app/pages/`: home, library, board, designer, learn, machines, myspace or about.
- **Shared runtime:** `pcb/app/core.js` holds the header, footer, command palette, storage, the `boardSVG()` renderer and `panZoom()`.
- **Lazy-loaded:**
  - `viewer3d.js`, which loads three.js r187 (`pcb/vendor/three.min.js`, 155 KB gzip)
  - `docview.js` (vector schematics and layouts)
  - `blueprint.js` (generated drawing sheets)
- **Derived assets:** `scripts/pcb/build_assets.py` (PyMuPDF) converts each original KiCad PDF page into:
  - a vector SVG (`pcb/vector/{i}-{sheet}-{page}.svg`)
  - a word-position index (`pcb/vector/{i}.json`), used for exact reference and net highlighting
  - `pcb/app/validation.json`, built from the KiCad ERC/DRC reports inside the four packages

## Feature matrix

| Spec § | Feature | Status | Notes |
|---|---|---|---|
| 01 | Audit, screenshots, docs | Done | `docs/UI-UX-AUDIT.md`, `docs/screenshots/before/` |
| 02 | Attribution in About, footer, academic section and docs | Done | Required order everywhere |
| 03–04 | Original identity, tokens, Light/Dark/System, Geist + JetBrains Mono, clamp scale, 12/8/4 grid | Done | `docs/DESIGN-SYSTEM.md` |
| 05 | Header (Explore, Learn, PCB Studio, Blueprints, Machine Lab, search, theme, Create PCB) | Done | Phones get a bottom navigation bar |
| 05 | Hero with a real 3D R-2R DAC: Rotate, Explode, Top, Bottom, Schematic, Blueprint, Reset | Done | three.js. An accurate 2D layout shows until the first interaction (see Performance). |
| 06 | "One board. Every perspective." with schematic, placement, copper, 3D and blueprint, synchronized selection and tutorial | Done | Part explanations checked against the netlist |
| 07 | Library with dynamic counts 44/20/20/4, facets, 6 sorts, grid/list/table, favorites, recent, compare (3), downloads | Done | Machine-compatibility facet reads "not yet verified" |
| 08 | CAD workspace: toolbar, left and right panels, drawer (BOM/ERC/DRC/warnings/history/checklist/bench), resizable and collapsible, presentation mode, saved preferences | Done | Shortcuts `[` `]` `B` `P` `F` `N` `1`–`5` |
| 09 | Vector schematic viewer: zoom, pan, fit, fullscreen, search, highlight from the KiCad PDF text positions, downloads, PDF fallback | Done | Highlighting matches reference designators and net labels printed on the sheet |
| 10 | Blueprint viewer: Paper and Blueprint themes, title block, credits, tabs 01–10, multi-page PDF, compare, measurement | Done | Generated sheets are marked GENERATED; originals are marked ORIGINAL |
| 11 | Three.js 3D: orbit, pan, zoom, views, explode, transparency, isolate, copper and drill toggles, net highlight, labels, auto-rotate, screenshot, PBR, 2D fallback | Done | Exact copper, pads and drills; component bodies simplified and labelled |
| 12 | Create PCB: 6-step wizard and concept editor (snap, route, rotate, copy/paste, undo/redo, ratsnest, checks, revisions, autosave, unsaved-work guard, export) | Done | Concept drafts only, with a disclaimer to validate in KiCad |
| 13 | Learning path: 10 modules, progress, quizzes, worksheet print, Explain Simply / Engineering Details | Done | `/pcb/introduction` and `/pcb/workflow` open modules 1 and 9 |
| 14 | Machine Lab: existing FAU equipment (sourced), proposed equipment (sourced), compatibility workflow with report | Done | No capability is inferred. Missing data is listed. |
| 15 | My Workspace: drafts, favorites, recent, progress, downloads, comparisons, preferences, validated JSON backup/restore, clear data | Done | IndexedDB plus localStorage; no registration |
| 16 | Microinteractions at 140 / 240 / 560 ms, reduced-motion support | Done | |
| 17 | Command palette (Ctrl/Cmd+K, `/`) | Done | Searches designs, drawings, components, modules and actions |
| 18 | Responsive layouts, no horizontal overflow | Done | Checked at 8 viewports × 13 routes |
| 19 | WCAG 2.2 AA; Lighthouse performance > 90, accessibility > 95 | Met in lab tests | See `docs/QA-REPORT.md` |
| 20 | Playwright visual QA at 8 viewports | Done | `docs/screenshots/after/`, `docs/screenshots/after-dark/` |
| 21 | Preservation of boards, PDFs, packages and URLs | Verified | `node scripts/pcb/verify_integrity.cjs` |

## Known limitations (stated plainly)

1. **3D component bodies are simplified.** The board outline, copper, pads and drills come from the layout data. Bodies are parametric shapes derived from footprint names, not manufacturer STEP models.
2. **Schematic highlighting relies on printed text.** It finds reference designators and net labels where the PDF prints them. It does not trace wires, because the PDFs hold no connectivity, and nothing is inferred.
3. **Generated blueprint sheets are study drawings.** Overview, placement, copper and drill sheets are drawn from layout data and marked GENERATED. The original KiCad PDFs remain the reference.
4. **The editor makes concept drafts.** It does not produce Gerbers and does not run KiCad's DRC. Exported JSON, BOM and SVG files support discussion and learning only.
5. **Validation status differs by board.** The 4 advanced boards ship KiCad ERC/DRC reports with 0 violations. The 40 curriculum boards are labelled "Study layout" because no reports are bundled for them. The workspace runs browser-side checks for them (unrouted nets, clearance estimate), clearly marked as such.
6. **Machine data is limited to public sources.** The FAU Fab Lab page does not name models for the mill or the pick-and-place system, and it states no limits such as track width or drill range. The compatibility check therefore reports those as missing rather than guessing.
7. **Lighthouse ran locally.** Vercel preview deployments are behind SSO, so lab tests ran against a local server with gzip. Field data (CrUX/INP) is not available yet.
8. **The hero 3D starts on interaction.** WebGL starts on the first pointer, scroll, key or touch event, or 8 s after load if the viewer is on screen. Until then the accurate 2D layout is shown. On a low-end phone with no GPU, starting 3D costs about 1.4 s of main-thread time under Lighthouse's 4× CPU throttling with software rendering.
9. **Data stays in one browser.** Data lives in that browser's storage, and backup/restore is the only way to move it.

## Next steps

1. Faculty review of the preview, then merge and promote to production.
2. Bundle KiCad ERC/DRC reports for the 40 curriculum boards so they can be marked validated.
3. Ask the FAU Fab Lab for documented machine limits and models, then add them with citations.
4. Optional: replace the parametric bodies with KiCad 3D models (VRML/STEP converted to glTF) where licences allow.
5. Collect field Web Vitals after launch (Vercel Speed Insights) to confirm INP and LCP for real users.
6. Translate the learning modules (Spanish first) for FAU's student population.
