# PCB Design Hub: progress

**Project Lead & Faculty Advisor:** Dr. María Mercedes Larrondo-Petrie, Professor of Computer Engineering, Florida Atlantic University
**Research & Development:** Arun Kumar Gharami, Ph.D. Student in Computer Engineering, Florida Atlantic University

## Phase 6: premium engineering experience (in review)

Branch `feat/pcb-design-hub-premium-experience`. The phase delivered:

- a full redesign with design tokens, Light/Dark/System appearance, and self-hosted Geist and JetBrains Mono fonts
- a real three.js 3D viewer
- vector schematics with exact reference and net highlighting
- generated blueprint sheets alongside the original PDFs
- a CAD-style workspace
- a 6-step wizard and concept editor
- a 10-module learning path
- a sourced Machine Lab with a compatibility workflow
- My Workspace with backup and restore
- a command palette

| Document | Contents |
|---|---|
| [UI-UX-AUDIT.md](UI-UX-AUDIT.md) | Findings before the redesign and the production baseline |
| [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) | Tokens, type, layout, motion and accessibility rules |
| [REDESIGN-ROADMAP.md](REDESIGN-ROADMAP.md) | Architecture, feature matrix, limitations and next steps |
| [QA-REPORT.md](QA-REPORT.md) | Viewport, accessibility, performance, functional and integrity results |

## Maintenance commands

| Command | Purpose |
|---|---|
| `node scripts/pcb/build_shells.cjs` | Regenerate the route `index.html` shells after editing the shell template |
| `python scripts/pcb/build_assets.py` | Regenerate vector drawings, text indexes and `validation.json` from `pcb/sheets` and `pcb/kits`. Needs PyMuPDF. |
| `node scripts/pcb/verify_integrity.cjs` | Confirm boards, PDFs and KiCad packages still match the baseline |

## Earlier phases

- **Phase 5 (PR #3):** 44 KiCad schematics and 44 blueprint previews with the original PDFs.
- **Earlier work:** 40 study views from the semiconductor-pcb-lab viewer data, and 4 advanced measurement boards with KiCad packages.
