# QD weld-on hubs as their own product

Status: approved by the owner on 2026-12-28 and built. Small change.

**Why (owner, 2026-12-28):** hubs should be a separate item, not an option on the bushing pages.

## Decided by the owner

- "Hubs" joins QD and Taper in the first filter list, headed "Bushings and Hubs"; the other lists follow from that choice.
- The grid on the category page gets tiles for the hubs.
- One hub page: nine tiles open it with that size selected.

## Design (proposed)

**Category page, filter**

- First list, three rows: `QD`, `Taper` (not clickable, no pages yet), `Hub` (owner's wording, given during the build; "QD Hubs" below means the row Hub). One choice at a time, off by default, kept in the address (`?kind=hubs`).
- QD Hubs chosen: Inch and Type 1 are the only live values; Metric, Types 2 and 3 and sizes M to S stay in view but are not clickable. Shaft Diameter is hidden, since it belongs to the bushing. Size Class links open the hub page.
- QD Bushings, or nothing chosen: the lists work as today and Size Class opens the bushing pages.
- Metric, Type 2 or a shaft diameter selects bushings only, so the hub tiles hide.
- Choosing QD Hubs drops selections that do not apply to hubs.

**Category page, tiles**

- Two headed groups: "QD Bushings" (12) and "QD Weld-on Hubs" (9, JA to J). A group with no match hides with its heading. The count covers both: "Showing 21 of 21 sizes".
- Hub label: `QD-HUB1-E SIZE`, following the bushing pattern `QD-TYP1-E SIZE`, with the size letter in the corner.
- Picture: one for all nine, an isometric view like the bushings (owner request during the build), computed from the size E figures.

**Hub page**, `/products/power-transmission-equipment/shaft-bushings/qd-hubs/`, 5 languages

- Header, then the nine-size dimension table beside the filter, with the shared drawing at the right. Below: holes, cap screws, bolt torque and flange gap by size; features and mounting; welding notes; FAQ; data sheet link; enquiry button.
- `?size=E` highlights and scrolls to that row. All nine rows stay visible for comparison. Without JavaScript the full table shows.
- Each row has a link to its bushing page and a quote link that prefills the enquiry (`QD hub size E`).
- Dimensions in inches only, weights and torque in both units (owner rule). Figures come from `products-data/qd/hubs.json`; nothing is retyped.
- Metric threads for reverse mounting stay a note, not a metric series.

**Bushing pages**

- The nine Type 1 pages lose the `#hub` section and gain one line under the specifications: "Matching weld-on hub: size E", linked to the hub page. The three Type 2 pages keep "on application".
- The first filter list has the same three values and heading; QD Hubs opens the hub page at the matching size, or without a size from M, N and P.

**Other**

- Sitemap 170 to 175 URLs, products 110 to 115; `llms.txt` and `llms-full.txt` list the hub page.
- New es, pt, nl and fr text needs native review.

## Approaches

- **A. One hub page with nine tiles (chosen by the owner).** Matches the combined data sheet and allows comparison between sizes.
- B. Nine hub pages: same pattern as the bushings, but 45 nearly identical pages, which search engines tend to skip.

## What it touches

- `products-bushings.js`: hub node; hub section taken out of the bushing pages.
- `build-product-pages.js`: grouped tiles, hub page layout, filter data. Tiles are keyed by size letter today, so bushing E and hub E need separate keys.
- `products-facets.js`, `products-swap.js`: the new first list, and the hub page as a 14th page in the exchange without page loads.
- `verify-products.js` and the unit tests: new checks for the above; the `#hub` checks move to the hub page.
- Browser check at 1280, 390 and 320 px on the category, hub and one bushing page, since the offline checks do not run the filter.

## Not in scope

Type 2 hubs, a metric hub series, Taper bushings, a new data sheet, changes to any figure.

## Open for the owner

- Hub tile label: `QD-HUB1-E SIZE`, or other wording?
- A render from the CAD model can replace the computed picture.
