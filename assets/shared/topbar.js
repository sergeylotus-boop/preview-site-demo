(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;

  function pick() {
    var hdr = d.getElementById('hdr') || d.querySelector('header');
    if (!hdr) return null;
    hdr.classList.add('vtop-header');
    var crumbs = null, n = hdr.nextElementSibling, guard = 0;
    while (n && guard++ < 4) {
      if (n.id === 'mobMenuOverlay' || (n.classList && n.classList.contains('mob-menu-overlay'))) {
        n = n.nextElementSibling; continue;
      }
      if (n.querySelector) {
        var link = n.querySelector('a[href="index.html"], a[href="./index.html"], a[href="/index.html"]');
        if (link && /Главная/i.test(n.textContent || '')) {
          var h = n.getBoundingClientRect().height;
          if (h > 0 && h <= 90) crumbs = n;
        }
      }
      break;
    }
    if (crumbs) crumbs.classList.add('vtop-crumbs');
    return { hdr: hdr, crumbs: crumbs };
  }

  var parts = pick();
  if (!parts) return;

  function measure() {
    var hh = parts.hdr.getBoundingClientRect().height;
    var ch = parts.crumbs ? parts.crumbs.getBoundingClientRect().height : 0;
    root.style.setProperty('--tb-hdr', hh.toFixed(2) + 'px');
    root.style.setProperty('--tb-total', (hh + ch).toFixed(2) + 'px');
  }
  measure();

  var raf = null;
  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = null; measure(); });
  }
  w.addEventListener('resize', schedule, { passive: true });
  w.addEventListener('orientationchange', schedule);
  w.addEventListener('load', measure);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure).catch(function () {});
  if (w.ResizeObserver) {
    var ro = new ResizeObserver(schedule);
    ro.observe(parts.hdr);
    if (parts.crumbs) ro.observe(parts.crumbs);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var stuck = (w.pageYOffset || root.scrollTop || 0) > 6;
      parts.hdr.classList.toggle('vtop-stuck', stuck);
      if (parts.crumbs) parts.crumbs.classList.toggle('vtop-stuck', stuck);
    });
  }
  w.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  d.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var a = t.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id) return;
    var el = d.getElementById(id);
    if (!el) return;
    e.preventDefault();
    var total = parseFloat(getComputedStyle(root).getPropertyValue('--tb-total')) || 72;
    var y = el.getBoundingClientRect().top + (w.pageYOffset || 0) - total - 16;
    w.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  });
})();