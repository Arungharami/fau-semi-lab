# PCB Design Hub design system

The visual identity is original. It was built for an engineering-education tool that has to look credible in a faculty demonstration and stay calm during long design sessions. It takes no assets, layouts or trade dress from commercial EDA products.

**Source of truth:** [`pcb/app/tokens.css`](../pcb/app/tokens.css). Components are in [`pcb/app/app.css`](../pcb/app/app.css).

## Principles

1. **Engineering truth first.** Geometry, nets and drawings come from KiCad data. Anything simplified (3D bodies, generated sheets) is labelled.
2. **Canvas over chrome.** In the workspace the board gets the space. Panels collapse, resize and remember their size.
3. **One language across views.** Layout, schematic, blueprint and 3D share the same selection colour and layer colours, and they stay in sync.
4. **Quiet by default.** Motion is short and purposeful, and it turns off under `prefers-reduced-motion`.

## Colour

| Token | Light | Use |
|---|---|---|
| `--navy-950` | `#081525` | Hero, 3D stage, brand surfaces |
| `--navy-900` | `#10243B` | Dark surfaces |
| `--blue-600` / `--accent` | `#2563EB` | Primary actions, focus, selection in UI |
| `--emerald-600` / `--brand` | `#008F72` | Brand, eyebrows, "existing" status |
| `--cyan-500` | `#00B8D9` | Highlights on dark |
| `--copper-500` | `#C98245` | Copper accents |
| `--bg` | `#F7F9FC` | Page |
| `--surface` | `#FFFFFF` | Cards, panels |
| `--text` | `#101828` | Primary text |
| `--text-2` | `#536173` | Secondary text |
| `--text-3` | `#647184` | Tertiary text; adjusted from the brief's `#6B7889`, which measured 4.49:1 and so fell short of WCAG AA |
| `--border` | `#E2E8F0` | Dividers |
| `--success` | `#077552` | Validation passed; adjusted from `#087F5B`, which measured 4.48:1 on the soft badge |
| `--warning` | `#B45309` | Study-only, missing information |
| `--error` | `#C53030` | Failures |

Dark mode overrides the semantic tokens only. Brand hues stay fixed.

**PCB palette:**
- front copper coral `#E0896B`
- back copper blue `#4FA8E8`
- pads gold `#E8B96A`
- selection `#FFE45C`
- substrate `#0B5E4C`

The front and back copper colours differ in hue and brightness, so colour-blind users can tell the layers apart. Selection also uses an outline, not colour alone.

**Appearance:** Light, Dark or System. The theme button in the header and the selector in My Workspace store the choice in `pdh:pref:theme`. An inline script applies it before first paint, so the page never flashes the wrong theme.

## Typography

- **Sans:** Geist variable (self-hosted, OFL), then Inter, then system UI.
- **Mono:** JetBrains Mono 400/600 (self-hosted, OFL). Used for IDs, references, dimensions, labels and numbers.

| Token | Range |
|---|---|
| `--fs-hero` | 40 → 64 px |
| `--fs-page` | 32 → 44 px |
| `--fs-section` | 24 → 32 px |
| `--fs-card` | 17 → 20 px |
| `--fs-body` | 15 → 17 px |
| `--fs-sm` / `--fs-xs` / `--fs-label` | 14 / 13 / 12 px |

Each size uses `clamp()`, so type scales smoothly without breakpoints. Numbers use tabular figures.

## Layout

- **Grid:** `.grid-12` uses 12 columns from 1024 px, 8 columns at 768–1023 px and 4 columns below 768 px. Spans collapse automatically when a column count shrinks.
- **Max width:** 1440 px. **Gutter:** `clamp(16px, 4vw, 64px)`.
- **Gap:** 24 px, or 16 px on phones.
- **Spacing scale:** 8 px base with a 4 px micro step (`--s-1` … `--s-24`).
- **Header:** 64 px, or 56 px on phones. Phones also get a 64 px bottom navigation bar.

### Workspace layout

| Region | Size |
|---|---|
| Toolbar | Full width |
| Left panel | 240 px default, resizable |
| Canvas | Fills the remaining space |
| Inspector | 320 px default, resizable |
| Bottom drawer | BOM, ERC, DRC, warnings, history, checklist and bench test; resizable |

Panel sizes persist in `pdh:pref:ws`. Below 1024 px the panels move into a bottom sheet with tabs.

## Shape, elevation, controls

| Item | Values |
|---|---|
| Radii | 6 / 10 / 14 / 20 px, plus pill |
| Control heights | 32 / 40 / 48 px; touch targets are at least 40 px |
| Shadows | Three levels. Cards use level 2 on hover only. |
| Buttons | `.btn`, `.btn-primary`, `.btn-ghost`, `.btn-icon`, in sizes `-sm`/`-lg` |
| Segmented controls | `.seg` for view switching |
| Badges | `.badge-ok`, `.badge-warn` |
| Notices | `.notice-info`, `.notice-warn` |

## Motion

| Token | Duration | Used for |
|---|---|---|
| `--t-fast` | 140 ms | Hover, press, toggles |
| `--t-panel` | 240 ms | Panels, tabs, drawers |
| `--t-camera` | 560 ms | 3D camera moves |

The easing curve is `cubic-bezier(.2,.7,.2,1)`. Under `prefers-reduced-motion` every duration drops to 0, the 3D view does not auto-rotate and camera moves jump.

## Iconography and imagery

- Icons are inline 1.5 px stroke SVGs (`icon()` in `core.js`) with `currentColor`.
- Board thumbnails are drawn from layout data (`boardSVG()`). They are not screenshots.
- Machine cards use line illustrations for FAU equipment, because no FAU-owned photos were available.
- The proposed-equipment photos are the existing lab-planner images and carry their credits.

## Accessibility rules

- Contrast is at least 4.5:1 for text and at least 3:1 for UI and focus indicators.
- Focus is visible: a 2 px accent ring with an offset.
- A skip link comes first on every page. Landmarks are `header`, `nav`, `main` and `footer`.
- Every canvas has a text alternative: the inspector, BOM and netlist tables describe the same data.
- Keyboard shortcuts never replace visible controls.
