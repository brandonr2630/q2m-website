# Q2M Website — Handoff

*Last updated: 2026-12-29 · Session 28*

Sessions 1–19 are condensed into the history table and the lessons below. Per-session detail lives in git history (`git log -- handoff.md`).

---

## Quick Reference

| Item | Value |
|------|-------|
| Live URL | `https://www.q2m.io` (non-www and http both 301 → `https://www.q2m.io/`) |
| GitHub repo | `brandonr2630/q2m-website` |
| Default branch | `master` — protected, changes go through a PR |
| Deploy | Push to `master` → `.github/workflows/deploy.yml` → reusable workflow `brandonr2630/projects/.github/workflows/deploy.yml@master` → **SSH/rsync** to GreenGeeks (`/home/terranre/public_html/q2m.io`). Takes ~15 s. (The old cPanel Fileman API path was killed by the host WAF and replaced 2026-09-02.) |
| Merging | Auto-merge is allowed on the repo but is **not** switched on per PR. A new PR sits open until merged (`gh pr merge <n> --merge`). |
| Manual redeploy | Actions → Deploy to cPanel → Run workflow |
| Not deployed | `scripts/`, `server.js`, `convert-webp.js`, `implementation-guide.html` files, `docs/` (`exclude_extra` in `deploy.yml`), plus `.github/`, `.cpanel.yml`, `handoff.md`, `CLAUDE.md` (shared workflow's built-in exclude list) |

### Repo shape

- `index.html`, `depot.html`, `projects.html` are the **source** pages. `es/ pt/ nl/ fr/` are **generated** from them — never hand-edit those.
- After changing any source page or `listings.json`, regenerate and commit the source and generated pages together:

```bash
cd scripts
npm install          # first time only (cheerio, sharp)
npm run build-all    # build-lang-pages + build-depot-langs + build-projects-langs
```

- Source files use **CRLF** line endings. Scripts that rewrite them must preserve CRLF or the diff becomes the whole file.
- `README.md` was rewritten 2026-10-12 and is current. `sitemap.xml` `lastmod` dates come from git: run `npm run build-all` (or `npm run update-sitemap`) before committing page changes.

---

## Where Things Stand (2026-12-29)

**Live and healthy:** multilingual site (en/es/pt/nl/fr) with pre-rendered language pages for home, depot, projects, about, privacy, services and products; hreflang, canonicals, schema, sitemap (190 URLs: 130 products, 35 services, 25 others). Speed, measured in October before the Products pages: every page passes mobile LCP (home 1.1 s, depot 2.3 s, projects 2.0 s, CLS 0 — lab, Fast 3G, 4× CPU). Lighthouse on home: SEO 100, Best Practices 100, Accessibility 96.

**The real problem is visibility, not speed** (Search Console, 3 months to 2026-10-10):

- ~490 impressions, 9 clicks (≈1.8% CTR). **All 9 clicks came from Trinidad & Tobago** (59 impressions, avg position 3.8).
- Almost every named query is a brand search or a misspelling: `q2 machining`, `q2m`, `q²`, `q2m-enterprises`, `q machine`. There are **zero** category queries ("conveyor manufacturer Trinidad", etc.). Only ~90 impressions have a named query; the rest are anonymised.
- US (79) and the long tail of other countries are brand-name noise — "Q2" collides with unrelated things. Guyana/Suriname/Venezuela (target markets) show ~5 impressions combined.
- Indexing: **11 of 15 indexed, 4 "Discovered – currently not indexed"** (stuck for months). The 4 pages with no impressions are, by elimination, `/depot.html`, `/pt/depot.html`, `/fr/depot.html`, `/nl/projects.html` (unconfirmed — verify with URL Inspection).
- Dutch pages rank for generic used-equipment queries (`gebruikte industriële apparatuur` pos 5.9, `verkoop van tweedehands industriële apparatuur` pos 9.1) with no clicks — the translated-page strategy can rank.
- Mobile position is better than desktop (6.1 vs 13.4); 7 of 9 clicks were mobile.

**Products catalogue:** live, 28 pages in each of 5 languages (Open Items 2): gear reducers (OCR RP), cement silos, conveyor take-up assemblies, UCT bearings (built, not yet deployed), 12 QD bushing sizes and the QD weld-on hubs under Bushings & Hubs, and the dynamic cone penetrometer. The latest work is Session 28 (PRs #199-#206), all merged and deployed 2026-12-29. No pull request was open at that point.

**Waiting on the owner:** the Search Console follow-up (overdue, Open Items 1), the Business Profile and backlinks, native review of the translations, and the product inputs listed in Open Items 2.

---

## Open Items

### 1. Indexing & visibility (highest value)

- [x] **Indexing requested 2026-10-12** (URL Inspection → Request indexing) for `/depot.html`, `/pt/depot.html`, `/fr/depot.html`, `/nl/projects.html` and the other depot pages. `es/depot.html` was already indexed.
- [ ] **Follow up (was due by 2026-11-09, overdue):** Search Console → Pages: confirm "Discovered – currently not indexed" drops from 4 (footer language links live since PR #54). Re-inspect the depot pages (Test live URL): the **Product snippets / Merchant listings "7 invalid items"** errors came from the removed `Product`/`Offer` markup (PR #56). Google's *stored* copy still shows them until it recrawls — the live pages are clean (verified: no `Product`/`Offer` in any of the 5 depot pages). If Test live URL still reports errors, something else on the page triggers them.
- [ ] **Google Business Profile** — the Maps place ("Q2 Machines", linked in the schema `sameAs`) is **already claimed by the business**. Public view on 2026-10-12: category "Machine shop" only, 71 Warren Road, Bejucal, Cunupia, hours close 5 pm, phone (868) 230-9702 (all match the site), 19 photos, **no reviews/rating**, last owner post 2026-04-29, website link is bare `q2m.io`. Owner-only tasks (needs the Google login; cannot be done from the repo): add secondary categories (e.g. conveyor system supplier, industrial equipment supplier, steel fabricator, concrete plant), fill the services list and description, set the website to `https://www.q2m.io`, ask customers for reviews, post updates every few weeks. Site-side address match is done (PR #58).
- [ ] **Backlinks / directories** — regional trade directories and association listings (e.g. Caribbean Manufacturers Association). Low-authority domain; this is the biggest lever and no code change replaces it.
- [x] **Service pages (2026-10-12):** six pages x 5 languages live: `/services/conveyor-systems.html`, `concrete-plants.html`, `pumps-and-drives.html` (pumps + motors + gear reducers), `fabrication-and-machining.html` (machine shop + fabrication & welding), `structural-steel.html`, `geotechnical-equipment.html` (+ es/pt/nl/fr). Built by `scripts/build-service-pages.js` from `scripts/service-pages-content.js` (pages 1-2) and `service-pages-content-more.js` (pages 3-6); shell, nav and footer come from `about.html`, language pages have no client-side translation, part of `npm run build-all`. Pages 3-6 take their bullet lists from the homepage service-card strings (`supplyKeys`/`doKeys`, e.g. `c4_p1`), so they match the cards in every language (Title Case; pages 1-2 use sentence case, harmonise later if wanted). Optional page fields: `supplyNote(Html)`, `house` or `where`, `project`. To add a page: add a `PAGES` entry (all 5 languages), its URLs to `sitemap.xml`, a `svcp_*` link on the homepage row, `llms*.txt`, and its `serviceParam` to the `?service=` map in `index.html`. Content uses only site facts (no capacities, standards beyond those already on the site, or client names). nl/fr wording needs a native check. The **`/services/` hub** (`services/index.html`, `/es/services/` etc.) is built by the same script from `scripts/service-hub-content.js`: cards come from the six pages (name = heading, text = meta description) and the "how we work"/"where we work" blocks reuse `about.html` strings, so a new page appears on the hub automatically. Service pages' breadcrumbs are Home > Services > page, the hero label links to the hub, and the nav/footer "Services" link on these pages opens the hub. **Products pages:** see Open Items §2.
- [ ] **Search Console housekeeping** — confirm the Domain property is verified (DNS TXT) and `sitemap.xml` is submitted and shows 175 discovered URLs (resubmit it: 90 more since 2026-12-07).
- [ ] **Re-pull the Search results export** (was due about 2026-11-09, overdue; Performance + Pages) and compare with the baseline above. Most queries are anonymised in exports.
- [x] **"Q2 Machining"** (16 impressions, the #1 query): owner confirmed 2026-10-12 it is an acceptable name if it helps searchers find the business. Added as `alternateName` on the `Organization`/`LocalBusiness`/`WebSite` nodes, to the first FAQ answer in all 5 languages (visible + `FAQPage` schema, kept identical) and to the `llms.txt`/`llms-full.txt` intro. It is **not** in titles or headings. Re-check the query in the next Search Console export.

**Company name (2026-12-22):** written **Q2 Machines** everywhere (site, meta tags, schema, llms files, all 76 data sheets), not Q² Machines, by owner decision. The logo artwork keeps its raised 2. Older notes in this file and in `docs/` still say Q².

- [x] Silo data sheets rebuilt from the current script on 2026-12-22 (page 2 wind and seismic blocks, Eurocode 8 leg selection sentence; no design values changed). Rebuild with `python3 scripts/build-silo-datasheets.py` (needs the Liberation Sans Narrow font).
- [x] Eurocode 8 sentence on page 2 approved by the owner (2026-12-22), with "Type 1 spectrum" added. The download column on the silo page is on again.

### 2. Products catalogue (Sessions 23-27)

The old section (PR #92) was removed 2026-10-14 and replaced by a clean-sheet catalogue (spec `docs/superpowers/specs/2026-10-14-products-catalogue-design.md`, plan `docs/superpowers/plans/2026-11-04-products-catalogue-stage-1-3.md`). Stages 1-3 are built; search (stage 2 of the spec's roadmap) is not.

**What exists (26 pages in each of 5 languages, 130 in all; gear reducers first, the other lines further down):**

- Three levels: hub `/products/` (tile grid of top-level categories), category `/products/gear-reducers/` (breadcrumb, intro, tile grid of children), family `/products/gear-reducers/ocr-rp-series/`. Same URLs under `/es/ /pt/ /nl/ /fr/`.
- A Categories tree in a 240 px left rail on desktop (on family pages with a table the tree sits in `#specs` and the rail holds the filters); stacked above the content on phones.
- OCR RP Series family page: summary, facts strip, hero image, a **280-row rating table** (model, size, ratio, n2, n1, kW, torque; sticky header and sticky model column), client-side filters (size select; ratio, kW and torque min/max; Clear; state kept in the URL, other query params preserved), a "Download data sheet" link per model row, pointing at the language-matched PDF in `assets/products/ocr-rp/datasheets/` (the PDFs are the dimension source; the on-page drawings and lightbox were removed 2026-11-07), the migrated OCR copy (how it works, build, applications, support, FAQ with matching `FAQPage` schema), CTA.
- Every row has a **Request quote** link `/<lang>/?service=reducers&item=<row id>#contact`: the home page selects "Mechanical Power Transmission Equipment" and starts the message with `quote_prefill` (`Enquiry about RP85-3.64-110: `). Nothing is submitted.
- Products nav item (desktop + mobile menu) and footer link on every page; `nav_products` key in all 5 languages.
- `sitemap.xml` has a generated block between `<!-- products:start -->` and `<!-- products:end -->` (115 URLs, sitemap total 175). `llms.txt` and `llms-full.txt` have a generated block between `# products:start` and `# products:end`. Both are rewritten by `build-product-pages.js`; do not hand-edit inside the markers.
- No `Product`/`Offer` schema (prices are on request); `BreadcrumbList`, `FAQPage` where there is a FAQ.

**Where things live (`scripts/`):**

| File | Role |
|------|------|
| `products-data.js` | All content: `UI` strings (5 languages), `HUB`, `NODES` (tree nodes: categories and families, copy, images, spec columns, brand link) |
| `products-tree.js` | Tree helpers and validation (ids, parents, URLs, published nodes) |
| `products-data/ocr-rp-rating.csv` | Source rating table (long format: table, source_page, size, ratio, quantity, unit, value) |
| `products-data/ocr-rp-rows.js` | Generated rows (do not edit by hand) |
| `import-spec-table.js` | CSV → rows module |
| `build-product-images.js` | Builds `assets/products/ocr-rp/` (tile, hero) from the source folder; run by hand |
| `build-product-pages.js` | Generates the 115 pages (and the small redirect pages at old addresses), the sitemap and llms blocks; part of `npm run build-all` |
| `products-filters.js` | Client filter script, inlined into family pages at build time (no extra request) |
| `verify-products.js` | Offline checks (structure, table, nav, tree, breadcrumbs, i18n, sitemap, llms, tracking, contrast, assets); must report `0 failed` |
| `test-*.js` | Unit tests for the data, tree, importer and filters (`node test-products-data.js` etc.) |

`assets/ocr/` is the OCR source material (catalogue PDF, `pics/`, `dims/`), kept in the main checkout only. It is **git-ignored and not deployed**; `build-product-images.js` reads it from `OCR_SRC` (default `Z:/09-DevPro/projects/q2m-website/assets/ocr`). Only the generated images in `assets/products/ocr-rp/` are committed.

**How to add a model (row):** add its rating lines to `products-data/ocr-rp-rating.csv`, re-import (below), then `cd scripts && npm run build-all && node verify-products.js`.

**How to import a new table:** `cd scripts && npm run import-table -- products-data/<file>.csv products-data/<file>-rows.js`, then `require` the new module as the family node's `specs.rows` in `products-data.js`.

**How to add a product line (category or family):** add the node to `NODES` in `products-data.js` (names, intro/copy in all 5 languages, parent, tile image; for a family also spec columns and rows), add its images under `assets/products/<line>/`, then `npm run build-all` and `node verify-products.js`. Pages, tree, tiles, sitemap and llms blocks follow from the data; the validator refuses a node with missing languages or an unknown parent.

**Single/double reduction:** the rating table has **no stage column**. The source CSV distinguishes `rating_single_stage` and `rating_double_stage` blocks, but that grouping from the extraction is unverified, so rows and columns carry no stage label. The migrated OCR copy keeps the catalogue statement that efficiency is about 0.98 single-stage and 0.96 double-stage.

**Verified locally (Sessions 23-24; merged 2026-11-05, live check still to do):** layout at 1280/390/320 px in en/nl/fr, filters by keyboard, quote links in en/nl/fr, Lighthouse mobile (numbers in the Session 23 entry). Not yet verified on the live site.

**Silos line (live since 2026-12-07, PR #119):** `/products/silos/` and `/products/silos/cement-silos/` in 5 languages. Content is in `scripts/products-silos.js`, sizes in `scripts/products-data/silos.json`, images from `node build-silo-images.js`. Nodes with `layout: 'silo'` use their own layout (render, facts, to-scale elevations, 7-row table with filters for capacity, diameter and height, a capacity unit selector (t, cement bbl of 376 lb, imperial ton), a technical overview with an animated 3D cutaway on the Silos category page (`products-silo-intro.js`, `products-silo-cutaway.js`; mesh from the 6010 CAD parts via `export-silo-mesh.py`), equipment, construction, delivery, applications); quote links use `?service=concrete`. Spec: `docs/superpowers/specs/2026-12-07-silo-page-design.md`.

**Take-up assemblies (2026-12-29, owner request):** `/products/bulk-material-handling/conveyors/components-hardware/take-up-assemblies/`, with the new categories Conveyors and Components & Hardware. One page for the frames TU207 to TU215, 11 inch and 11 metric models. Content in `scripts/products-takeup.js`, layout `takeupHtml()` in `build-product-pages.js`. The table has a data sheet link per model and no quote column (owner request). Filter (owner's order): Inch / Metric, Shaft Size, Travel, in `scripts/products-takeup-filter.js`; Clear All shows only while something is chosen (owner: leave it so); the shaft size is matched to the bearing bore, so a metric model then names only the bearing that fits (45 mm: UCT209). Address: `?units=metric&shaft=45&travel=450`. Figures come from the owner's eight data sheets, which are also the downloads (English only). New issue: `python scripts/import-takeup-sheets.py "<TAKE-UP ASSEMBLIES/Product Data Sheets>"`, then `node build-takeup-images.js`, `npm run build-all`, `node test-products-takeup.js` and `node verify-products.js`.

- [ ] Take-up assemblies: owner check of the applications list and FAQ, which go a little beyond the sheets; native review of es, pt, nl and fr; rated pull is "on application" until the owner has a figure.

**UCT bearings (2026-12-29, owner request):** `/products/bulk-material-handling/conveyors/components-hardware/bearings/uct-take-up-bearings/`, with the new category Bearings under Components & Hardware. One page for UCT204 to UCT217: 31 inch unit numbers and 14 metric. Content in `scripts/products-uct.js`, layout `uctHtml()` in `build-product-pages.js`; the filter is the take-up page's, without travel. Choosing a shaft leaves its unit numbers and marks their housing in the dimensions table; the frame column links to the take-up page. Figures come from the owner's combined data sheet, also the download (English only). New issue: `python scripts/import-uct-sheet.py "<TAKE-UP ASSEMBLIES/Product Data Sheets>"`, then `node build-uct-images.js`, `npm run build-all`, `node test-products-uct.js` and `node verify-products.js`.

- [ ] UCT bearings: owner check of the names given to the dimension letters (the sheet has letters only), the applications list and the FAQ; native review of es, pt, nl and fr.

**No flash between catalogue pages (2026-12-29, owner request):** every Products page holds its first paint until the end of the page is parsed (`rel="expect"`, `#page-end`, which must stay the last element in `<body>`), then cross-fades from the old page; tiles and menu links load the page ahead on hover (`STEADY_HEAD` and `AHEAD` in `build-product-pages.js`). Tested in Chrome only. Browsers without these features load pages as before. The bushing grid keeps its own exchange (`products-swap.js`).

**Listing pages** (hub and categories) show the tiles first, then the heading and text (owner request, 2026-12-22). **Categories follow the landing page (2026-12-22):** top-level Products categories use the landing page service card names in every language (`card` field, checked by `verify-products.js`): Bulk Material Handling Systems > Silos > Cement Silos, Mechanical Power Transmission Equipment > Gear Reducers > OCR RP (landing page card and quote form option renamed to match, 2026-12-22), and Geotechnical Testing Equipment. The two new parents are in `scripts/products-categories.js`; add a category there only when it has a product. The side panel uses the short `menu` label where a node has one, so every item stays on one line (owner request); headings, tiles and breadcrumbs keep the full `name`. Paths elsewhere in this file that start `/products/silos/` or `/products/gear-reducers/` are the old ones. Old URLs 301 in `.htaccess` and also hold small generated redirect pages (`MOVED`). **Never move a page by deleting the old file:** the deploy uses `git diff --diff-filter=ACM`, which skips renames, so the new page would not be uploaded; deleted files also stay on the server.

**Shaft Bushings line (2026-12-22):** Mechanical Power Transmission Equipment > Shaft Bushings > QD Bushings, Type E (Type SF: see below). The page follows the owner's data sheet, which is also its download (`assets/products/qd-bushings/datasheets/`, English only). Content in `scripts/products-bushings.js`, the 39 bores in `products-data/qd/e-bores.json`, images from the sheet's own artwork via `node build-qd-images.js`. Family options used: `compact` (small image beside the title), `drawing` (drawing beside the dimensions table, owner request: both must fit on one screen; specifications and download go above the drawing, the bore table directly below), `sheet` (download button), `geomFirst`, `copy.geomExtra`, `copy.specH`. The bore table has no quote column (`rowLinks: false`, owner request). Sheet of 2026-12-23: ductile iron A536 65-45-12 only (no steel), black oxide, 20,000 lb·in all bores, tolerances, hardware included. No note about shaft or key torque limits on the page or sheet: owner decision, shaft and key selection is the client's responsibility. Page drawing (`bushing-drawing`, renamed so browsers drop the old picture): F is above E, owner request, in the PDF too. The PDF is the owner's with two edits, "Q²" to "Q2" in the subtitle and F above E: check both when a new issue arrives. `calc-qd-torque.js` is a separate working estimate. **Open:** the sheet's taper tolerance (±2' per side) is tighter than the draft drawings' end diameters (±.002) allow. The conveyor service page links here.

**QD hubs as their own product (2026-12-28, owner request):** page `/products/power-transmission-equipment/shaft-bushings/qd-hubs/`, all nine Type 1 sizes in two tables; `?size=E` marks a row. Content in `scripts/products-hubs.js`, figures in `products-data/qd/hubs.json`, layout `hubsHtml()` in `build-product-pages.js`. The first filter list is headed "Bushings and Hubs" with QD, Taper and Hubs side by side (owner request); Hubs leaves only Inch, Type 1 and sizes JA to J, without shaft diameter. The category grid has two headed groups, 12 bushings and 9 hubs (`QD-HUB1-E SIZE`); all hub tiles open the one page. The nine Type 1 bushing pages link to the hub of the same size in place of their former `#hub` section; Type 2 hubs stay on application. The 3D picture is computed from the size E figures by `python scripts/render-qd-hub.py`, then `node build-qd-images.js`; a render from the owner's CAD model can replace `products-data/qd/type-1-hub-render.png`. Design: `docs/superpowers/specs/2026-12-28-qd-hubs-page-design.md`. This replaces the notes below on `#hub` sections. es, pt, nl and fr need native review.

**Bushings & Hubs filter (2026-12-28, owner request):** the category "Shaft Bushings" is now named "Bushings & Hubs" (es Bujes y Cubos, pt Buchas e Cubos, nl Klembussen & Naven, fr Bagues & Moyeux; nl and fr need native review); its URL stays `/shaft-bushings/`. The side menu no longer lists the sizes, and on the category page the bushing filter takes the place of the menu and narrows the grid (units, type, shaft diameter); tiles and size classes carry the selection to the size pages. Switched on by `filterGrid: true` on the category node: `gridDefs()` in `build-product-pages.js`, grid mode in `products-facets.js`, checks under "filter grid" in `verify-products.js`. Notes below that mention "Shaft Bushings" mean this category.

**Bushings & Hubs article (2026-12-28, owner's text and drawings):** the category page has an article under the tiles, "Bushings and Hubs", in `scripts/products-bushings-intro.js`. The English is the owner's, word for word; es, pt, nl and fr are translations and need native review. The two drawings are in `assets/products/shaft-bushings/`: the English SVG files are the owner's originals, and `node build-bushing-figures.js` makes the other languages from them (run it after a change to a drawing or a label). The drawings show small (`show` in the same file, owner request); a click opens them over the page with a Close button (`scripts/products-enlarge.js`). The article describes taper bushings, which have no product page yet (Taper is not clickable in the filter).

**Filter By / Clear All (2026-12-28, owner request):** the filter heading reads "Filter By" (was "Filter models"), with "Clear All" beside it while any filter is on. It resets the filter; on the bushing size pages and the hub page, which are choices themselves, it always shows and leads back to the Bushings & Hubs page (`home` in `#filter-defs`). The new nl and fr wording needs native review.

**Bushing size pages, bores first (2026-12-28, owner approved from a trial page):** all 12 size pages use `layout: 'bores'` (`boresHtml()` in `build-product-pages.js`): bore table beside the filter, then the dimensions table with the drawing at the far right at half the column width (owner request), specifications below them, the other sections folded (`<details>`; a link such as `#hub` opens its section). One series shows at a time, inch unless Metric is chosen; inch is not counted as a filter and stays out of the address. The data sheet is a line with the PDF icon at the head of its table (one sheet per series). Removed: facts strip, model column, "Request a quote" button. This replaces the section order, facts and data sheet buttons in the notes below. The checks in `verify-products.js` read the HTML only: after a change to `products-facets.js`, open a size page and the category page in a browser, since a script error leaves the page without a filter while all checks pass.

**Watermark on the QD drawings (2026-12-28, owner request):** `build-qd-images.js` puts a faint Q2M logo in its own blue and gold behind the lines of the 12 bushing drawings and the hub drawing (`STRENGTH` 0.12; the first version in grey looked off to the owner). It is part of the image files; the source artwork in `products-data/qd/` and the PDF data sheets have none.

**No flash between bushing sizes (2026-12-28, owner request):** `scripts/products-swap.js` (inlined after the filter on the category and the 12 size pages) fetches the chosen page of this site and exchanges `<main>` in one step instead of loading a page; address, title, language links and Back follow, and any error falls back to a normal load. `products-facets.js` starts again on the new content through `window.q2mFilter`. A new inline script that a bushing page needs must also be on the other 12, since moving between them runs no page load. `verify-products.js` allows this one same-site fetch; everything else that stores or sends data stays forbidden.

**Alt texts in all languages (2026-12-28, owner request):** project photos have `imageAlts` plus `imageAlts_es|pt|nl|fr` in `projects.json` and, the same, in `projects.html`; depot items have `alt` plus `alt_es|pt|nl|fr` in `listings.json`; the share picture text is in `scripts/share-alts.js`; product grid pictures use `tileImage.alt`. The 62 English project texts were rewritten from the photos, since many described something else. `node test-alt-texts.js` fails on a missing or untranslated text. New texts in es, pt, nl and fr need a native check. Fixed on the way: photos on the translated Projects and Depot pages were broken (relative addresses; now `fromRoot()`), and the translated Projects pages started in English. Since the same day the depot also shows item titles and descriptions (`title_xx`, `description_xx`), badges and counters in the page's language, its New/Used filter works again (`condition` is compared in lower case), and Home, Services and Contact on the translated Projects and Depot pages stay in the language.

**QD Type SF page (2026-12-23):** `/products/power-transmission-equipment/shaft-bushings/qd-sf-bushings/`, 31 inch bores (`products-data/qd/sf-bores.json`), 11,000 lb·in, same layout and text as Type E, with its own weld-on hub section. All QD pages come from `family()` in `scripts/products-bushings.js`; figures per type are in `TYPES`, so a further size needs an entry there, a bores file and artwork. The E page keeps its URL and is now named "QD Bushings, Type E"; the conveyor service page links to the Shaft Bushings category. For a new issue of the SF sheets run `python scripts/import-qd-sheets.py SF <bushing.pdf> <hub.pdf>` (makes the site PDFs with the two standing edits, "Q²" to "Q2" and F above E, and the drawings), then `node build-qd-images.js`; bores and dimensions are updated by hand. **Filters (2026-12-23, owner request, pattern of the McMaster-Carr QD bushing page):** click lists for bushing type, shaft diameter, keyway width and keyway depth. Several values per list; values that no longer apply are hidden; a list folds to its selection with "+ Select more"; the type links carry the selection to the other page and show only when that type has a match. A "Show results (n)" button is pinned to the foot of the panel; it scrolls to the bore table and hides while the table is on screen. Script `scripts/products-facets.js` (tests: `test-products-facets.js`), switched on by `specs.facets` plus `filter: 'list'` on the columns; the gear reducer and silo pages keep `products-filters.js`. The panel replaces the Categories tree in the rail. `rowOrder: true` keeps list values in table order, needed for fractions.

**QD size order (2026-12-23, owner request):** tiles, menu, bushing type filter and FAQ run from the smallest QD size to the largest (SK, SF, E, F). `BY_SIZE` in `scripts/products-bushings.js` sorts by the large end of the taper, so a new entry in `TYPES` takes its place without an order number.

**QD Type SK page (2026-12-23):** `/products/power-transmission-equipment/shaft-bushings/qd-sk-bushings/`, 29 inch bores from 1/2 to 2-7/16 in (`products-data/qd/sk-bores.json`, checked against the owner's 29 bore drawings), 7,000 lb·in. New issue of the sheets: `python scripts/import-qd-sheets.py SK <bushing.pdf> <hub.pdf>`, then `node build-qd-images.js`.

**QD Type F page (2026-12-23):** `/products/power-transmission-equipment/shaft-bushings/qd-f-bushings/`, 43 inch bores from 1 to 4 in (`products-data/qd/f-bores.json`, checked against the owner's 43 bore drawings), 30,000 lb·in on keyed bores. The 4 in bore has no keyway, key or set screw (`keyless`): its keyway cells are "—", which is not a filter value, and its torque is on application. New issue of the sheets: `python scripts/import-qd-sheets.py F <bushing.pdf> <hub.pdf>`, then `node build-qd-images.js`.

**Type E bushing sheet R1 (2026-12-24, drawings Rev-03):** 39 bores (2-7/8 in added), dimension B is the taper diameter at 0.313 in from the flange (`gauge`), taper length F 1.563 in (was 1.625), new bore and keyway tolerances to MPTA-B1c-2010, taper to MPTA-B6c-2020, new drawing and render. The wording that differs from the other types is in `TYPES.E` (`typeName`, `boreTol`, `keyTol`, `mpta`). The sheet needs neither standing edit, so the site PDF is the owner's file as it is. It has inches only: the page's mm are converted. New issue: `python scripts/import-qd-sheets.py E <bushing.pdf> <hub.pdf>`, then `node build-qd-images.js`.

**Units filter on QD pages (2026-12-25):** Tiles on every product grid carry their name centred in dark blue on an ivory strip (owner choice, 2026-12-26: the blue strip was lost on the blue page, gold was too loud). Every panel is a golden rectangle (1:1.618, owner rule): picture area on top, 64px label strip below (room for three lines at 14px), same size on every grid; `tileImage.fill` crops a scene picture to fill its area. Grid tiles on the Shaft Bushings page have pictures at 85% with the size letter in dark blue on an ivory tag in the top left corner and read `QD-TYP1-E SIZE`, centred, with only the word SIZE translated (`tileLabel`, owner nomenclature); page names and the side menu keep their wording. The page header reads `QD Bushings | Type 1 - Size JA` (owner nomenclature, translated; `pageHeader`), 32px with a 150px picture beside it. Order (owner requests, 2026-12-26): Bushing (QD, Taper), Units, Type (1 to 3), Size Class (JA to S), Shaft Diameter; no key or keyway lists. Types and size classes follow MPTA-B6c-2020 (`QD_CLASSES`). Values with nothing to show stay visible but are not clickable: Taper, Type 3, W and S. A new size in `TYPES` becomes clickable by itself, and so do the types; Taper needs a link once it has pages. Inch / Metric choice in `products-facets.js`. Metric rows come from `node.metric.bores` (table in `#metric`, attribute `data-mbore`; URL `?units=metric&mbore=50`). A section with no match is hidden. Every size shows just Inch and Metric (owner request, 2026-12-26): a unit it does not have gives no rows, and the sizes that have it stay clickable. A `metric` entry in `products-bushings.js` gives a size its own metric lists.

**QD sheets reissued (2026-12-28):** all 21 PDFs replaced, same file names; no dimension, bore, weight, screw or torque changed. Type 1 is now offered in ductile iron or steel AISI 1045 (`MATERIAL`, `IRON`, `WEIGHTS` in `products-bushings.js`; the weights are those of ductile iron, steel is about 9% heavier) and has one weld-on hub for standard or reverse mounting. Type 2 stays in ductile iron only, its weld-on hub is on application, and only the bushing is drilled to order for reverse mounting. Hubs: see the next note.

**Units on QD pages (2026-12-28, owner request):** dimensions are never converted: inches only in the inch series and the weld-on hubs, mm only in the metric series. Weights (lb, kg) and torque (lb·in or lb·ft, N·m) are given in both. The fitting steps serve both series and name them where the torque differs (size F: 9/16 in screws 75 lb·ft, M16 screws 149 N·m). A test checks it.

**Combined Type 1 hub sheet (2026-12-28):** one sheet (`assets/products/qd-hubs/datasheets/`, owner folder `HARDWARE/HUBS/Product Data Sheets`) replaces the four hub sheets of 2026-12-23, and all nine Type 1 pages have the `#hub` section. One hub serves standard and reverse mounting: three tapped and three clearance holes. Figures in `products-data/qd/hubs.json`, one shared drawing. New issue: `python scripts/import-qd-hub-sheet.py <hub pdf> <Template/hubs/QD-Hub-Type-1-inch.json>`, then `node build-qd-images.js`. The old PDF URLs redirect (`.htaccess`). This replaces all notes below on hub sheets and hub sections; do not use the hub part of `import-qd-sheets.py`.

**Type 2 sizes M, N and P, inch only (2026-12-27):** new pages `qd-m-bushings`, `qd-n-bushings` and `qd-p-bushings` from the owner's three sheets (40, 30 and 35 bores). Type 2 differs from Type 1: four cap screws go through the hub into the threaded flange holes, and for removal two of them go into threaded holes in the hub (MPTA-B6c-2020, Tables 4 and 5), so these pages have their own texts (`two`, `HOW_2`, `REMOVE_2` in `products-bushings.js`). In the filter, Type 1 and Type 2 now link to the smallest size of that type with a match. No metric series, W or Type 3 sheet yet: a metric sheet needs a `metric` entry in `TYPES` (check the Type 1 wording in `metricCopy`: 3 screws, jacking holes) and `metric` in `SIZES` of the importer. Import: `python scripts/import-qd-type1-sheets.py <folder> M N P`, then `node build-qd-images.js`.

**Full Type 1 range, inch and metric (2026-12-27):** all nine sizes JA, SH, SDS, SD, SK, SF, E, F and J have both series on their page, from the owner's 18 sheets; J is a new page (`qd-j-bushings`). This replaces what is said below on metric only pages, on differences between the inch and metric dimensions (there are none now), and on the archived F and SK inch sheets (old URLs redirect in `.htaccess`). Update: `python scripts/import-qd-type1-sheets.py <Product Data Sheets folder>` copies the PDFs, writes all bore tables from the owner's `Template/products/*.json` after checking each figure against the PDF, and takes the artwork from the inch sheets; then `node build-qd-images.js`. Dimensions, screws and torque go into `TYPES` by hand. The bores without keyway are read from the table (`None` on the sheet, "—" on the page). Metric size F uses M16 screws at 149 N·m, inch size F 9/16 in at 75 lb·ft (owner's sheets). Hub sections stay on SK, SF, E and F only. All page text says `Type 1 - Size JA` (`sizeName`), never "Type JA"; a test checks it.

**"QD Type 1" sheets, Types E (inch and metric) and SF (2026-12-25):** current sheets, under the owner's file names; the old PDF URLs redirect (`.htaccess`). Import: `python scripts/import-qd-type1-sheets.py <folder>`, then `node build-qd-images.js`; bores and dimensions by hand. This replaces what is said above on the E R1 and SF sheets. SF body changed (A 0.500, E 1.438, F 1.125, L 1.938 in) and all 31 weights. These sheets give no bore, keyway or taper contact tolerance, so those rows are gone from both pages; they add lock washers, fully threaded screws, and hubs for standard or reverse mounting (`sheet1` in `TYPES`). All PDFs are as issued (the owner put F above E in the SF sheets on 2026-12-25). **Metric series:** `TYPES.E.metric` and `TYPES.SF.metric` (11 bores each, `e-` and `sf-metric-bores.json`) give section `#metric` on the page with its own specifications, dimensions, bores and download.

**Metric sheets SK, SDS, SD, SH, JA (2026-12-26):** SK has a metric section (12 bores) on its page; its inch sheet is still the archived issue of 2026-12-23. JA, SH, SDS and SD are new pages with only the metric series: an entry in `TYPES` without `rows`, so the metric table is the main table (`specs.facets.units: 'metric'`), there is no `#hub`. When their inch sheets come, add `rows`, `dims` and the rest as for SF. The owner also revised the SF metric sheet: A 14.3 (was 12.7), L 50.80 (was 49.21) mm and the weights. A and L now differ from the SF inch sheet, and E, F and L of SK metric differ from the SK inch sheet; the pages say so. The importer takes the captions out by redaction, as the new sheets encode text differently.

- [x] QD SF flange: 14.3 mm (0.563 in) on both sheets since the inch sheet of 2026-12-26.
- [x] Deploy skipped renamed files (a metric E sheet went missing live, 2026-12-25). Fixed in the shared workflow with `--no-renames` (brandonr2630/projects#5).
- [x] (Done 2026-12-28.) Hub sheets: on 2026-12-25 the owner moved all four to `HUBS/Archive`, with a reissue in the "QD Type 1" format (MPTA-B6c-2020; SF bores B 3.123, C 3.045). No current issue yet: import the new ones when they come, and add the standard mounting hub.

**Types F and SK, second issue (2026-12-23, drawings Rev-02):** weights revised, dimension B is now the taper diameter at a set distance from the flange (`gauge`), new "Taper size" row (MPTA-B6i), and both hubs are no longer on application: hub sections and hub data sheets added, from the owner's `HARDWARE/HUBS` folder.

- [x] QD: the first FreeCAD files had twice the standard taper (`Pad002` -3.576 per side; correct is -1.79). The data sheet gives the correct taper; owner reports all drawings corrected (2026-12-22).
- [x] QD: Type F and its metric bores (done 2026-12-27).
- [ ] QD: native review of es, pt, nl and fr, including the steel, hub and mounting wording of 2026-12-28; translated data sheets if wanted.
- [ ] QD: waiting on owner's sheets for metric Type 2, size W, Type 3 (S) and a metric hub sheet.

**Weld-on hub (2026-12-22):** section `#hub` on the QD page (`hub` / `copy.hub`), made to order, ASTM A36. Data sheet from `python3 scripts/build-qd-hub-datasheet.py`; drawing from the owner's FreeCAD model `QD-E_HUB` (corrected taper 1.79 per side, 6.25 / 6.00 in, holes tapped through).

- [x] Type E hub: section and data sheet updated to the owner's hub sheet of 2026-12-23 (B 3.832, C 3.730 in, 20,000 lb·in, new drawing), 2026-12-24. `build-qd-hub-datasheet.py` is superseded: do not run it.
- [ ] Hub: manufacturing tolerances still open on the owner's drawing; test-fit the first hub with a genuine QD E bushing.

**Geotechnical line (added 2026-12-22):** `/products/geotechnical-testing-equipment/` and `/products/geotechnical-testing-equipment/dynamic-cone-penetrometer/` in 5 languages. Content is in `scripts/products-geotech.js`, images from `node build-dcp-images.js` (own schematic, figures only, one image for all languages). The family uses the standard layout plus an optional `copy.geom` requirements table (`#geometry`) and `copy.heroCaption`; `quoteItem` prefills the enquiry. Since 2026-12-22 it uses the QD layout (`compact`, `drawing`): schematic beside the geometry table. The geotechnical service page links to it.

- [ ] **DCP: replace the generic content with the Q2M unit** (owner is preparing drawings). All figures on the page are ASTM D6951/D6951M requirements, attributed to the standard; nothing claims our unit conforms. Needed: drawing or photo (tile + hero), overall dimensions, materials, assembled mass, kit contents, whether the 4.6 kg hammer, disposable cones and extraction jack are offered, and confirmation of conformity.
- [ ] DCP and geotechnical category text: native review of es, pt, nl and fr.
- [x] Silo data sheets linked from the table since 2026-12-22 (one sheet per size, both leg versions, in the page language).
- [x] The "40 ft flat rack" wording, which did not match the shipping widths (2.76 to 3.88 m, over-width), is in none of the 35 published silo data sheets (checked 2026-12-28).
- [ ] Confirm the claim "compliant with US and European design and safety standards" (published); native review of silo es/pt/nl/fr text.
- [ ] Search Console: request indexing for the silo, take-up assembly, bushing and geotechnical pages (sitemap: see Open Items 1).
- [ ] The hub text says equipment comes "from manufacturers it represents"; silos are Q²M's own.

**OWNER TODO (Products):**

- [ ] Native review of nl and fr (and es, pt) strings: the `UI` keys in `scripts/products-data.js` (`products`, `all_categories`, `categories`, `crumb_home`, `request_quote`, `filter_models`, `filter_all`, `filter_clear`, `filter_count`, `filter_none`, `filter_min`, `filter_max`, `filter_active`, `col_*`, `spec_caption`, `crumbs_label`, `specs_heading`, `dims_heading`, `dims_weight`, `enquire_cta`, `brand_link`), the `HUB` and category texts, `nav_products` and `quote_prefill` in `index.html` translations. Terms to check in particular: **gear reducer**, **shaft-mounted**, **torque arm**, **rated power**.
- [ ] Native review (nl, fr) of the data sheet text in `scripts/datasheet_strings.py` and the `datasheet_download` label (see Session 25).
- [ ] Search Console → URL Inspection → Request indexing for the 5 hubs and the gear reducer category and family pages.
- [ ] Search across the catalogue (spec stage 2) is **not built**.
- [ ] Delete stale files from the server by hand in cPanel File Manager (older copies of `docs/`, `handoff.md`, `CLAUDE.md` from earlier deploys). The deploy uses `--diff-filter=ACM`, so deleted or renamed files are never removed on the server, and these are still live (checked 2026-12-28: `/handoff.md`, the May version, `/CLAUDE.md`, `/README.md` and `/docs/superpowers/plans/2026-10-13-products-ocr-reducers.md` all answer 200).
- [x] Quote-link scroll (found Session 23) fixed in 0f3ebc6, which removed the `setSelectionRange()` call from `prefillQuoteMessage()` in `index.html`. The 0f3ebc6 implementer could not reproduce the original mis-landing in its own hidden pane; the final reviewer measured `#contact` landing at the top in Chrome; re-check on the live site after deploy. Original symptom: on `/?service=reducers&item=…#contact` the page does not end at the contact form (measured: form top 1450-2300 px below the viewport top after load, vs 0 px for `?service=pumps#contact`). Cause: `msg.setSelectionRange()` in `prefillQuoteMessage()` in `index.html` stops Chrome's fragment scroll; with that call stubbed out the page lands on the form. The prefill itself works.

**Pre-existing issues found during the build (not Products code):**

- `index.html` ends without `</body></html>` and has an unterminated `<!-- Scroll ` comment (same on `origin/master`).
- The hamburger button is partly off-screen at 320 px (measured 310-342 px on a 320 px viewport on depot and Products pages), so the menu cannot be opened on 320 px phones.
- (Fixed 2026-12-28, #185.) Photos on the language projects and depot pages returned 404.
- The language auto-redirect drops `?service=&item=` on the first view of an English URL for non-English browsers (language pages' own quote links are already prefixed, so the normal path is unaffected).
- Footer contrast fails Lighthouse on every page (`.footer-name` #c49b00 on #f4f3ef 2.35:1; the "Gloria Patri" line #999 on #f4f3ef 2.56:1); this is why Accessibility is 96-97, not 100.
- (Fixed 2026-12-29, #201.) `llms.txt` failed Lighthouse's `llms-txt` audit because it had no Markdown links.
- (Fixed 2026-12-29.) The web-font swap shifted the layout on load. `assets/fonts.css` now holds stand-ins (Arial, Roboto) scaled to each web font; a new font needs its own stand-in there and in the font-family lists.
- (Fixed 2026-12-29.) `projects.html` downloaded all 62 slides at full size on opening (15.5 MB). It now loads small copies, and only the slide in view and its neighbours (hidden slides are `display:none`, so lazy loading skips them).
- Internal and unused files are still on the server; `.htaccess` answers 410 for them since 2026-12-29 (notes, `ARCHIVES/`, `DEPOT/`, `depot-photos/`, full-size photos). The deploy never deletes files. The GitHub repository is public, so tracked files can still be seen there; at least 13 of the old photos carry GPS locations.
- Git on the Z: drive can read stale file sizes: run `git update-index --really-refresh` before `git add`.

### 3. Technical SEO / performance

- [ ] **Unique `og:image` per page** — depot and projects reuse the homepage `og_banner.jpg`.
- [x] **Slideshow photos (2026-10-14, Session 22):** the 20 About slides are now real `<picture><source type="image/webp"><img alt width height>` elements with per-language alt text (`scripts/slide-alts.json`, 5 languages; **nl/fr alts need a native check**, es/pt too ideally). `src`/`srcset` are held in `data-src`/`data-srcset` and set by the slideshow script for the current + next slide only once the section is near the viewport (same behaviour as before: 0 slide requests at the top, photo1+2 on scroll). Native `loading="lazy"` was tried first and **fetched all 20 images at page load** (also with `display:none`), so it was dropped. Trade-off: the raw HTML has no `src` on slides, so image search depends on Google rendering the page; if image-search impressions stay at zero, add `<image:image>` entries to the sitemap. `npm run verify-slides` checks the alts/paths on all 5 pages.
- [x] **JS-only inventory (2026-12-29):** the depot and project cards are now in the HTML of all 5 languages, written by `scripts/build-listings.js` from the page's own template. After a stock or project change run `npm run build-all`, then `node verify-listings.js`. Each item has an `<h2>`, and the depot heading names industrial equipment (es/pt/nl/fr wording needs a native check).
- [x] `og:image:alt` is in the language of each page since #185 (2026-12-28).

### 4. AI search / structured data

- [ ] **FAQ follow-ups:** nl/fr FAQ translations (and the rest of the nl/fr site) need native-speaker review; if a founding year or other facts change, update `faq_*` keys, `llms.txt` and `llms-full.txt` together. Google no longer shows FAQ rich results for most sites, so the value is AI/other-engine readability, not snippets.
- [ ] **Privacy policy: owner review (partly done).** The wording is a plain factual draft, not legal advice. Done 2026-10-12: the host is no longer named, the sentence now says "Our hosting provider may keep standard server logs…" (#72). **Still to confirm:** "we do not sell your information" / not used for advertising; "we keep enquiry emails as long as needed to respond and for our business records" (no fixed period stated); and the promise that visitors can ask what we hold, and have it corrected or deleted, by contacting us. If a tracker, analytics tool or new third-party script is ever added, **update `privacy.html` first** (an offline check fails if one appears).
- [x] **Indexing requested 2026-10-12** for `https://www.q2m.io/about.html` and `https://www.q2m.io/privacy.html`. Check back in ~2 weeks (Pages report) that both, and their es/pt/nl/fr versions, are indexed.
- [ ] **About page content is deliberately short** (confirmed facts only: since 2013, services, markets, two projects, depot). Add a company story, key people, certifications or client names only when the owner supplies them.
- [ ] **Button labels for screen readers are still English on language pages:** `aria-label` on the menu, close, slide and carousel arrows, WhatsApp, scroll-to-top and map buttons (checked on `es/index.html`, 2026-12-28). Image `alt` text is done (#185); the only `title` tooltips found are the language names, which are correct as they are.
- [ ] **Small wording items for native review:** Spanish "Tell us your needs" is "Cuéntenos su Necesidad" on the homepage but "Cuéntenos sus Necesidades" on the About page. Dutch/French wording written in Session 20 (e.g. Dutch hero "Techniek & Productie", "precisietechnische oplossingen") needs a native check. "Reverse Engineering" and "Turnarounds" are kept in Dutch on purpose (standard industry terms; "Turnarounds" is also kept in es/pt/fr).
- [ ] **Hero line on phones:** fixed in #71 for the homepage; the other pages' heading areas were measured and already fit. Re-measure whenever hero text or the tagline animation changes.
- [ ] **Keep `llms-full.txt` in sync** when `listings.json` (depot stock) or `projects.json` change; it lists the 7 depot items and both projects by hand. Consider generating it from the JSON in `build-all`.
- [ ] **`url` on each `Service`** in the `ItemList` (link to `/#services` or per-service anchors/pages).
- [ ] **Certifications/accreditations** on-page and in the `Organization` node, if BS/ASME/ISO apply.

### 5. CRO — homepage (Session 16 audit; none verified done)

- [x] Hero message clarity — one-line lead under the tagline (`hero_lead`: "Trinidad-based engineers who design, manufacture and service industrial plant equipment."), all 5 languages. nl/fr wording needs a native check.
- [x] CTA hierarchy — "Tell Us Your Needs" is now the solid primary button (first), "Our Services ↓" the outlined secondary. The old primary was the browse action, not the enquiry.
- [x] Project Description field — now optional (label without `*`, no `required`, handler needs only name + email, empty description is sent as "—"); placeholder ends "Not sure yet? Just say hello." in 5 languages. The depot enquiry form is unchanged.
- [ ] Social proof above the fold (client logos, pull-quote, or stat row).
- [ ] "We typically respond within 1 business day" near Submit.
- [ ] Services carousel → 2×4 icon grid (deferred repeatedly).

### 6. CRO — depot and projects

- [ ] Depot: show a "having trouble loading? contact us" message after a 3 s timeout; disable filters until listings load and show per-filter counts; add a context line above the enquiry form.
- [ ] Projects: deepen case studies (industry, problem, measurable outcome).
- [ ] Filter categories (Fabrication, Motors & Pumps, Structural, Machine Shop) return empty — hide them or add projects. **Project 3** has no images/data. `year` is not shown on cards.
- [ ] **nl/fr translations** need native-speaker review. `es` and `en` were human-reviewed.

### 7. Housekeeping

- [ ] Contact form uses EmailJS (client-side). Decide whether that is the long-term answer or a server-side backend is wanted.
- [ ] `pumpcurveshandoff.md` (untracked, in the main checkout only) — decide whether to keep, move into `docs/`, or drop.
- [ ] **About page rework** — merged and deployed 2026-10-13 (#88). New hero intro, "Who are we?", "What do we offer?" (Manufacturing / Engineering Services / Equipment Sales), "Industries we serve"; "What guides us" removed; "Our work" is a one-line lead-in plus projects link. Source copy: `docs/q2_machines_company_profile.md` (untracked). **Still to do:** native check of the new es/pt/nl/fr strings (nl/fr first). `<meta>` description and JSON-LD left on the old summary on purpose (new intro too long for a snippet). `Quarryquip Ltd` now only in `<meta name="author">`. `llms.txt`/`llms-full.txt` still say "Imagination, Ideas & Innovation" — decide whether to keep. Homepage/services hub not reviewed against the new three-group offer wording. **Photos (feature/about-photos):** 9 shop/site photos from `about-pics/` (untracked originals) processed to WebP in `assets/about/` (900x1200 portrait for before/after pairs, 1000x750 landscape otherwise). Alt text and captions are translated per language via `data-i18n-alt` / `data-i18n` (build-static-langs.js now handles `data-i18n-alt`, so crawlers see translated alt in the static HTML). Not used: `6IN Cylinder Mold-01.jpg` (CAD screenshot), `Hardware.jpg` (people in background), `motor-rep-03.jpg`. Photos shipped in #90 (click-to-enlarge was tried in #91 and rejected by the owner; closed unmerged).

### 8. Infrastructure & visibility review (2026-10-12)

**Conclusion:** speed and server setup are not the bottleneck. Search Console showed zero category queries in 3 months, so the biggest levers are *being found* (service pages, Business Profile, backlinks), then page weight.

**Baseline measured (re-measure to compare):**
- Server: gzip works (homepage 186 KB → 56 KB), HTTP/3 advertised (`alt-svc`), HSTS (1 year, preload), `X-Frame-Options`, `nosniff`; non-www/http → `https://www` in **one** 301 hop; TTFB ≈0.27 s (measured from the dev machine, **not** from Trinidad).
- Homepage weight: ≈2.3 MB transferred, ≈2.28 MB of it images; HTML 42 KB; load ≈0.8 s. `photo1.jpg` (870 KB) **and** `photo1.webp` (593 KB) are both fetched, plus `photo4/3/2.webp` (308/302/200 KB) — the slideshow appears to load the JPG fallback alongside the WebP (cause not yet confirmed).
- Lab LCP (mobile, throttled): home 1.1 s, depot 2.3 s, projects 2.0 s, CLS 0. **No CrUX field data** yet (too little traffic).
- Caching: images ≈15 days, logo 7 days, HTML has no `Cache-Control`. Missing headers: CSP, Referrer-Policy, Permissions-Policy; no `/.well-known/security.txt`.
- Repo: ≈190 MB of tracked images (originals up to 5 MB, e.g. `assets/images/photo5.jpg`, and a duplicate copy under `ARCHIVES/`); not served, but heavy to clone.

**To do, in order of expected impact:**
- [x] **Service pages — one URL per service:** live since 2026-10-12, six pages and a hub in 5 languages (see §1).
- [ ] **Business Profile + backlinks** (owner): see §1.
- [~] **Bing Webmaster Tools:** site added by the owner and `https://www.q2m.io/` shows "Indexed successfully" in Bing URL Inspection. **IndexNow:** key file `/46fcb51183dfc278668a0f5f6ef8573e.txt` (the file contains the key; it is public by design). Submit changed URLs with `POST https://api.indexnow.org/indexnow` (`host`, `key`, `keyLocation`, `urlList`) after each deploy that changes pages. **Still to do:** check Bing shows the sitemap.
- [~] **Homepage image weight**: cause found and fixed in the `perf/homepage-image-weight` PR: a second `<link rel="preload" as="image" href="photo1.jpg">` fetched the JPG on every browser (removed both preloads; the slideshow is below the fold, not the LCP), and the slideshow timer ran from page load so photos 2–4 downloaded unseen (now starts/pauses via `IntersectionObserver`, 100px margin). Verified locally: 0 slideshow images at the top, loads on scroll to About, stops after leaving. Slides now served from `assets/images/slides/` (max 1280px, generated by `scripts/build-slide-images.js`; WebP set 6.1 MB → 2.7 MB, JPG fallbacks 5 MB → ≤260 KB). Originals in `assets/images/` are no longer referenced. **Still to do:** re-measure live; consider 1-year `max-age` only with versioned filenames; consider removing originals/`ARCHIVES/` from the repo.
- [ ] **Measurement**: Search Console is the only data source (the privacy page promises no analytics). Optional: cookieless analytics (Plausible/Umami) — **update `privacy.html` first**, plus its translations.
- [~] Security headers: `Referrer-Policy` + `Permissions-Policy` (`.htaccess`, in `<IfModule mod_headers.c>`) and `/.well-known/security.txt` added (expires 2027-10-12: renew). **CSP deliberately not added:** the pages use inline scripts/styles, so a CSP would need `'unsafe-inline'` and add little; revisit only if the inline code is moved out. After deploy, `curl -I` the headers and re-check 200s/301s.
- [ ] Optional / low value: Cloudflare free tier (DNS change + privacy-page line), unique `og:image` per page.

- [x] **Meta descriptions** were 145–260 characters on 24 of 25 pages; Bing URL Inspection flagged "too long or too short". All 25 are now ≤160 (most ~140–155), written per language in `build-lang-pages.js`, `build-depot-langs.js`, `build-projects-langs.js`, `scripts/static-pages-meta.json` and the English source pages. `og:`/`twitter:` descriptions on the translated pages follow the same string; the English pages keep their own longer og/twitter text. nl/fr wording needs a native check. Keep new descriptions ≤160 characters.

- [x] **H1 words in body text:** an SEO checker warned "words from the H1 are not used in the page content" on the homepage; the only missing word was "Latin" (H1 "Caribbean & Latin America" appeared nowhere in the body). The hero lead line now ends "…for the Caribbean and Latin America" (each language uses its H1 wording). Checked: no overflow at 390/320px in all 5 languages.

- [x] **Broken logo and slideshow on es/pt/nl/fr homepages (found 2026-10-12):** `build-lang-pages.js` copied the homepage with relative `assets/...` paths (nav logo, footer logo, 20 slides via `data-webp`/`data-jpg`), which resolve to `/es/assets/...` (404) in the language directories; English was fine. Now rewritten to root-relative like the other build scripts (Key Lessons #3). **Check every new page type in a language subdirectory for `assets/` paths** (`grep -c "[\"'(]assets/"` should be 0 outside English).

### Verified resolved (do not re-open)

One `<h1>` on the homepage. www/non-www/http all 301 to `https://www.q2m.io/`. Favicon paths, 404 `noindex`, Twitter cards, schema email, `CreativeWork`, `geoRadius`/`areaServed`, canonicals, hreflang, nl/fr depot pages, es/pt/nl/fr nav-link patching, `WebSite` schema node, AI crawlers in `robots.txt`, `llms.txt` email/service fixes, footer language links, `(Q2M)` brand signals, footer tagline and copyright translated, depot `Product`/`Offer` invalid-items error (removed in #56), depot EmailJS now lazy-loaded, projects Google Fonts non-blocking, sitemap `lastmod` automated, README rewritten, schema + visible address now "71 Warren Road" (all PR #58), homepage FAQ + `FAQPage` schema, expanded `llms.txt` and new `llms-full.txt` (#60), `.txt` files now served as `charset=UTF-8` (#62), About and Privacy pages in 5 languages with consent notice under both forms (#64), top-menu About link opens `/about.html` (#65), leftover English on the language pages translated (#66, #67, #68).

---

## Session 20 — Search Console Diagnosis, Brand/Indexing Fix, Footer i18n

**Date:** 2026-10-12
**PRs:** [#54](https://github.com/brandonr2630/q2m-website/pull/54), [#55](https://github.com/brandonr2630/q2m-website/pull/55), [#56](https://github.com/brandonr2630/q2m-website/pull/56) and [#58](https://github.com/brandonr2630/q2m-website/pull/58), [#60](https://github.com/brandonr2630/q2m-website/pull/60), [#61](https://github.com/brandonr2630/q2m-website/pull/61) and [#62](https://github.com/brandonr2630/q2m-website/pull/62), [#64](https://github.com/brandonr2630/q2m-website/pull/64), [#65](https://github.com/brandonr2630/q2m-website/pull/65), [#66](https://github.com/brandonr2630/q2m-website/pull/66), [#67](https://github.com/brandonr2630/q2m-website/pull/67) and [#68](https://github.com/brandonr2630/q2m-website/pull/68), [#70](https://github.com/brandonr2630/q2m-website/pull/70), [#71](https://github.com/brandonr2630/q2m-website/pull/71) and [#72](https://github.com/brandonr2630/q2m-website/pull/72) (plus the handoff updates in #57, #59, #63, #69) — merged, deployed, verified live.

### Why

The owner found the Search Console results poor. Lighthouse/trace runs showed the pages are fast; the problem is that almost nobody finds the site (numbers in "Where Things Stand").

### What changed

| Item | Detail |
|------|--------|
| Footer language row (#54) | Plain `<a>` links (English · Español · Português · Nederlands · Français) on all 15 pages (home/depot/projects × 5), each pointing at the same page in that language. The JS switcher only used buttons, so language variants had no crawlable internal links. Markup is `<div class="footer-langs" role="navigation">` with its own CSS on each source page. |
| Build scripts (#54) | `build-*.js` now do `.not('.footer-langs a')` when rewriting `/depot.html` and `/projects.html`, so the English link in the row is not turned into a Spanish one. |
| Brand signals (#54) | Homepage title now `Q² Machines (Q2M) — …` in all 5 languages (via `LANGS` in `build-lang-pages.js`). `Organization` and `LocalBusiness` `alternateName` = Q2M / Q2 Machines; new `WebSite` JSON-LD node with `publisher` → `#organization`. |
| Footer tagline i18n (#55) | `data-i18n="footer_slogan"` added to `index.html` and `depot.html` (projects already had it), keys for 5 languages. |
| Depot schema (#56) | URL Inspection on `/depot.html` reported **7 invalid items**: each listing was a `Product` whose `Offer` had `priceCurrency` + `availability` but **no `price`** (required for product rich results). Prices are **on request**, so Product rich results are not possible. The 7 items in the depot `ItemList` are now plain `Thing` (name, description, image); the `Offer` is removed, and so is `brand: Q² Machines` (wrong for third-party equipment such as the SBM crushers). Regenerated es/pt/nl/fr. |
| Technical fixes (#58) | Five independent fixes built in parallel (one worktree each) and merged as one PR: **depot EmailJS** now loads on first interaction with `#eq-form` via `loadEmailJS()` (a cached Promise; submit waits on it and retries if the CDN fails; no email is sent until the user submits); **projects fonts** use the `media="print"` swap + `<noscript>` pattern; **sitemap** `lastmod` is set by `scripts/update-sitemap-lastmod.js` (last commit date of each URL's source file, today if uncommitted; run by `build-all` or `npm run update-sitemap`; warns and leaves entries unchanged in shallow clones); **README** rewritten; **address** `71 Warren Road, Bejucal, Cunupia` in both schema nodes and the three visible address strings, matching the Business Profile. |
| FAQ + llms (#60) | **Visible 7-question FAQ** (`<section id="faq">`, `<details class="faq-item">` accordions, between Services and Contact) with `faq_*` i18n keys in all 5 languages. **`FAQPage` JSON-LD** whose text equals the visible text; `build-lang-pages.js` translates it per language page (own `@id`, `inLanguage`). **`llms.txt`** rewritten (fixed the `q2hub@` typo, 71 street number, operating since 2013, industries, depot with prices on request, projects, FAQ, language URLs) and new **`llms-full.txt`** (about 7,000 chars: services, the 7 depot items, both projects, markets, FAQ, contact incl. WhatsApp). Decision: say **"since 2013"** (founding year given by the owner), never a running "15+ years" number that goes stale; no certification, response-time or other unverified claims; no email address in the FAQ (keeps the page's email obfuscation). |
| Charset (#61, #62) | `llms.txt`, `llms-full.txt` and `robots.txt` were served as `text/plain` with no charset, so "Q²" could be misread. `AddCharset UTF-8 .txt` (#61) was **ignored** by this server; `AddDefaultCharset UTF-8` (#62) works and now sends `charset=UTF-8` on text responses (HTML and JSON too, harmless). |
| About + Privacy (#64) | New **`about.html`** and **`privacy.html`** (+ es/pt/nl/fr) generated by the new **`scripts/build-static-langs.js`** (in `build-all`); page text lives in each page's `translations` object (`data-i18n` for plain text, `data-i18n-html` where a translation contains links/markup), per-language title/description in **`scripts/static-pages-meta.json`**. About = confirmed facts only. Privacy = what the forms collect, EmailJS delivery, no cookies/analytics (only a `sessionStorage` flag `q2m-lang-redir`), third parties (Google Fonts, jsDelivr, hosting), contact email assembled by JS. Footer links to About + Privacy on all pages; translated consent notice under both enquiry forms; homepage About section links to `/about.html`; `AboutPage`/`WebPage` + `BreadcrumbList` schema; sitemap now 25 URLs; `llms.txt`/`llms-full.txt` link both pages. |
| Menu link (#65) | Top-menu (desktop + mobile) About link was still `#about` on the homepage, so the new page was only reachable from the footer. Now `/about.html` (per language) on every page. The homepage About section is reached by scrolling. |
| Translation leftovers (#66, #67, #68) | A scan of every generated page for visible text outside a translation key found English on es/pt/nl/fr: About-page CTA headline (#66); homepage "Depot" links, hero buttons, "Scroll", arrow hint, "Get Directions", the 9 service-dropdown options, and the projects heading, CTA and "Loading projects…" (#67); the homepage "Projects" menu link, which had a `data-i18n` hook but **no `nav_projects` key in any language block** (#68). Dropdown options keep their **English `value`** so enquiry emails are unchanged. |
| Dutch "Engineering" (#70) | The Dutch pages kept "Engineering" in English where es/pt/fr translate it (hero heading "PLANT ENGINEERING & PRODUCTIE", About title, projects heading, service sub-lists, a hero sentence, my own FAQ/About copy, the Dutch homepage `<title>`/description). Now "Techniek & Productie", "Precisie Techniek Oplossingen", "Technische Projecten", "Proces- en Technisch Ontwerp", etc. The first choice "Industriële Techniek & Productie" measured 385px and would be clipped on a 390px phone, so the shorter heading was used. New offline check: no English technical words inside es/pt/nl/fr translations or generated titles. |
| Hero clipped on phones (#71) | On a 390px phone the homepage hero block was 403–469px wide in es/pt/nl/fr (English 358px), so description, tagline and tags were cut off on the right. Three causes: `applyTaglinePulse()` turned every space into `&nbsp;` (tagline could never wrap), a `&nbsp;` between the two tagline parts in the markup, and `.hero-content` (a flex item) had `min-width:auto`. Fixed with normal spaces and `min-width: 0`. Verified live at 390px in all 5 languages; 320px locally. |
| Privacy wording (#72) | Owner request: the server-logs sentence no longer names GreenGeeks ("Our hosting provider may keep…"), all 5 languages. |
| Copyright i18n (#55) | "All rights reserved." wrapped in `<span data-i18n="footer_rights">` on all three source pages, keys for 5 languages. |

### Lessons (new this session)

1. **Do not name a custom footer element `<nav>`.** The site's global `nav { position: fixed; top: 0 }` CSS pins it under the header, so it renders hidden although the markup is correct. Use a `div` with `role="navigation"`.
2. **A markup check is not a rendering check.** Scripted checks passed while the row was hidden and, on `depot.html`, unstyled (a silent `str.replace` missed its anchor because of one space). Assert the CSS exists and measure layout in a browser.
3. **`applyTranslations()` replaces `textContent`.** `data-i18n` on an element that contains `<span id="footer-year">` or `<sup>` destroys that markup. Wrap only the translatable phrase in its own span.
4. **Python `str.replace` does nothing, silently, when the anchor is missing.** Assert the replacement count or that the output changed.
5. **Check for CRLF before scripting edits** to source files; normalise, edit, restore.
6. **Use a clean `git worktree` off `origin/master`** when the main checkout holds uncommitted WIP — create it **inside the repo** at `.worktrees/<name>` (excluded via `.git/info/exclude`), never in Temp.
7. **Do not mark up a `Product` without a price.** An `Offer` needs `price` (or a `priceSpecification`); currency + availability alone makes the item invalid. For price-on-request stock use plain `Thing`/`ListItem` markup. Never fake a price (e.g. `0`) — Google treats that as misleading. If prices are ever published, add a `price` field to `listings.json` and restore `Product` + `Offer` only for items that have one.
8. **Parallel fixes:** give each fix its own worktree under `.worktrees/` with disjoint files, write the pass/fail check *first* (scripted, with a negative control that fails on unmodified master), merge the branches into one integration branch, confirm `npm run build-all` leaves no diff, then open one PR.
9. **Treat sub-agent reports as claims.** Re-run the checks yourself and read the diff: one agent fixed the schema address but left three visible address strings, and another caught that `upscale-images.js` never watermarked (the old docs said it did).
10. **Markup checks are not behaviour checks:** for JS changes, load the page and observe the network (EmailJS: 0 requests on load, 1 after focusing the form) and `document.fonts`; do not submit real forms (it emails the business).
11. **Server config needs a live check:** `AddCharset` in `.htaccess` was accepted but did nothing on this host; `AddDefaultCharset` worked. After any `.htaccess` change, `curl -I` the real header and re-check that key pages still return 200 and the redirects still 301. `.htaccess` is site-wide; a syntax error 500s everything, so keep edits small and wrap optional directives in `<IfModule>`. The repo also has a dead `htaccess` (no dot) and the HTTPS redirect is written twice in `.htaccess`.
12. **Schema must match visible text:** `FAQPage` markup is only valid when the same text is on the page. The oracle compares the JSON-LD with the rendered `<details>` text in every language, and was mutation-tested (break the schema only, break a year, delete an item) to prove it can fail.
13. **Check at the right viewport:** the in-app browser pane can report a 0px-wide viewport; set an explicit size with `resize_window` before measuring overflow, then reset it to desktop.
14. **A translation hook is not a translation.** Three different bugs shipped because a check passed on the wrong thing: (a) a copied section (`#cta-title`) relied on script in the source page that the new page did not have; (b) static HTML text with no `data-i18n` at all; (c) `data-i18n="nav_projects"` with no value in any language block. Check all three: every visible text element sits behind a key, every key used in markup has a value in all five languages, and the rendered text equals the source translation.
15. **Run the check against the broken version first.** A check that has never failed proves nothing: confirm each new oracle fails on current master and on deliberate breakages (mutation tests), and watch for "all caught" results that are really a failing baseline.
16. **`data-i18n` replaces `textContent`.** Never put it on an element that also holds icons or other elements (scroll indicator, map button); wrap only the words in a `<span data-i18n>`. Elements set by id in script (`#proj-title`, `#cta-title`) also get `data-i18n` so the static build translates them.
17. **Contrast:** secondary text must be at least 4.5:1; the first form-notice colour (`--text-3` on near-black) was about 2:1. Measure with computed styles, not by eye.
18. **Live-check after every deploy, not just the build:** the post-deploy fetch of the real pages is what found the missing `nav_projects` key.
19. **Mixed/duplicate files:** `projects.html`'s id-based script and `about.html`'s generated script are different; when copying a section between pages, copy its script behaviour too.
20. **A word list only finds the words you thought of.** The Dutch "Engineering" bug survived an English-word check until the check was widened. Compare against the other languages (what do es/pt/fr do with this term?) and read the text once; do not rely on a list.
21. **A test that fails for the wrong reason proves nothing.** Three times a deliberate-breakage test "passed" because the baseline was already failing, or the pattern did not exist in the copy. Check the failure message names the thing you broke, and that the mutation actually changed the file.
22. **A flex item with `min-width:auto` can push a whole block off a phone screen.** One long nowrap child sets the minimum width of its flex parent; measure the block's width at 390px and 320px in every language, not only English. Also: an animation script that rewrites spaces as `&nbsp;` stops text from wrapping.
23. **Do not name the host in legal text** unless the policy has been read: the owner removed "GreenGeeks" from the privacy wording; `README.md`/`CLAUDE.md` still name it as the deployment host.
24. **`loading="lazy"` is not a gate for off-screen carousel slides.** Chrome fetched all 20 slide images at load although they were clipped by `overflow:hidden`/`translateX(100%)` (and even under `display:none`). If images must stay off the initial load, keep `src`/`srcset` in `data-*` and set them from script; check with a request count at the top of the page.

### Notes

- In-app browser screenshots time out on very long pages; use DOM measurements (bounding rects, computed style) as evidence for layout checks.
- Search Console exports used: *Performance on Search*, *Performance on Search – Generative AI Features* (impressions only, tiny — not representative), and *Coverage*. Exports end ~2026-10-08/10 due to reporting lag.

---

## Session 21 — Products section (OCR RP Series reducers)

**Date:** 2026-10-13

Added the Products section: hub `/products/` and the OCR RP Series shaft-mounted gear reducers page in 5 languages (10 pages), Products in the nav and footer on all pages, a link from the reducers service page, and 10 new sitemap URLs. Details and open questions are in Open Items §2. Executed with subagent-driven development: Tasks 1–3 in parallel, then 4 and 6 in parallel, then 5; one fix round on the content file (dropped "Caribbean" from titles, tightened claims) and one final-review fix pass (Dutch "belt" wording, `llms*.txt` entries, no-break spaces before units, hub heading, mobile-menu highlight).

---

## Session 22 — Slideshow photos to `<img>` + alt text

**Date:** 2026-10-14

Converted the About slideshow from JS-set CSS backgrounds to `<picture>/<img>` with alt text in en/es/pt/nl/fr (see Open Items §3). `build-lang-pages.js` now sets per-language alts from `slide-alts.json` and makes `data-src`/`data-srcset` root-relative; removed the WebP-detection and background code from the slideshow script; inactive slides are `aria-hidden` (toggled in `goTo()`). Measured before/after at 390 and 1280 px in all 5 languages: About section geometry identical, 0 slide requests at the top, 2 after scrolling to it, 20 slides cycle with no 404s and no console errors.
## Session 22 — Products section removed

**Date:** 2026-10-14

Removed the Products section (see Open Items 2) in one PR on `chore/remove-products`: sources and generators edited first, then `npm run build-all` regenerated every language page, so the diff shows only the removed Products links, keys and pages. Sitemap is back to **60 URLs**. Verified with scripted gates (files gone, no Products strings in any html/xml/txt/js outside `docs/` and this file, sitemap and llms clean, every internal link resolves, i18n keys equal across 5 languages, `build-all` idempotent) written before editing and shown failing on master, then layout checks in a browser at 1280, 390 and 320 px in all 5 languages.

---

## Session 23 — Products catalogue (stages 1-3)

**Date:** 2026-11-05 · Branch `feat/products-structure` (local only, not pushed)

Built the clean-sheet Products catalogue (see Open Items 2) with subagent-driven development, Tasks 1-9 plus one fix wave; per-task briefs and reports are in `.superpowers/sdd/2026-11-04-products-catalogue-stage-1-3/`. `node verify-products.js` reports 0 failed.

Browser checks (local Node static server; in-app browser, explicit viewport sizes; DOM measurements, not screenshots):

- 1280, 390 and 320 px, en/nl/fr, hub + category + family (27 page views): page `scrollWidth` equals the viewport everywhere; no element outside the viewport except the shell hamburger at 320 px (310-342 px, pre-existing). Rail 240 px at 1280 on all 9 pages. Tiles at least 206 px tall. Table: 280 rows; after scrolling the table to its right end at 390 and 320 px the model cell stays at the scroller's left edge (25 px vs 24 px) and is the element hit at that point.
- Keyboard only: en at 390 px (filters in the phone disclosure) and fr at 1280 px (rail): Tab order summary → size → ratio min/max → kW min/max → torque min/max → Clear; Enter opens and Space closes the disclosure; arrow key sets size, typing sets a minimum, URL updates; Clear (Space) and the in-table Clear (Enter, shown at 0 matches) reset all fields, show 280 rows and move focus to the size select.
- Quote links clicked in en (RP85-3.64-110), nl (RP250-9.87-71), fr (RP150-11.3-35.5): land on `/`, `/nl/`, `/fr/` with the service select set to "Motors & Gear Reducers" and the message prefilled in that language. Not submitted. Scroll position bug: fixed in 0f3ebc6 (see Open Items 2; re-check on the live site after deploy).
- No console errors; 0 responses with status ≥ 400 (resource timing and server log); third-party origins only `fonts.googleapis.com`, `fonts.gstatic.com`, `cdn.jsdelivr.net` (shell).

Lighthouse (Chrome DevTools MCP `lighthouse_audit`, mobile, navigation, local server; this tool excludes the Performance category):

| Page | Accessibility | Best Practices | SEO |
|------|---|---|---|
| `/products/` | 96 | 100 | 100 |
| `/products/gear-reducers/` | 96 | 100 | 100 |
| `/products/gear-reducers/ocr-rp-series/` | 97 | 100 | 100 |

The only failing accessibility audit is the shell footer contrast (pre-existing, every page).

Performance traces (DevTools, 412×823 mobile, Fast 3G, 4× CPU, cache disabled, local server without compression): LCP hub 1.26 s, category 1.41 s, family 1.53 s; CLS 0.01, 0.00, 0.07. The family-page shift is the web-font swap (Oswald, Barlow, Barlow Condensed from Google Fonts) moving `#specs`, the hero and the facts. The home page under the same local conditions measured LCP 7.5 s and CLS 0.17, so these local numbers are not comparable with the live baseline (home 1.1 s); re-measure live after deploy.

---

## Session 24 — Click-to-enlarge dimension drawings

**Date:** 2026-11-05 · Branch `feat/products-drawing-lightbox`, merged as PR #102 (`33da8c6`)

**Superseded 2026-11-07 (Session 25):** the on-page drawings, `dims_enlarge`/`lb_*` strings, `products-lightbox.js` and `dim-*.webp` were removed; data sheet PDFs replace them. The notes below are history only.

Visitors could click a drawing in `#dimensions` on the OCR RP family page (all 5 languages) to enlarge it and read the dimensions.

- One native `<dialog class="dim-lightbox">` per page, shared by all 8 drawings. Each drawing is wrapped in a `<button class="dim-open">` with a zoom cursor and a "+" badge; aria-label is `dims_enlarge` + model.
- Controls: prev/next buttons, Left/Right arrow keys, Esc, backdrop click, × button. The dialog image is the same 1400 px WebP (no extra asset); `src` is cleared on close.
- Phones (max-width 600 px): the drawing opens at 960 px wide and pans sideways inside the dialog (fixed close/prev/next buttons, sticky caption); at 375 px the plain fit-to-width image was too small to read.
- Source: `scripts/products-lightbox.js` (inlined by `build-product-pages.js` as `DIM_LIGHTBOX_JS`, like the filters script), CSS in the generator, strings `dims_enlarge`, `lb_close`, `lb_prev`, `lb_next` in `products-data.js` (all 5 languages; added to the `UI_KEYS` test). The hub and category pages changed only because the CSS block is shared.
- Checked: `node test-products-data.js` passes, `node verify-products.js` 1606 passed / 0 failed. In the browser pane (local static server): open, next, prev, close at 1280 px and 375 px; no horizontal page scroll. Not checked: live site after deploy, keyboard-only focus order and Safari/iOS (`<dialog>` is supported in current browsers; the script does nothing if `showModal` is missing, so drawings simply stay non-clickable there).
- Process notes: the first worktree was cut from the stale `feat/products-page` (Oct 13) by mistake; the live Products work is on `master`. Always branch from `origin/master`. In a hidden browser pane `innerWidth` can read 0 and collapse `100vw`; set an explicit viewport (`resize_window`) before measuring layout.

---

## Session 25 — Gear-reducers intro, Latin footer lang, OCR data sheets

**Date:** 2026-11-07 · PRs #104, #105, #106

- **#104:** new intro on the gear-reducers category page; the "OCR authorised agent" sentence was dropped (all 5 languages).
- **#105:** the footer "Gloria Patri" line is now `lang="la" translate="no"` on every page type (contrast on that line is unchanged; see the pre-existing issues list).
- **#106 data sheets:**
  - 40 PDFs (8 RP sizes x en/es/pt/nl/fr) built by `scripts/build-datasheets.py` from `scripts/products-data/ocr-rp-options.json`, `scripts/datasheet_strings.py` and crops from `scripts/extract-catalogue-diagrams.py`. Rebuild with `python scripts/build-datasheets.py [lang ...]`.
  - OCR gave consent to reuse the catalogue material. The on-page dimension drawings, lightbox script, `dim-*.webp` and related UI strings were removed; the PDF is the source of truth.
  - Still open: native review of nl/fr sheet text (`datasheet_strings.py`) and `datasheet_download` label.

---

## Session 26 — Cement silo pages

**Date:** 2026-12-07 · PR #119 (merged and deployed)

- Added `Products › Silos › Cement Silos` in 5 languages: 7 Q²M sizes (40 to 100 t). Details and open items are in Open Items §2.
- Approved from a browser mockup before building. Data sheets left out on the owner's instruction.
- Checked before merge: `verify-products.js` 2208 passed / 0 failed, `test-*.js` pass (OCR facts cross-check skipped: source file not on this machine), desktop and phone layout, quote prefill (local).
- Checked live: hub, category, the 5 family pages and silo images return 200; sitemap lists the 10 silo URLs. Not checked live: quote form.
- `npm run build-all` on Windows rewrites 20 language pages with line-ending changes only; restore them before committing.

---

## Session 27 — QD data sheets, hub sheet, units (2026-12-28)

- **#174:** all 21 bushing data sheets reissued by the owner; steel option for Type 1, Type 2 hub on application.
- **#175:** one combined Type 1 hub sheet (JA to J) replaces four; hub section on all nine Type 1 pages; old PDF addresses redirect.
- **#176, #177:** dimensions in one unit per series; weights and torque in both.
- **Old pull requests closed without merging (owner decision), branches deleted:** #87 (`feat/products-page`, hand-made `products.html` draft of October, superseded by the generated Products section) and #1 (`docs/handoff-session-5`, handoff notes of May). Both can be restored from the closed pull request on GitHub. No pull request from before this session is open.
- **#178:** handoff update for #174 to #177.
- **#179:** "Shaft Bushings" renamed "Bushings & Hubs"; the side menu link opens the category page, where the bushing filter narrows the grid.
- **#180, #181:** bushing size pages open with the bore table; dimensions table next, drawing at the far right.
- **#182, #183:** faint Q2M watermark on the 12 bushing drawings and the hub drawing, then lighter and in the logo's own colours.
- **#184:** more compact side panels on all product pages; changing bushing size no longer loads a new page.
- **#185:** alt text in the language of every page; broken photos on the translated Projects and Depot pages fixed.
- **#186:** Depot and Projects stay in the visitor's language; the depot New/Used filter works again.
- Checked after #186 (2026-12-28): `verify-products.js` 9222 passed, 0 failed; all `test-*.js` and `verify-slides.js` pass (the OCR facts cross-check is skipped: its source file is not on this machine). Live home, depot and products hub match the repo; the live sitemap has 170 URLs.
- **#187, QD hubs page:** hubs moved off the bushing pages to their own page, with tiles and a filter row; 175 URLs. See Open Items 2.
- **#188, #189, #190:** QD, Taper and Hubs on one row at the top of the bushing filter; Hubs stands above Metric, Taper is centred between QD and Hubs.
- **#191:** more compact footer on every page (225 to 248 px on desktop, from 342 to 382 px).
- **#192:** the product filters are headed "Filter By", with "Clear All" beside it while a filter is on; it returns to the page where the filter starts. See Open Items 2.
- Checked after #192 (2026-12-28): `verify-products.js` 9771 passed, 0 failed; all `test-*.js` pass (OCR facts cross-check skipped, as above). Live: the new heading is on the Bushings & Hubs, OCR RP and cement silo pages, and Clear All on size SF returns to Bushings & Hubs. The new nl and fr wording still needs native review.
- **#193:** handoff update for #188 to #192.
- **#194:** the owner's shaft bushings and hubs article, with two drawings, on the Bushings & Hubs page in 5 languages. See Open Items 2.
- **#195, #196, #197:** the drawings no longer need a scroll bar on wider screens; the heading is "Bushings and Hubs"; the drawings show small (420 and 330 px wide) and a click enlarges them.
- **#198:** the enlarged drawing opens over the page with a Close button on the picture. Close, Esc or a click on the dark area returns the visitor to the same place on the page. The phone's Back button leaves the page instead of closing the picture.
- Checked after #198 (2026-12-28): `verify-products.js` 9786 passed, 0 failed; all `test-*.js` pass (OCR facts cross-check skipped, as above). Live: Figure 2 opens and closes on the English page at the same scroll position; the button labels and script are on the page in all 5 languages.
- **For the owner:** the article says taper bushings "are available", but there is no taper product page; confirm the wording or add the page. The es, pt, nl and fr article text, drawing labels and Enlarge/Close labels need native review.
- To check the live site with `curl`, use `https://www.q2m.io` or `curl -L`: the address without www answers with a 301 and no page content.
- Details are in Open Items 2.

---

## Session 28 — Speed and SEO fixes, take-up assemblies (2026-12-29)

- **#199:** handoff update for #193 to #198.
- **#200:** depot and project listings are in the page HTML in 5 languages (`build-listings.js`, `verify-listings.js`). The audit behind #200 and #201 is `docs/seo-audit-2026-12-29.md`.
- **#201:** service pages link to products; shorter titles; links in the llms files. The new es, pt, nl and fr sentences and titles need a native check.
- **#202, #203:** stand-in fonts stop the text from jumping; small WebP copies of the depot and project photos. The Projects page downloads about 0.3 MB on opening (was 15.5 MB).
- **#204:** internal files answer 410 on the live site and the old gear reducer pages redirect (`.htaccess`).
- **#205:** Take-Up Assemblies page with the new Conveyors and Components & Hardware categories; 190 URLs. See Open Items 2.
- **#206:** no flash between product pages. Frame captures in Chrome found one blank frame on the live site before the fix and none after. See Open Items 2.
- Checked after #206: `verify-products.js` 11313 passed, `verify-listings.js` 891 passed, 0 failed; all `test-*.js` pass (OCR facts cross-check skipped: its source file is not on this machine). Live: the take-up page loads in 5 languages; its 8 data sheets were checked after #205.
- For captures and other browser tests, do not use `python -m http.server`: picture requests hung on it and looked like a fault of the page. A small Node server worked.

---

## Key Lessons (carried forward)

1. **`$('head').append(canonical)` adds a second canonical** (Google uses the first). Replace in place: `$('link[rel="canonical"]').attr('href', url)`. This once kept all language pages out of the index.
2. **Cross-page nav hrefs on language pages must be patched in the build script** — `href="/depot.html"` inside `/es/` otherwise goes to the English page. Repeat the patch (and keep the `.footer-langs` exclusion) in any new build script.
3. **Language pages in subdirectories need root-relative asset paths** (`/assets/img.webp`), or `es/projects.html` resolves `assets/…` to `es/assets/…` (404).
4. **hreflang pointing every alternate at the same URL gives no multilingual signal** — each language needs its own URL.
5. **Content that must be indexed should be inline, not fetched.** `window.__PROJECTS__` inline beats an async `fetch()` for Googlebot.
6. **`@type: "Project"` is not a schema.org type** and is silently ignored — use `CreativeWork`.
7. **Carousel slides using `position:absolute; inset:0` collapse** if the container only has `min-height` — set an explicit `height`.
8. **Update all four `summary_es/pt/nl/fr` fields in the same commit** as the English summary; stale translations have shipped twice.
9. **Image folder case matters on Linux:** project-2 images live under `WebP/` (capital W), project-1 under `webp/`. Check `projects.json` paths against the folder name.
10. **A green deploy Action means the rsync step ran** — verify live with `curl` against the changed pages.

---

## Condensed History

| Session | Date | Summary |
|---------|------|---------|
| 1 | 2026-05-16 | Fixed binary upload in the (then) Fileman deploy: hybrid binary/text upload, directory creation, `workflow_dispatch`. |
| 2 | 2026-05-16 | Scaffolded Projects page (`projects.html`, `projects.json`, project folders). |
| 3 | 2026-05-16 | Repo hygiene: `CPANEL_HOST`/`CPANEL_USER` to Secrets, `.gitignore`, README. |
| 4 | 2026-05-16 | Cleanup + cross-repo audit of the five Terran repos. |
| 5 | 2026-05-16 | Credential rotation, branch protection on `master`, dead `.cpanel.yml` removed, folders renamed kebab-case. |
| 6 | 2026-05-16 | Reusable deploy workflow in `brandonr2630/projects`; GitHub Projects board; auto-merge allowed on repos. |
| 7 | 2026-05-17 | Projects page launch: carousel, watermarked WebP, 5-language i18n, nav links (PRs #6–#8). |
| 8 | 2026-05-18 | Hero restructured into 3 tiers (Industries → Plant Services → Equipment) (PR #10). |
| 9 | 2026-05-18 | Carousel polish: progress bar, arrow hover, counter styling. |
| 10 | 2026-05-18 | First full SEO audit (findings later all actioned). |
| 11 | 2026-05-18 | Pre-rendered `/es/ /pt/ /nl/ /fr/` homepages via `build-lang-pages.js` (PR #19). |
| 12 | 2026-05-18 | Project 2 images converted to WebP + logo watermark (`sharp`). |
| 13 | 2026-05-19 | Projects page redesign (horizontal cards), Project 2, alt text, i18n, full SEO pass, language project pages (PRs #21–#33). |
| 14 | 2026-05-19 | LatAm/Caribbean visibility push: canonical bug fix, `areaServed`, sitemap, es/pt depot pages, `build-depot-langs.js`. |
| 15 | 2026-05-20 | nl/fr depot pages, nav-link patching, geo copy, `build-projects-langs.js`, schema (PRs #38–#42). |
| 16 | 2026-05-20 | SEO + CRO audit (CRO items still open — Open Items §5–6). |
| 17 | 2026-05-21 | Language auto-redirect (`navigator.language`, `sessionStorage` guard) and hero stats i18n (PRs #43, #44). |
| 18 | 2026-06-08 | SEO/AI-search audit: `llms.txt` fixes, 6 AI crawlers in `robots.txt` (PR #52). Remaining audit items are in Open Items §3–4. |
| 19 | 2026-07-02 | Products page design drafted, paused before approval. |
| 20 | 2026-10-12 | Search Console diagnosis; footer language links, Q2M brand signals, footer i18n, depot schema fix, lazy EmailJS, non-blocking projects fonts, sitemap lastmod script, README rewrite, address match, homepage FAQ + FAQPage schema, llms.txt/llms-full.txt, UTF-8 charset, About + Privacy pages, menu link, translation leftovers, Dutch wording, hero on phones, privacy wording (PRs #54–#72). |
| 21 | 2026-10-13 | Products section: hub and OCR RP Series reducers page in 5 languages, Products nav/footer link, services cross-link, 10 sitemap URLs, `build-product-pages.js` and `verify-products.js`. |
| 22 | 2026-10-14 | Products section removed for a clean-sheet redesign: 10 pages, 3 scripts, nav/footer links, sitemap (70 to 60), llms entries, services cross-link. History holds it (PR #92). |
| 23 | 2026-11-05 | Products catalogue rebuilt clean-sheet: tree data model, hub/category/family pages, 280-row OCR RP rating table with filters, quote links, nav/footer, sitemap and llms blocks, `verify-products.js` (PR #97; polish #98-#101). |
| 24 | 2026-11-05 | Click-to-enlarge lightbox for the 8 dimension drawings (PR #102); removed again in Session 25. |
| 25 | 2026-11-07 | New gear-reducers intro, OCR authorised-agent sentence dropped (#104); Latin footer line `lang="la" translate="no"` (#105); 40 OCR RP data sheet PDFs, drawings and lightbox removed (#106). |
| 26 | 2026-12-07 | Cement silo category and product pages in 5 languages, to-scale size comparison, quote links; data sheets not linked (PR #119). |
| 27 | 2026-12-28 | QD bushing sheets reissued, combined Type 1 hub sheet, one unit per series; Bushings & Hubs filter, bores-first size pages, drawing watermark, alt text in 5 languages, depot and projects language fixes, QD hubs page, compact footer, Filter By / Clear All, Bushings and Hubs article with drawings (PRs #174–#198). |
| 28 | 2026-12-29 | Listings in the page HTML, SEO quick fixes, layout shift and photo weight, internal files blocked, take-up assemblies page with shaft size filter, no flash between product pages (PRs #199–#206). |

---

## References

- **Repository:** https://github.com/brandonr2630/q2m-website
- **Live site:** https://www.q2m.io
- **Deploy workflow:** `.github/workflows/deploy.yml` → `brandonr2630/projects/.github/workflows/deploy.yml@master`
- **Build scripts:** `scripts/build-lang-pages.js`, `build-depot-langs.js`, `build-projects-langs.js` (`npm run build-all`); `scripts/update-sitemap-lastmod.js` (sitemap dates, also run by `build-all`); `scripts/upscale-images.js` only upscales/converts to `-upscaled.webp` — it does **not** watermark (the Session 7/12 watermarking was done with an ad-hoc `sharp` script that was never committed)
- **Project board:** https://github.com/users/brandonr2630/projects/1

## Gear Reducers category intro (2026-11-08)

- The `/products/gear-reducers/` page (5 languages) now carries the owner's narrative: intro, two paragraphs, an interactive 3D two-stage helical gearbox (12:1 = 3:1 x 4:1), the reduction-ratio worked example and the sizing checklist, then the family tiles. Copy and figure strings live in `scripts/products-gear-intro.js` (`NARRATIVE`, `GEARBOX`; `intro` in `products-data.js` is `NARRATIVE.<lang>.p1`); the figure script is `scripts/products-gearbox.js` (inlined by `build-product-pages.js`, only on pages whose node has `narrative`).
- three.js r128 and OrbitControls are self-hosted in `assets/vendor/three/` (MIT, `LICENSE` alongside) and loaded only when the figure nears the viewport; the figure is hidden until its script runs, and shows a message if WebGL fails. No explode view; labels are six short chips (three shafts, two stages, oil sump), stage chips hidden under 600 px.
- es/pt/nl/fr narrative and figure strings are my translations: native review needed. The previous category intro paragraph (shaft-mounted, OCR supply from Modena) is no longer on the page. Not checked: Safari/iOS, low-end phones (WebGL load).
