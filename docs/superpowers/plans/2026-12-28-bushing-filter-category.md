# Bushing filter on the category page: plan

**Spec:** `docs/superpowers/specs/2026-12-28-bushing-filter-category-design.md`

**Constraints:** 5 languages; no new dependency; generated pages come from `npm run build-all`; `node verify-products.js` reports 0 failed; the filter data of the size pages does not change.

**Review focus:** inch to metric with a bore selected; Type 2 with Metric (no such size); crafted URL with no match; tile link carries no `type`; Back restores the selection.

1. **`products-facets.js`** (test: `test-products-facets.js`)
   - `choose` drops other lists only for the `units` column.
   - `reachable(col, rows, st, cols)`: options of a single choice that still lead to a row.
   - Grid mode when `filter-defs` has `grid: true`: rows come from `types[].rows`, results are `.tiles li[data-size]`.
2. **`products-bushings.js`, `products-data.js`**: `filterGrid: true` on the category, new name, strings `filter_count_sizes` and `filter_none_sizes`.
3. **`build-product-pages.js`**: `treeHtml` treats a `filterGrid` node as a leaf; `gridDefs(lang, n)` with columns units, type, bore, mbore (bores sorted by value); empty rail, filter slot and script on the page.
4. **`verify-products.js`**: menu without the sizes; checks for the grid page.
5. Build, verify, browser check at 1280 and 375 px, `handoff.md`, commit.
