/* Capacity units on the silo page, inlined by build-product-pages.js; reads script#unit-defs.
   The page is built in metric tonnes; table data-cap values, filter values and URL ?cap stay in tonnes.
   Pure helpers are exported for Node tests (test-products-units.js). */
(function () {
  'use strict';
  // Units per metric tonne. bbl is the cement barrel (376 lb), lt the imperial ton (2240 lb).
  var LB = 0.45359237;
  var PER_T = { t: 1, bbl: 1000 / (376 * LB), lt: 1000 / (2240 * LB) };
  var DIGITS = { t: 0, bbl: 0, lt: 1 };
  function convert(t, unit, decimal) { return (t * PER_T[unit]).toFixed(DIGITS[unit]).replace('.', decimal); }
  function unitFromQuery(search) {
    var m = /[?&]unit=(bbl|lt)(&|$)/.exec(search || '');
    return m ? m[1] : 't';
  }
  function withUnit(search, unit) {
    var keep = String(search || '').replace(/^\?/, '').split('&').filter(function (p) { return p && p.split('=')[0] !== 'unit'; });
    if (unit !== 't') keep.push('unit=' + unit);
    return keep.length ? '?' + keep.join('&') : '';
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { convert: convert, unitFromQuery: unitFromQuery, withUnit: withUnit }; return; }

  function init() {
    var defsEl = document.getElementById('unit-defs'), body = document.querySelector('.filters-body');
    if (!defsEl || !body) return;
    var D = JSON.parse(defsEl.textContent), S = D.strings;
    var all = function (sel) { return [].slice.call(document.querySelectorAll(sel)); };
    var field = document.createElement('div'), label = document.createElement('label');
    var select = document.createElement('select'), note = document.createElement('p');
    field.className = 'f-field';
    label.htmlFor = select.id = 'f-unit';
    label.textContent = S.label;
    Object.keys(PER_T).forEach(function (u) {
      var o = document.createElement('option');
      o.value = u; o.textContent = S.names[u];
      select.appendChild(o);
    });
    note.className = 'f-note';
    note.textContent = S.note;
    field.appendChild(label); field.appendChild(select); field.appendChild(note);
    body.insertBefore(field, body.firstChild);

    function show(unit) {
      var sym = S.symbols[unit];
      var val = function (t) { return convert(Number(t), unit, D.decimal); };
      // data-t (and data-t2 for a range) hold tonnes; data-bare cells omit the symbol.
      all('[data-t]').forEach(function (e) {
        var t2 = e.getAttribute('data-t2');
        e.textContent = val(e.getAttribute('data-t')) + (t2 ? '–' + val(t2) : '') + (e.hasAttribute('data-bare') ? '' : ' ' + sym);
      });
      all('a[data-row]').forEach(function (a) {
        a.setAttribute('aria-label', a.getAttribute('data-model') + ', ' + a.querySelector('[data-t]').textContent);
      });
      all('[data-cap-unit]').forEach(function (e) { e.textContent = '(' + sym + ')'; });
      all('label[for="f-cap"]').forEach(function (e) { e.textContent = D.capLabel + ' (' + sym + ')'; });
      all('#f-cap option').forEach(function (o) { if (o.value) o.textContent = val(o.value); });
    }
    select.addEventListener('change', function () {
      show(select.value);
      history.replaceState(history.state, '', location.pathname + withUnit(location.search, select.value) + location.hash);
    });
    select.value = unitFromQuery(location.search);
    if (select.value !== 't') { show(select.value); body.parentNode.open = true; }
  }
  // Registered after the filter script's listener, so the filter box exists by now.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
