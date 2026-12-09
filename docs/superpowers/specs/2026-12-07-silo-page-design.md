# Silo pages (Products catalogue)

Date: 2026-12-07 · Status: approved by owner from the browser mockup ("Yes, use it")

## What
A second product line: `Products › Silos › Cement Silos`, 7 Q²M sizes (40 to 100 t), in en/es/pt/nl/fr.
Page order: title with render and key facts, elevations of all sizes to scale, size table with a quote
link per row, included equipment, construction, delivery and installation, applications.

## Decisions
- **No data sheet PDFs yet** (owner). The table's last column is "Request a quote".
- **Filters in the left panel** (owner, after launch): capacity, diameter, total height min/max. Same
  behaviour as the reducer table; size drawings that do not match are faded.
- **Capacity unit selector** (owner): metric tonnes, barrels (bbl), imperial tons. Converts every capacity
  figure except the headline, page title and the 1.44 t/m³ note. bbl is the cement barrel of 376 lb (not
  the 42 US gal volume barrel); the imperial ton is 2,240 lb. Kept in the URL as `?unit=bbl|lt`.
- **No "40 ft flat rack" claim and no shipping dimensions**: shipping widths (2.76 to 3.88 m) exceed a
  flat rack deck, and the 10012 figures are marked approximate.
- Quote links use `?service=concrete` (the existing "Concrete Plants" form option).
- Layout is chosen per node (`layout: 'silo'`); the OCR family page does not change.

## Approaches considered
1. Reuse the OCR family layout as is: least code, but the tall render does not fit the wide hero and
   the size comparison is lost.
2. **A silo layout inside the existing generator (chosen, matches the mockup).**
3. A hand-written page: rejected, it would sit outside the sitemap, language and verifier pipeline.

## Open for the owner
- The line "compliant with US & European design and safety standards" comes from the data sheet strings.
- nl and fr wording needs native review.
- The hub text says Q² Machines supplies equipment "from manufacturers it represents"; silos are Q²M's own.

## Technical overview on the Silos category page (owner, after launch)
Same pattern as the Gear Reducers category page: product tiles first, then heading and narrative.

- Copy (`scripts/products-silo-intro.js`, English drafted here, es/pt/nl/fr translated): what a cement
  silo does, filling and discharge, 3D cutaway, capacity (tonnes, volume, barrels), choosing a size with a
  worked example (15 t/day x 3 days + 25 t delivery = 70 t, so 80 t), safe operation and upkeep, sizing list.
- Figure (`scripts/products-silo-cutaway.js`): three.js cutaway of the 6010, filling cycle only, no screw
  conveyor (owner). Geometry is the real CAD model (owner): `scripts/export-silo-mesh.py` turns the FreeCAD
  part files in `Z:\03-Q2-Machines\ENGINEERING DESIGN\PRODUCTS\SILOS\6010` (Rev B) into
  `assets/products/silos/silo-6010.js`, coarse and without bolts, anchors or raft. The file is public once
  deployed. Level sensors and aeration pads are not in the CAD model and are drawn by the viewer.
  Lazy-loads the self-hosted three.js and the mesh; reduced motion shows a still frame.
- Chosen over a flat labelled diagram to match the reducer page.

## Update 2026-12-08: table, data sheets and design basis (owner)

- Model numbers are written `Q2M ####`. The company name stays "Q² Machines".
- The table shows ft-in under mm and lb under kg, adds Legs and Column PCD, and its last column is the data
  sheet PDF. This replaces "No data sheet PDFs yet" above.
- Each size is offered with two leg versions, SDC A-C and SDC D (IBC / ASCE 7, Risk Category II). The web
  table has one row per size and category.
- Data sheets (`scripts/build-silo-datasheets.py`) are four pages: technical data, features and design basis,
  then one drawing per leg version. Linework comes from `scripts/export-silo-views.py` (`--ac` for A-C).
- Content stays at function, space and shipping level: plate thickness is the only structural detail.
- Engineering review notes are kept with the design files, not in this repository.
