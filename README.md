# FAU Semiconductor Lab · Phase 1 equipment proposal

Independent planning tool for the [FAU Chip Design Hub](https://www.fau.edu/newsdesk/articles/federal-funding-announcement.php). The [NIST award](https://www.usaspending.gov/award/ASST_NON_60NANB26D120_013) lists $1,031,000 for September 1, 2026 through August 31, 2027. This project is a proposal for faculty review, with no institutional approval or supplier commitments implied.

## Use the planner

Open the [live catalog](https://fau-semi-lab-planner.vercel.app/#catalog) or download this repository and open [index.html](./index.html) with the bundled CSS, JS, assets, catalogs, photos and pcb directories beside it. No dependencies or server are required. Select a machine to see the learning exercise, research use and acceptance checks. The **Budget** tab supports edits and scenario comparisons. Export the current plan as CSV before reloading or changing scenarios. Changes are local to the open page. Supplier links require an internet connection.

## PCB Design Hub

The [PCB Design Hub](https://pcb-design-hub.vercel.app/) in `pcb/` is a separate Vercel project. It offers 44 KiCad board designs with layout, vector schematic, blueprint and three.js 3D views, plus a concept editor, a learning path, a Machine Lab and a personal workspace. It uses ES modules and root-absolute paths, so serve the repository root with any static server (for example `python -m http.server`) and open `/pcb/`. Project Lead & Faculty Advisor: Dr. María Mercedes Larrondo-Petrie. Research & Development: Arun Kumar Gharami. Design, QA and maintenance notes are in [docs/PCB-STUDIO-PROGRESS.md](docs/PCB-STUDIO-PROGRESS.md).

## 3D room

Open the [room viewer](https://fau-semi-lab-planner.vercel.app/#room) to rotate the cutaway, switch to a north-up plan or explore each of the 18 proposed units. The two central islands support repeated student exercises in microscopy and electrical measurement. Shared stations line the perimeter. The automatic tour illustrates the types of records students might collect. No physical machine connections or live sensor readings are included.

The room assumes 12 × 10 m. Room sizes, access, cabinet and utility locations and simplified equipment geometry are conceptual. Confirm the actual survey, vendor specifications, service access and facility requirements before installation. The room uses the proposed baseline independent of budget edits. Layout edits and three manual checks per unit are stored in browser local storage when available. A resize clears the placement and utility checks. A swap clears those checks for the two affected stations.

Use **Setup CSV** for locations measured east from the west wall and south from the north wall, vendor requests and planning checks. **3D model** exports a binary glTF with the current configuration in metres, Y up, with separately named unit meshes. The default still was rendered in Blender from the same scene. Rotation and edits render locally with WebGL or the Canvas fallback. Run `node scripts/room-test.cjs` for model, interaction and download checks.

## Photo guide

Each of the 11 equipment cards includes a sourced photo, the proposed model, a plain-language purpose, a one-page sheet, a technical PDF and a labeled YouTube link. The photos illustrate proposed configurations and do not document equipment ownership at FAU. Select a photo to see a larger view and open the credited source. The overview includes a walkthrough for wire bonding and a second route for multi-die assembly.

The static site serves the photos from this repository. No build service, external hotlink or JavaScript package is required. The photographs object in index.html identifies the local photo and original source page. Use the source page to check the exact accessories and revision shown. When changing a model, update its photo, source, description and technical links before regenerating the PDFs.

## Machine references

The [12-page catalog](./catalogs/FAU-Machine-Catalog.pdf) and [individual machine sheets](./catalogs/) use the original proposed budget. For an edited scenario, export CSV to include current values and all resource URLs. Share a machine using its ID, for example [Keithley 2450](https://fau-semi-lab-planner.vercel.app/#machine-T2).

Each model has one external technical PDF and a YouTube link. Six videos match the named model. P1 and P3 show related series, I3 and T1 show variants, and T5 uses a TestEquity range overview. Check the accessory and revision notes before comparing a quoted configuration. The documents and videos are hosted by their respective publishers. The QR codes point to the videos.

To regenerate the planning PDFs after editing the equipment data or media in the HTML, run `python scripts/catalog.py` from the project root with Python 3, ReportLab, Pillow and PyMuPDF installed. Run `node scripts/test.cjs` for catalog and budget checks. Recheck source links, changes to prices, and printed page layout before publishing a revised edition.

## Machine budget

The proposed plan includes 18 units across 11 equipment types. It assumes four pairs working on accessible samples, rotating through shared instruments under supervision. No wafer fabrication line is proposed. The [existing Fab Lab](https://www.fau.edu/engineering/resources/labs/fablab/) lists PCB milling and automated placement. Check access and sample compatibility before duplicating capacity.

| Category | Amount |
|---|---:|
| Advanced packaging | $39,990.00 |
| Heterogeneous integration | $458,045.21 |
| Testing and reliability | $265,215.00 |

## Sourcing worksheet

Use the links for market research. Request written quotes and confirm the purchasing route with [FAU Procurement](https://www.fau.edu/administration/procurement/). Prices are in US dollars, reviewed December 16, 2026.

| ID | Model | Supplier | Qty | Unit cost | Basis |
|---|---|---|---:|---:|---|
| P1 | West Bond 7476E | [West Bond](https://westbond.com/wp-content/uploads/2023/09/7476E-Specifications.pdf#page=1) | 1 | $28,000.00 | [Estimate](https://quantumlight.technology/equipment/wire-bonder) |
| P2 | Harrick PDC-32G | [Harrick Plasma](https://harrickplasma.com/plasma-cleaners/basic-plasma-cleaner/) | 1 | $10,000.00 | Allowance |
| P3 | Across International AT09-316L-UL | [Across International](https://www.acrossinternational.com/shop-product-by-categories/250c-ul-certified-0-9-cf-vacuum-oven-5-sided-heat-110v-60hz.html) | 1 | $1,990.00 | Listed |
| I1 | Finetech FINEPLACER lambda 2 | [Finetech](https://finetech.de/products/fineplacer-lambda-2/) | 1 | $450,000.00 | [Estimate](https://www.procure.stateuniv.state.il.us/viewNotice.cfm?backCT=7&i=UIUC&p=1JNM24185142635) |
| I2 | Nordson EFD Ultimus I • 7012584 | [TEquipment](https://www.tequipment.net/Nordson-EFD/7012584/Metered-Dispensers/?b=y&v=611091) | 1 | $4,377.25 | Listed |
| I3 | AmScope SM-3T-144-5M3-B | [AmScope](https://amscope.com/products/sm-3t-144-5m3-b) | 4 | $916.99 | Listed |
| T1 | Signatone S-1160 series | [Signatone](https://signatone.com/products/s-1160) | 1 | $125,000.00 | [Estimate](https://govtribe.com/award/federal-contract-award/purchase-order-1333nd26pnb680449) |
| T2 | Keithley 2450 | [TEquipment](https://www.tequipment.net/Keithley/power-supplies/) | 4 | $8,100.00 | Listed |
| T3 | Nordson DAGE 4000Plus | [Nordson](https://www.nordson.com/products/test-and-inspection-products/dage-4000plus-bondtester) | 1 | $90,000.00 | [Estimate](https://govtribe.com/award/federal-contract-award/purchase-order-1333nd26pnb030070) |
| T4 | B&K Precision 891 | [TEquipment](https://www.tequipment.net/BK/891/LCR-Meters/?v=7388) | 2 | $2,035.00 | Listed |
| T5 | TestEquity TE-107 | [TestEquity](https://www.testequity.com/product/16909-1-TE-107) | 1 | $13,745.00 | Listed |

Six items use published prices. The others use estimates and a provisional allowance. Configurations can differ materially. Separately price accessories, installation, delivery, training, site readiness, calibration, consumables and service. Reconcile all commitments against the approved budget.

## Validation

On the Budget tab, check the category subtotals against the table above. Shared equipment excludes P2 and T1 and should total $628,250.21. The automated comparison uses a [different bonder contract](https://www.governmentcontracts.us/government-contracts/opportunity-details/44683868220900159.htm) and should total $956,360.21. Set I1 to two units in the recommended plan to verify an overrun of $182,250.21. Reset before exporting the original plan.

The catalog and calculator are embedded in the HTML. The hero is a rendered illustration of a wire-bonded chip. The locally hosted Inter fonts are distributed with their SIL Open Font License in assets/OFL.txt. Maintain the data array and update this summary when revising the planning basis.
