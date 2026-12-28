/* List filters (catalogue style) for spec tables, inlined by build-product-pages.js on families with specs.facets; reads script#filter-defs.
   Every value is a toggle button: values in one list add up, lists narrow each other, and values that no longer apply are hidden.
   Order (owner request): bushing, units, type, size class, shaft diameter. Links to the sibling sizes carry the selection;
   a size without a matching row or without a page stays in view but is not clickable.
   Units (inch / metric) is a single choice: it drops the selections of the other unit's lists. A size page shows one series
   at a time, inch unless metric is chosen; inch is not counted as a filter and stays out of the address.
   On a category page (defs.grid) there is no table: the same lists narrow the grid of sizes, type is a list of its own,
   and the tiles carry the selection to the size pages.
   Pure helpers are exported for Node tests (test-products-facets.js). */
(function () {
  'use strict';
  function dec(s) { try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch (e) { return ''; } }
  function pairs(search) { return String(search || '').replace(/^\?/, '').split('&').filter(Boolean); }
  // Query -> state { bore: ['2', '2-1/16'] }; unknown keys and values dropped.
  function parseQuery(search, cols) {
    var st = {};
    pairs(search).forEach(function (p) {
      var i = p.indexOf('='), k = dec(i < 0 ? p : p.slice(0, i)), v = dec(i < 0 ? '' : p.slice(i + 1)).split(',');
      cols.forEach(function (c) {
        if (c.key !== k) return;
        var on = c.options.filter(function (o) { return v.indexOf(o) >= 0; });
        if (on.length) st[k] = on;
      });
    });
    return st;
  }
  // search with its filter params replaced by the state; others (utm_* etc.) kept in order.
  function withState(search, st, cols) {
    var out = pairs(search).filter(function (p) { return !cols.some(function (c) { return c.key === dec(p.split('=')[0]); }); });
    cols.forEach(function (c) { if (st[c.key]) out.push(c.key + '=' + st[c.key].map(encodeURIComponent).join(',')); });
    return out.length ? '?' + out.join('&') : '';
  }
  // row: values in column order; skip: a key left out of the test
  function matches(row, st, cols, skip) {
    return cols.every(function (c, i) { return c.key === skip || !st[c.key] || st[c.key].indexOf(row[i]) >= 0; });
  }
  // Values of one list that still have a row under the other lists; selected values always stay
  function available(col, i, rows, st, cols) {
    return col.options.filter(function (o) {
      return (st[col.key] || []).indexOf(o) >= 0 || rows.some(function (r) { return r[i] === o && matches(r, st, cols, col.key); });
    });
  }
  // Single choice (units, type): v on its own, or off again; a unit drops the selections in lists of the other unit
  function choose(st, col, v, cols) {
    var out = {}, off = (st[col.key] || []).join() === v;
    cols.forEach(function (c) { if (c.key !== col.key && st[c.key] && (off || col.key !== 'units' || !c.set || c.set === v)) out[c.key] = st[c.key]; });
    if (!off) out[col.key] = [v];
    return out;
  }
  // Values of a single choice that lead to a row; the selected value always stays
  function reachable(col, rows, st, cols) {
    var rest = {};
    for (var k in st) if (k !== col.key) rest[k] = st[k];
    return col.options.filter(function (o) {
      var next = choose(rest, col, o, cols);
      return (st[col.key] || []).indexOf(o) >= 0 || rows.some(function (r) { return matches(r, next, cols); });
    });
  }
  // State without the default series (inch)
  function slim(st) {
    var out = {};
    for (var k in st) if (k !== 'units' || st[k][0] !== 'inch') out[k] = st[k];
    return out;
  }
  function toggle(st, col, v) {
    var on = st[col.key] || [], out = {};
    for (var k in st) out[k] = st[k];
    out[col.key] = col.options.filter(function (o) { return (on.indexOf(o) >= 0) !== (o === v); });
    if (!out[col.key].length) delete out[col.key];
    return out;
  }
  // First size of a QD type with a matching row; sizes: labels in order, types: the size entries { label, rows }
  function firstMatch(sizes, types, st, cols) {
    return types.filter(function (t) { return sizes.indexOf(t.label) >= 0 && t.rows && t.rows.some(function (r) { return matches(r, st, cols); }); })[0];
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { firstMatch: firstMatch, parseQuery: parseQuery, withState: withState, matches: matches, available: available, toggle: toggle, choose: choose, reachable: reachable, slim: slim };
    return;
  }

  function init() {
    var table = document.querySelector('.spec-table'), defsEl = document.getElementById('filter-defs');
    if (!defsEl) return;
    var D = JSON.parse(defsEl.textContent), S = D.strings, cols = D.columns, st, link, open = {};   // link: the state as written in addresses
    var grid = D.grid ? document.querySelector('.tiles') : null;
    if (!table && !grid) return;
    // Size pages have no type list: links leave it out
    var linkCols = cols.filter(function (c) { return c.key !== 'type'; });
    var sized = D.types.filter(function (t) { return t.rows; });
    var tiles = grid ? sized.map(function (t) { return grid.querySelector('li[data-size="' + t.label + '"]'); }) : [];
    // Row groups: the inch table and, where there is one, the metric table in its own section
    var mrows = [].slice.call(document.querySelectorAll('#metric tr[data-units]'));
    var trs = grid ? [] : [].slice.call(table.tBodies[0].rows).concat(mrows);
    var tables = grid ? [] : [table].concat(mrows.length ? [mrows[0].parentNode.parentNode] : []);
    var sections = tables.map(function (t) { return t.parentNode.parentNode; });
    var rows = grid ? [].concat.apply([], sized.map(function (t) { return t.rows; }))
      : trs.map(function (r) { return cols.map(function (c) { return r.getAttribute('data-' + c.key); }); });
    var total = grid ? sized.length : rows.length;
    function el(tag, props, kids) {
      var e = document.createElement(tag);
      for (var k in props) if (k === 'text') e.textContent = props[k]; else e.setAttribute(k, props[k]);
      (kids || []).forEach(function (c) { e.appendChild(c); });
      return e;
    }
    function facet(id, title, kids) {
      return el('div', { class: 'facet', role: 'group', 'aria-labelledby': id }, [el('p', { class: 'facet-h', id: id, text: title })].concat(kids));
    }
    var count = el('p', { class: 'filters-count', role: 'status', 'aria-live': 'polite' });
    var clear = el('button', { type: 'button', class: 'facet-clear', text: S.clear });
    var badge = el('span', { class: 'filters-n' });
    var body = el('div', { class: 'filters-body' }, [el('div', { class: 'facet-top' }, [count, clear])]);
    var links = D.types.map(function (t) {
      return t.rows ? el('a', { class: 'facet-v', href: t.href, text: t.label }) : fixed(t, 'page');
    });
    // A value that is not a choice: the one of this page, or one with nothing to show yet
    function fixed(t, current) {
      return el('span', t.on ? { class: 'facet-v on', 'aria-current': current, text: t.label } : { class: 'facet-v off', role: 'link', 'aria-disabled': 'true', text: t.label });
    }
    var typeLinks = (D.groups.type || []).map(function (t) { return t.sizes ? el('a', { class: 'facet-v', text: t.label }) : fixed(t, 'true'); });
    function group(id, title, items) { return facet(id, title, [el('div', { class: 'facet-list facet-types facet-wide' }, items.map(function (t) { return fixed(t, 'true'); }))]); }
    body.appendChild(group('fc-bushing', S.bushing, D.groups.bushing));
    var lists = cols.map(function (c, i) {
      var more = el('button', { type: 'button', class: 'facet-more', text: '+ ' + S.more });
      var btns = c.options.map(function (o) {
        var b = el('button', { type: 'button', class: 'facet-v', 'aria-pressed': 'false', text: c.names ? c.names[o] : o });
        b.addEventListener('click', function () { apply(c.single ? choose(st, c, o, cols) : toggle(st, c, o)); });
        return b;
      });
      more.addEventListener('click', function () {
        open[c.key] = true;
        apply(st);
        var next = btns.filter(function (b) { return !b.hidden && b.getAttribute('aria-pressed') === 'false'; })[0];
        if (next) next.focus();
      });
      var box = body.appendChild(facet('fc-' + c.key, c.label + (c.unit ? ' (' + c.unit + ')' : ''), [el('div', { class: 'facet-list' + (c.key === 'type' ? ' facet-types facet-wide' : '') }, btns), more]));
      if (c.key === 'units' && !grid) body.appendChild(facet('fc-type', S.type, [el('div', { class: 'facet-list facet-types facet-wide' }, typeLinks)]));
      if (c.key === (grid ? 'type' : 'units')) {
        body.appendChild(facet('fc-size', S.size, [el('div', { class: 'facet-list facet-types' }, links)]));
      }
      return { btns: btns, more: more, group: box };
    });
    // Results button, pinned to the foot of the panel: goes to the table or the grid, hidden while that is on screen
    var scrollers = grid ? [grid] : tables.map(function (t) { return t.parentNode; }), seen = [];
    scrollers.forEach(function (s) { s.style.scrollMarginTop = '140px'; });
    if (grid) grid.setAttribute('tabindex', '-1');
    var go = el('button', { type: 'button', class: 'facet-go' });
    body.appendChild(go);
    go.addEventListener('click', function () {
      var scroller = scrollers[sections[1] && sections[0].hidden ? 1 : 0];
      go.hidden = true;   // before the scroll: on phones it stands above the results and would shift them
      scroller.scrollTop = 0;
      scroller.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      scroller.focus({ preventScroll: true });
    });
    var io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { seen[scrollers.indexOf(e.target)] = e.isIntersecting; });
        go.hidden = seen.some(Boolean);
      }, { rootMargin: '-130px 0px -200px' });
      scrollers.forEach(function (s) { io.observe(s); });
    }
    var box = el('details', { class: 'filters facets' }, [el('summary', {}, [document.createTextNode(S.models + ' '), badge]), body]);
    var clear2 = el('button', { type: 'button', class: 'filters-clear', text: S.clear });
    var msg = [el('span', { text: S.none + ' ' }), clear2];
    var none = grid ? el('div', { class: 'tiles-none', hidden: '' }, msg)
      : el('tr', { class: 'spec-none', hidden: '' }, [el('td', { colspan: String(table.tHead.rows[0].cells.length) }, msg)]);
    if (grid) grid.parentNode.insertBefore(none, grid.nextSibling);
    else table.appendChild(el('tbody', { class: 'spec-none-body' }, [none]));

    // Link to a size, with the selection; without a size it stays in view but is not clickable
    function point(a, t) {
      a.setAttribute('class', 'facet-v' + (t ? '' : ' off'));
      if (t) { a.setAttribute('href', t.href + withState('', link, linkCols)); a.removeAttribute('role'); a.removeAttribute('aria-disabled'); }
      else { a.removeAttribute('href'); a.setAttribute('role', 'link'); a.setAttribute('aria-disabled', 'true'); }
    }
    function apply(next) {
      if (!grid) {
        next = slim(next);
        if (!next.units) next.units = [next.mbore ? 'metric' : 'inch'];
      }
      st = next;
      link = grid ? st : slim(st);
      var n = 0, a = Object.keys(link).length;
      trs.forEach(function (r, i) { var ok = matches(rows[i], st, cols); r.hidden = !ok; if (ok) n++; });
      sized.forEach(function (t, i) {
        if (!tiles[i]) return;
        var ok = !!firstMatch([t.label], D.types, st, cols);
        tiles[i].hidden = !ok;
        if (ok) { n++; tiles[i].querySelector('a').setAttribute('href', t.href + withState('', link, linkCols)); }
      });
      if (sections[1]) {   // the message for no match is in the inch table
        var metric = st.units[0] === 'metric';
        document.querySelector('.prod-main').setAttribute('data-units', st.units[0]);
        sections[0].hidden = metric && n > 0;
        sections[1].hidden = !sections[0].hidden;
      }
      cols.forEach(function (c, i) {
        var on = st[c.key] || [], can = c.single ? (grid ? reachable(c, rows, st, cols) : c.options) : available(c, i, rows, st, cols), spare = false;
        if (!on.length) open[c.key] = false;
        c.options.forEach(function (o, j) {
          var b = lists[i].btns[j], sel = on.indexOf(o) >= 0, fold = on.length && !c.single && !open[c.key] && !sel;
          b.setAttribute('aria-pressed', String(sel));
          var dead = c.single && can.indexOf(o) < 0;   // a single choice stays in view, not clickable
          b.setAttribute('class', 'facet-v' + (sel ? ' on' : '') + (dead ? ' off' : ''));
          b.disabled = dead;
          b.hidden = !dead && (fold || can.indexOf(o) < 0);
          if (fold && can.indexOf(o) >= 0) spare = true;
        });
        lists[i].more.hidden = !spare;
        // Only the diameters of the series in view: metric ones once Metric is chosen
        lists[i].group.hidden = !can.length || (!!c.set && !on.length && c.set !== (st.units || ['inch'])[0]);
      });
      D.types.forEach(function (t, i) { if (t.rows) point(links[i], firstMatch([t.label], D.types, st, cols)); });
      (D.groups.type || []).forEach(function (t, i) { if (t.sizes) point(typeLinks[i], firstMatch(t.sizes, D.types, st, cols)); });
      none.hidden = n > 0;
      clear.disabled = !a;
      badge.textContent = a ? S.active.replace('{n}', a) : '';
      go.textContent = S.results.replace('{n}', n) + ' \u2193';
      go.setAttribute('class', 'facet-go' + (a ? ' on' : ''));
      count.textContent = S.count.replace('{n}', n).replace('{total}', grid ? total : rows.filter(function (r) { return r[0] === st.units[0]; }).length || total);
      var q = withState(location.search, link, cols);
      if (q !== withState(location.search, parseQuery(location.search, cols), cols)) history.replaceState(history.state, '', location.pathname + q + location.hash);
    }
    function reset() { apply({}); box.open = true; lists[0].btns[0].focus(); }
    clear.addEventListener('click', reset); clear2.addEventListener('click', reset);

    // Desktop (>= 900 px): open, in the rail. Phones: closed disclosure above the results; its badge counts the filters.
    var rail = document.querySelector('.prod-rail'), slot = document.querySelector('.spec-filter-slot');
    var mq = window.matchMedia('(min-width: 900px)');
    if (sections[1]) sections[0].parentNode.insertBefore(slot, sections[0]);   // stays in view when the inch section is hidden
    function place() { (mq.matches && rail ? rail : slot).appendChild(box); if (mq.matches) box.open = true; }
    if (mq.addEventListener) mq.addEventListener('change', place); else mq.addListener(place);
    apply(parseQuery(location.search, cols));
    place();
    return function () {   // before the content is exchanged (products-swap.js)
      if (io) io.disconnect();
      if (mq.removeEventListener) mq.removeEventListener('change', place); else mq.removeListener(place);
    };
  }
  var stop = null;
  function start() { if (stop) stop(); stop = init() || null; }
  window.q2mFilter = start;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
