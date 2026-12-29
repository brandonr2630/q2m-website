/* Bushing filter without page loads: a click on a size or type (or a tile, or a link between a hub and its bushing) fetches that page and exchanges the content in
   one step, so the screen does not flash. The address, title, language links and Back button follow. Inlined after
   products-facets.js by build-product-pages.js. Anything unexpected falls back to a normal page load. */
(function () {
  'use strict';
  if (!window.fetch || !window.DOMParser || !history.pushState || !window.q2mFilter) return;
  var LINKS = '.facets a[href], a.filters-clear, .tile-groups a[href], a.swap-link';
  var pages = {}, shown = location.pathname, turn = 0;

  function page(path) {
    if (!pages[path]) {
      pages[path] = fetch(path).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      });
      pages[path].catch(function () { delete pages[path]; });
    }
    return pages[path];
  }
  // The pictures in view are loaded first; a slow one does not hold the page for more than a second
  function pictures(main) {
    var all = [].slice.call(main.querySelectorAll('.fam-top picture, .bores-side picture, .tiles img')).slice(0, 14).map(function (p) {
      var source = p.querySelector('source'), img = new Image();
      img.src = source ? source.getAttribute('srcset') : (p.querySelector('img') || p).getAttribute('src');
      return img.decode ? img.decode().catch(function () {}) : null;
    });
    return Promise.race([Promise.all(all), new Promise(function (r) { setTimeout(r, 1000); })]);
  }
  function copy(doc, selector, attribute) {
    var from = doc.querySelectorAll(selector);
    [].forEach.call(document.querySelectorAll(selector), function (e, i) {
      if (from[i]) e.setAttribute(attribute, from[i].getAttribute(attribute));
    });
  }
  function show(url, push) {
    var mine = ++turn, main = document.querySelector('main.products-page');
    main.setAttribute('aria-busy', 'true');
    page(url.pathname).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html'), next = doc.querySelector('main.products-page'), defs = doc.getElementById('filter-defs');
      if (!next || !defs) throw new Error('not a filter page');
      return pictures(next).then(function () {
        if (mine !== turn) return;   // another choice was made meanwhile
        var rail = main.querySelector('.prod-rail'), at = rail ? rail.scrollTop : 0;
        var stay = main.querySelector('.bores-duo') && next.querySelector('.bores-duo') && window.matchMedia('(min-width: 900px)').matches;
        if (push) history.pushState(null, '', url.href);
        shown = url.pathname;
        document.title = doc.title;
        document.getElementById('filter-defs').textContent = defs.textContent;
        copy(doc, 'link[rel="canonical"], link[rel="alternate"][hreflang], .footer-langs a, .cta-section .cta-btn-primary', 'href');
        copy(doc, '.lang-flag', 'data-href');
        next = document.importNode(next, true);
        main.parentNode.replaceChild(next, main);
        window.q2mFilter();
        rail = next.querySelector('.prod-rail');
        if (rail) rail.scrollTop = at;
        if (push && !stay) window.scrollTo({ top: 0, behavior: 'instant' });
        if (window.q2mReveal) window.q2mReveal();   // the hub size chosen
        // The link that was used is gone: keyboard and screen reader users go on from the chosen size
        var current = next.querySelector('.facet-v[aria-current="page"]') || next.querySelector('.facet-v[aria-pressed="true"]') || next.querySelector('.facet-v.on') || next.querySelector('button.facet-v');
        if (push && current) { if (current.tagName !== 'BUTTON') current.setAttribute('tabindex', '-1'); current.focus({ preventScroll: true }); }
      });
    }).catch(function () { if (mine === turn) { if (push) location.assign(url.href); else location.reload(); } });
  }
  function target(e) {
    var a = e.target.closest && e.target.closest(LINKS);
    return a && a.origin === location.origin ? a : null;
  }
  document.addEventListener('click', function (e) {
    var a = target(e);
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    show(new URL(a.href), true);
  });
  // Fetched as soon as the pointer or the keyboard is on a link, so that the click shows it at once
  ['pointerover', 'focusin'].forEach(function (type) {
    document.addEventListener(type, function (e) { var a = target(e); if (a) page(a.pathname).catch(function () {}); });
  });
  window.addEventListener('popstate', function () { if (location.pathname !== shown) show(new URL(location.href), false); });
})();
