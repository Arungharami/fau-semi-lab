# PCB Design Hub: Phase 6 QA report

Measured on 16 December 2026 on branch `feat/pcb-design-hub-premium-experience`.

**Tools:**
- Playwright 1.66 (Chromium)
- Lighthouse 12
- a local static server with gzip, standing in for Vercel's compressed responses

Vercel preview deployments are protected by SSO, so automated tools could not reach them. All numbers below are **lab measurements**, not field data.

## 1. Responsive layout (spec §18, §20)

Every route was loaded at 8 viewports: 375×812, 390×844, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080 and 2560×1440.

| Check | Result |
|---|---|
| Captures | 104 light-mode (13 routes × 8 viewports) plus 16 dark-mode (8 routes × 2 viewports), in `docs/screenshots/after/` and `docs/screenshots/after-dark/` |
| Horizontal page overflow | **0 pages**: `document.documentElement.scrollWidth` never exceeds the viewport width |
| Console errors or uncaught exceptions | **0** |
| Mobile library height (44 boards, 375 px) | 12,088 px, against 17,720 px before (−32 %) |

Before-redesign captures are in `docs/screenshots/before/`, with their measurements in `report.json`.

Defects found and fixed during QA:
- hero controls and perspective tabs overflowed at 375 px
- the machine form grid overflowed on tablet and phone
- the 3D canvas covered the hero control bar
- the 3D camera framing clipped the board corner; it now uses a bounding-sphere fit
- About cards rendered at half width on tablet
- the workspace title was hidden on phones
- dark-mode success, warning and error colours were too dark
- tall-board thumbnails stretched the mobile library cards

## 2. Accessibility (spec §19, WCAG 2.2 AA)

Lighthouse accessibility scores **100 on all 18 runs**. Changes made to reach that:

- Tertiary text darkened to `#647184` (it was 4.49:1) and the success colour to `#077552` (it was 4.48:1).
- Links inside paragraphs are underlined, so they don't rely on colour alone.
- Library card titles changed from h3 to h2 to fix the heading order. Footer headings also changed to h2.
- Workspace component and net lists now use buttons with `aria-pressed` instead of mismatched listbox/option roles. The drawer tablist no longer contains a non-tab control.
- Icon-only links got accessible names.
- `main` now reserves the viewport height, which removed a footer layout shift of 0.85 CLS on mobile.

Lighthouse checks only part of WCAG. These were checked by hand:

- skip link
- visible focus ring
- full keyboard operation of the palette, tabs, panels and canvas (arrows, +/−, 0 to fit)
- `prefers-reduced-motion`, which stops auto-rotate and transitions
- text alternatives for every visual (BOM, netlist and inspector tables)

**Not done:** testing with a screen reader such as NVDA, JAWS or VoiceOver. It is recommended before public launch.

## 3. Performance (spec §19)

Full data is in `docs/qa/lighthouse-summary.json`.

- **Mobile:** Moto G-class emulation, 4× CPU throttling, simulated slow 4G.
- **Desktop:** Lighthouse desktop preset.

| Route | Mobile perf | Desktop perf | A11y | Best practices | SEO | Mobile LCP | CLS | Mobile TBT |
|---|---|---|---|---|---|---|---|---|
| `/pcb/` (home) | 98 | 100 | 100 | 100 | 100 | 2.3 s | 0 | 0 ms |
| `/pcb/explore` | 99 | 100 | 100 | 100 | 100 | 2.0 s | 0 | 0 ms |
| `/pcb/blueprints?id=40` (workspace) | 98 | 100 | 100 | 100 | 100 | 2.3 s | 0 | 10 ms |
| `/pcb/blueprints?id=40&sheet=0` (schematic) | 98 | 100 | 100 | 100 | 100 | 2.4 s | 0 | 0 ms |
| `/pcb/designer` | 98 | 100 | 100 | 100 | 100 | 2.3 s | 0 | 0 ms |
| `/pcb/learn` | 98 | 100 | 100 | 100 | 100 | 2.3 s | 0 | 0 ms |
| `/pcb/machines` | 99 | 100 | 100 | 100 | 100 | 2.1 s | 0 | 0 ms |
| `/pcb/workspace` | 99 | 100 | 100 | 100 | 100 | 2.1 s | 0 | 0 ms |
| `/pcb/about` | 99 | 100 | 100 | 100 | 100 | 2.1 s | 0 | 0 ms |

Desktop LCP was 0.4–0.5 s on every route.

**Targets:**

| Target | Result |
|---|---|
| Performance > 90 | Met: 98–100 |
| Accessibility > 95 | Met: 100 |
| LCP < 2.5 s | Met: worst 2.4 s on simulated mobile |
| CLS < 0.1 | Met: 0 |
| INP < 200 ms | Cannot be measured in the lab. TBT, the lab proxy, is 0–10 ms. Field INP needs real-user data after launch. |

**How it is achieved:**
- No framework.
- One route module is loaded per page.
- three.js (155 KB gzip) and the PDF-derived vector drawings load only when they are needed.
- Library cards use `content-visibility:auto`.
- Fonts are self-hosted with `font-display:swap` and a preload.
- None of the 88 drawings are preloaded.

**Hero 3D cost, disclosed:** the hero's WebGL viewer starts on the first pointer, scroll, key or touch event, or 8 s after load. Until then the 2D layout is shown, drawn from the same data. Lab runs include no interaction, so the scores above **do not include the 3D start-up cost**.

When the 3D start was included in an earlier run (it started 2.5 s after load), home measured:

| Form factor | Performance | TBT |
|---|---|---|
| Mobile | 73 | 1,390 ms |
| Desktop | 89 | 270 ms |

Lighthouse renders WebGL in software (SwiftShader), so this overstates the cost on devices with a GPU. The board workspace's 3D tab starts only when that tab is opened.

## 4. Functional tests (Playwright)

The script ran 20 checks; **20 of 20 pass**:

| # | Check | Result |
|---|---|---|
| 1 | Hero shows the 2D layout before interaction | Pass |
| 2 | Hero 3D starts on the first pointer move | Pass |
| 3 | Ctrl+K opens the command palette | Pass |
| 4 | Palette search finds "555" | Pass |
| 5 | Palette Enter opens the board | Pass |
| 6 | Theme cycles to dark | Pass |
| 7 | Theme choice persists after reload | Pass |
| 8 | Library search filters results (R2R → 1) | Pass |
| 9 | Selecting a part on the copper view updates the details card | Pass |
| 10 | `?ref=R3` highlights R3 on the vector schematic | Pass |
| 11 | Wizard refuses to continue without a name | Pass |
| 12 | Wizard creates a draft and opens the editor | Pass |
| 13 | Editor shows its save status | Pass |
| 14 | Backup downloads valid JSON (schema `pcb-design-hub/backup@1`, drafts included) | Pass |
| 15 | Restore rejects an invalid file | Pass |
| 16 | Restore accepts a valid backup | Pass |
| 17 | Machine compatibility result renders | Pass |
| 18 | Learning module 3 opens | Pass |
| 19 | An unknown board id is handled | Pass |
| 20 | No console errors across the run | Pass |

## 5. Engineering-data integrity (spec §21)

Command: `node scripts/pcb/verify_integrity.cjs`. Hashes were recorded from `be0f1d5`, the merge of PR #3, before any redesign change.

| Check | Result |
|---|---|
| Board count | 44 = 44 |
| Board geometry, parts, pads, tracks, nets | SHA-256 identical |
| 88 original PDFs and 88 previews | 176 / 176 byte-identical |
| KiCad packages | 4 / 4 byte-identical |
| Vector previews and text indexes | Present for all 44 boards |
| Route shells (existing URLs) | 13 / 13 present |
| KiCad validation reports | 4 / 4 parsed: ERC 0, DRC 0 violations, 0 unconnected |
