# Bushings & Hubs: filter on the category page

Approved by the owner on 2026-12-28 (approach A). Small change.

**Why:** the side panel listed the 12 bushing sizes that the grid beside it already shows.

## Design

- Side panel, every product page, 5 languages: the category is a plain link, no arrow and no size list. Other lines are unchanged.
- The category is renamed from "Shaft Bushings" to "Bushings & Hubs" (owner, same day). The URL stays `/shaft-bushings/`.
- Category page: the filter takes the place of the Categories menu; the breadcrumb leads back up. Units, Type and Shaft Diameter narrow the grid.
- A panel, or a Size Class value, opens that size with units and diameter already selected.
- Size Class stays in the filter, so the panel matches the size pages.
- Inch bores show until Metric is picked. Count: "Showing 7 of 12 sizes". No match: message with a Clear button.
- Phones: closed bar above the grid. Without JavaScript the full grid shows.
- Not in scope: other product lines, a results table across sizes, filter behaviour on the size pages.

## Approaches

- **A. Extend `products-facets.js` (chosen):** one filter, same look and links; the size pages need a retest.
- B. A separate script for this page: size pages untouched, but two filters to keep in step.
