/* Enlarged drawing of the Bushings & Hubs article: opens over the page; Close, Esc or a click beside the drawing leads back to it.
   Inlined by build-product-pages.js, also on the size pages, since the article page can be opened from there without a page load
   (products-swap.js). Without this script the links open the drawing itself. */
(function () {
  'use strict';
  if (!window.HTMLDialogElement) return;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.art-fig a');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    var fig = a.closest('.art-fig'), pic = fig.querySelector('img'), root = document.documentElement;
    var box = document.createElement('dialog'), close = document.createElement('button'), frame = document.createElement('div'), view = document.createElement('div'), img = document.createElement('img');
    box.className = 'art-box';
    box.setAttribute('aria-label', pic.alt);
    close.type = 'button';
    close.className = 'art-close';
    close.textContent = fig.getAttribute('data-close') + ' \u00d7';
    frame.className = 'art-frame';
    view.className = 'art-view';
    img.src = pic.getAttribute('src');
    img.alt = pic.alt;
    img.width = pic.getAttribute('width');
    img.height = pic.getAttribute('height');
    frame.style.setProperty('--ratio', img.getAttribute('width') / img.getAttribute('height'));
    view.appendChild(img);
    frame.appendChild(close);   // on the picture, top right, also while the picture is moved on a phone
    frame.appendChild(view);
    box.appendChild(frame);
    fig.parentNode.appendChild(box);
    close.addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (ev) { if (ev.target === box) box.close(); });
    box.addEventListener('close', function () {
      root.style.overflow = '';
      box.remove();
      a.focus({ preventScroll: true });
    });
    root.style.overflow = 'hidden';   // the page behind stays where it is
    box.showModal();
  });
})();
