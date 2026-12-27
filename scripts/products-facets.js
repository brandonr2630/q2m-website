/* List filters (catalogue style) for spec tables, inlined by build-product-pages.js on families with specs.facets; reads script#filter-defs.
   Every value is a toggle button: values in one list add up, lists narrow each other, and values that no longer apply are hidden.
   Order (owner request): bushing, units, type, size class, shaft diameter. Links to the sibling sizes carry the selection;
   a size without a matching row or without a page stays in view but is not clickable.
   Units (inch / metric) is a single choice: it drops the selections of the other unit's lists, and a section with no matching row is hidden.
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
  // Single choice (units): v on its own, or off again; selections in lists of another unit are dropped
  function choose(st, col, v, cols) {
    var out = {}, off = (st[col.key] || []).join() === v;
    cols.forEach(function (c) { if (c.key !== col.key && st[c.key] && (off || !c.set || c.set === v)) out[c.key] = st[c.key]; });
    if (!off) out[col.key] = [v];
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
    module.exports = { firstMatch: firstMatch, parseQuery: parseQuery, withState: withState, matches: matches, available: available, toggle: toggle, choose: choose };
    return;
  }

  function init() {
    var table = document.querySelector('.spec-table'), defsEl = document.getElementById('filter-defs');
    if (!table || !defsEl) return;
    var D = JSON.parse(defsEl.textContent), S = D.strings, cols = D.columns, st, open = {};
    // Row groups: the inch table and, where there is one, the metric table in its own section
    var mrows = [].slice.call(document.querySelectorAll('#metric tr[data-units]'));
    var trs = [].slice.call(table.tBodies[0].rows).concat(mrows);
    var tables = [table].concat(mrows.length ? [mrows[0].parentNode.parentNode] : []);
    var sections = tables.map(function (t) { return t.parentNode.parentNode; });
    var rows = trs.map(function (r) { return cols.map(function (c) { return r.getAttribute('data-' + c.key); }); });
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
    var typeLinks = D.groups.type.map(function (t) { return t.sizes ? el('a', { class: 'facet-v', text: t.label }) : fixed(t, 'true'); });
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
      var box = body.appendChild(facet('fc-' + c.key, c.label + (c.unit ? ' (' + c.unit + ')' : ''), [el('div', { class: 'facet-list' }, btns), more]));
      if (!i) {   // after the units
        body.appendChild(facet('fc-type', S.type, [el('div', { class: 'facet-list facet-types facet-wide' }, typeLinks)]));
        body.appendChild(facet('fc-size', S.size, [el('div', { class: 'facet-list facet-types' }, links)]));
      }
      return { btns: btns, more: more, group: box };
    });
    // Results button, pinned to the foot of the panel: goes to the table, hidden while the table is on screen
    var scrollers = tables.map(function (t) { t.parentNode.style.scrollMarginTop = '140px'; return t.parentNode; }), seen = [];
    var go = el('button', { type: 'button', class: 'facet-go' });
    body.appendChild(go);
    go.addEventListener('click', function () {
      var scroller = scrollers[sections[0].hidden ? 1 : 0];
      scroller.scrollTop = 0;
      scroller.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      scroller.focus({ preventScroll: true });
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { seen[scrollers.indexOf(e.target)] = e.isIntersecting; });
        go.hidden = seen.some(Boolean);
      }, { rootMargin: '-130px 0px -200px' });
      scrollers.forEach(function (s) { io.observe(s); });
    }
    var box = el('details', { class: 'filters facets' }, [el('summary', {}, [document.createTextNode(S.models + ' '), badge]), body]);
    var clear2 = el('button', { type: 'button', class: 'filters-clear', text: S.clear });
    var none = el('tr', { class: 'spec-none', hidden: '' }, [el('td', { colspan: String(table.tHead.rows[0].cells.length) }, [el('span', { text: S.none + ' ' }), clear2])]);
    table.appendChild(el('tbody', { class: 'spec-none-body' }, [none]));

    // Link to a size, with the selection; without a size it stays in view but is not clickable
    function point(a, t) {
      a.setAttribute('class', 'facet-v' + (t ? '' : ' off'));
      if (t) { a.setAttribute('href', t.href + withState('', st, cols)); a.removeAttribute('role'); a.removeAttribute('aria-disabled'); }
      else { a.removeAttribute('href'); a.setAttribute('role', 'link'); a.setAttribute('aria-disabled', 'true'); }
    }
    function apply(next) {
      var n = 0, inch = 0, a = Object.keys(next).length;
      st = next;
      trs.forEach(function (r, i) { var ok = matches(rows[i], st, cols); r.hidden = !ok; if (ok) { n++; if (mrows.indexOf(r) < 0) inch++; } });
      if (sections[1]) { sections[0].hidden = n > 0 && !inch; sections[1].hidden = n === inch; }
      cols.forEach(function (c, i) {
        var on = st[c.key] || [], can = c.single ? c.options : available(c, i, rows, st, cols), spare = false;
        if (!on.length) open[c.key] = false;
        c.options.forEach(function (o, j) {
          var b = lists[i].btns[j], sel = on.indexOf(o) >= 0, fold = on.length && !c.single && !open[c.key] && !sel;
          b.setAttribute('aria-pressed', String(sel));
          b.setAttribute('class', 'facet-v' + (sel ? ' on' : ''));
          b.hidden = fold || can.indexOf(o) < 0;
          if (fold && can.indexOf(o) >= 0) spare = true;
        });
        lists[i].more.hidden = !spare;
        lists[i].group.hidden = !can.length;
      });
      D.types.forEach(function (t, i) { if (t.rows) point(links[i], firstMatch([t.label], D.types, st, cols)); });
      D.groups.type.forEach(function (t, i) { if (t.sizes) point(typeLinks[i], firstMatch(t.sizes, D.types, st, cols)); });
      none.hidden = n > 0;
      clear.disabled = !a;
      badge.textContent = a ? S.active.replace('{n}', a) : '';
      go.textContent = S.results.replace('{n}', n) + ' \u2193';
      go.setAttribute('class', 'facet-go' + (a ? ' on' : ''));
      count.textContent = S.count.replace('{n}', n).replace('{total}', rows.length);
      var q = withState(location.search, st, cols);
      if (q !== withState(location.search, parseQuery(location.search, cols), cols)) history.replaceState(history.state, '', location.pathname + q + location.hash);
    }
    function reset() { apply({}); box.open = true; lists[0].btns[0].focus(); }
    clear.addEventListener('click', reset); clear2.addEventListener('click', reset);

    // Desktop (>= 900 px): open, in the rail. Phones: closed disclosure above the table.
    var rail = document.querySelector('.prod-rail'), slot = document.querySelector('.spec-filter-slot');
    var mq = window.matchMedia('(min-width: 900px)');
    if (sections[1]) sections[0].parentNode.insertBefore(slot, sections[0]);   // stays in view when the inch section is hidden
    function place() { (mq.matches && rail ? rail : slot).appendChild(box); if (mq.matches) box.open = true; }
    if (mq.addEventListener) mq.addEventListener('change', place); else mq.addListener(place);
    apply(parseQuery(location.search, cols));
    if (Object.keys(st).length) box.open = true;
    place();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
