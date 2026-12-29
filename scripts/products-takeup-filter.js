/* Filter of the take-up assembly and UCT bearing pages (the bearings have no travel list), inlined there by build-product-pages.js; reads script#filter-defs.
   Order (owner request): inch or metric, shaft size, travel. The shaft size picks the bearing bore: it leaves the models whose
   frame takes that bearing, names only the matching bearing in their rows, and marks the frame's column in the other tables.
   Each list is a single choice; a value without a model under the other choice stays in view but is not clickable.
   Inch is the default and stays out of the address. Pure helpers are exported for test-products-takeup.js. */
(function () {
  'use strict';
  var KEYS = ['shaft', 'travel'];
  // rows: { units, shafts: [...], travel }; st: { units, shaft?, travel? }
  function matches(r, st) {
    return r.units === st.units && (!st.shaft || r.shafts.indexOf(st.shaft) >= 0) && (!st.travel || r.travel === st.travel);
  }
  function choose(st, key, v) {
    if (key === 'units') return v === st.units ? st : { units: v };   // sizes belong to one series
    var out = { units: st.units };
    KEYS.forEach(function (k) { if (st[k]) out[k] = st[k]; });
    if (out[key] === v) delete out[key]; else out[key] = v;
    return out;
  }
  function possible(rows, st, key, v) {
    var next = { units: st.units };
    KEYS.forEach(function (k) { if (st[k]) next[k] = st[k]; });
    next[key] = v;
    return rows.some(function (r) { return matches(r, next); });
  }
  // A size of the other series, or a pair that no model has, is dropped
  function fromQuery(search, lists, rows) {
    var q = new URLSearchParams(search), st = { units: q.get('units') === 'metric' ? 'metric' : 'inch' };
    KEYS.forEach(function (k) {
      var v = q.get(k);
      if (v && lists[st.units][k].indexOf(v) >= 0 && possible(rows, st, k, v)) st[k] = v;
    });
    return st;
  }
  // Other parameters (utm_* etc.) are kept
  function toQuery(search, st) {
    var q = new URLSearchParams(search);
    ['units'].concat(KEYS).forEach(function (k) { q.delete(k); });
    if (st.units === 'metric') q.set('units', 'metric');
    KEYS.forEach(function (k) { if (st[k]) q.set(k, st[k]); });
    var s = q.toString();
    return s ? '?' + s : '';
  }
  function count(st) { return (st.units === 'metric' ? 1 : 0) + KEYS.filter(function (k) { return st[k]; }).length; }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { matches: matches, choose: choose, possible: possible, fromQuery: fromQuery, toQuery: toQuery, count: count };
    return;
  }

  function el(tag, props, kids) {
    var e = document.createElement(tag);
    for (var k in props) if (k === 'text') e.textContent = props[k]; else e.setAttribute(k, props[k]);
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }
  function all(s, root) { return [].slice.call((root || document).querySelectorAll(s)); }

  function init() {
    var defs = document.getElementById('filter-defs'), main = document.querySelector('.prod-main');
    if (!defs || !main) return;
    var D = JSON.parse(defs.textContent), S = D.strings, st;
    var trs = all('#sizes tbody tr');
    var rows = trs.map(function (r) { return { units: r.getAttribute('data-units'), shafts: r.getAttribute('data-shaft').split('|'), travel: r.getAttribute('data-travel') }; });
    var btns = [], groups = [];
    function list(key, units, label, options) {
      var id = 'fc-' + key + (units ? '-' + units : '');
      var g = el('div', { class: 'facet', role: 'group', 'aria-labelledby': id }, [el('p', { class: 'facet-h', id: id, text: label }),
        el('div', { class: 'facet-list' }, options.map(function (o) {
          var b = el('button', { type: 'button', class: 'facet-v', text: o.label });
          b.addEventListener('click', function () { apply(choose(st, key, o.v)); });
          btns.push({ b: b, key: key, v: o.v, units: units });
          return b;
        }))]);
      groups.push({ g: g, units: units });
      return g;
    }
    var body = el('div', { class: 'filters-body' });
    var status = body.appendChild(el('p', { class: 'filters-count', role: 'status', 'aria-live': 'polite' }));
    body.appendChild(list('units', null, S.units, D.units));
    KEYS.forEach(function (k) {
      ['inch', 'metric'].forEach(function (u) {
        if (!D.lists[u][k].length) return;
        body.appendChild(list(k, u, S[k] + ' (' + (u === 'inch' ? 'in' : 'mm') + ')', D.lists[u][k].map(function (v) { return { v: v, label: v }; })));
      });
    });
    var badge = el('span', { class: 'filters-n' });
    var clear = el('button', { type: 'button', class: 'filters-clear filters-all', text: S.clear });
    clear.addEventListener('click', function () { apply({ units: 'inch' }); btns[0].b.focus(); });
    var box = el('details', { class: 'filters facets' }, [el('summary', {}, [document.createTextNode(S.models + ' '), badge]), body]);
    var wrap = el('div', { class: 'filters-box' }, [clear, box]);

    function apply(next) {
      st = next;
      var n = 0, a = count(st), frames = [];
      main.setAttribute('data-units', st.units);
      trs.forEach(function (tr, i) {
        var ok = matches(rows[i], st);
        tr.hidden = !ok;
        if (ok) { n++; frames.push(tr.getAttribute('data-frame')); }
        all('.tu-fit', tr).forEach(function (f) { f.hidden = !!st.shaft && ok && f.getAttribute('data-shaft') !== st.shaft; });
      });
      all('.tu-table th[data-frame], .tu-table td[data-frame]').forEach(function (c) { c.classList.toggle('on', !!st.shaft && frames.indexOf(c.getAttribute('data-frame')) >= 0); });
      groups.forEach(function (g) { g.g.hidden = !!g.units && g.units !== st.units; });
      btns.forEach(function (x) {
        if (x.units && x.units !== st.units) return;
        var on = st[x.key] === x.v, dead = x.key !== 'units' && !on && !possible(rows, st, x.key, x.v);
        x.b.setAttribute('aria-pressed', String(on));
        x.b.setAttribute('class', 'facet-v' + (on ? ' on' : '') + (dead ? ' off' : ''));
        x.b.disabled = dead;
      });
      clear.hidden = !a;
      badge.textContent = a ? S.active.replace('{n}', a) : '';
      status.textContent = S.count.replace('{n}', n).replace('{total}', rows.filter(function (r) { return r.units === st.units; }).length);
      var q = toQuery(location.search, st);
      if (q !== toQuery(location.search, fromQuery(location.search, D.lists, rows))) history.replaceState(history.state, '', location.pathname + q + location.hash);
    }

    // Desktop (>= 900 px): open, in the rail. Phones: closed disclosure above the table.
    var rail = document.querySelector('.prod-rail'), slot = document.querySelector('.spec-filter-slot'), mq = window.matchMedia('(min-width: 900px)');
    function place() { (mq.matches && rail ? rail : slot).appendChild(wrap); if (mq.matches) box.open = true; }
    if (mq.addEventListener) mq.addEventListener('change', place); else mq.addListener(place);
    apply(fromQuery(location.search, D.lists, rows));
    place();
  }
  init();   // at once: the script stands at the end of the page, and the filter must be there at the first paint
})();
