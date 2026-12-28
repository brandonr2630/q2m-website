# Bushing size pages: bores first

Approved by the owner on 2026-12-28 from a trial Size E page (layout A). Applies to all 12 size pages in 5 languages.

**Why:** the page was over 8 screens long, the bore table that the filter controls started nearly 2 screens down and scrolled inside itself, and the tables had too much padding.

## Design

- Bore table directly under the title, beside the filter: Bore, Keyway (width × depth), Weight lb and kg. Compact rows, no scrolling inside the table, header stays in view.
- Drawing, dimensions and specifications in a column to its right.
- One series at a time: Inch first, Metric swaps the bore table, dimensions and specifications. The warning on metric threads stays above the metric bores.
- The data sheet is a line with the PDF icon at the head of its table (one sheet per series; the bores have no sheets of their own). The hub sheet is at the head of the hub specifications.
- Weld-on hub, how it works, fitting, applications, support and FAQ are folded sections; their text stays in the page.
- Removed: facts strip, "Request a quote" button, model column (it repeated the bore).
- Phones: one column, filter closed.
- Replaces two earlier owner requests: specifications before the drawing, dimensions before the bore table.

## Approaches

- **A. Bores first (chosen).** B. Same order, only tighter: quicker, but the filter stays far from its results.
- The layout is its own builder (`layout: 'bores'`), like the silo pages, so the gear reducer, silo and penetrometer pages do not change.
