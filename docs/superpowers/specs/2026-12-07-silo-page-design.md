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
