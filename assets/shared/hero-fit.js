(function () {
  'use strict';
  var d = document, w = window;
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PROPS = ['paddingTop','paddingBottom','marginTop','marginBottom','rowGap','columnGap','fontSize'];
  function hdr() {
    var h = d.getElementById('hdr') || d.querySelector('header');
    return h ? Math.round(h.getBoundingClientRect().height) : 72;
  }
  function desktop() { return w.innerWidth >= 768 && w.innerHeight >= 560; }
  function snap(hero, bg) {
    var out = [], els = hero.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (bg && (el === bg || bg.contains(el))) continue;
      var cs = getComputedStyle(el), rec = { el: el, num: {} };
      for (var p = 0; p < PROPS.length; p++) {
        var k = PROPS[p], raw = cs[k], n = parseFloat(raw);
        rec.num[k] = (raw === 'auto' || raw === 'normal' || !isFinite(n)) ? null : n;
      }
      out.push(rec);
    }
    return out;
  }
  function scale(list, f) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      for (var p = 0; p < PROPS.length; p++) {
        var k = PROPS[p];
        if (r.num[k] === null || (k === 'fontSize' && r.num[k] === 0)) continue;
        r.el.style[k] = (r.num[k] * f).toFixed(2) + 'px';
      }
    }
  }
  function unscale(list) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      for (var p = 0; p < PROPS.length; p++) r.el.style[PROPS[p]] = '';
    }
  }
  function fit(hero, list) {
    unscale(list);
    if (!desktop()) { hero.style.minHeight = ''; return; }
    var target = w.innerHeight - hdr();
    hero.style.minHeight = '0px';
    var natural = hero.getBoundingClientRect().height;
    if (natural > target) {
      var f = Math.max(0.62, target / natural);
      for (var it = 0; it < 4; it++) {
        scale(list, f);
        var h = hero.getBoundingClientRect().height;
        if (h <= target + 1) break;
        var nf = Math.max(0.62, f * (target / h));
        if (nf === f) break;
        f = nf;
      }
    }
    hero.style.minHeight = '';
  }
  function rise(hero, nodes) {
    var seen = [];
    nodes.forEach(function (el) {
      if (!el || seen.indexOf(el) > -1) return;
      seen.push(el);
      el.classList.add('vh-rise');
      el.style.transitionDelay = (seen.length - 1) * 90 + 'ms';
    });
    var show = function () { hero.classList.add('vh-in'); };
    if (reduce) { show(); return; }
    requestAnimationFrame(function () { requestAnimationFrame(show); });
    setTimeout(show, 900);
  }
  function init() {
    try {
      var h1 = d.querySelector('h1');
      if (!h1) return;
      var hero = h1.closest('section');
      if (!hero || hero.__vhDone) return;
      hero.__vhDone = true;
      d.documentElement.style.setProperty('--vh-hdr', hdr() + 'px');
      hero.classList.add('vh-hero');
      var bg = null, inflow = [];
      Array.prototype.forEach.call(hero.children, function (el) {
        var pos = getComputedStyle(el).position;
        if (pos === 'absolute' || pos === 'fixed') { if (!bg) bg = el; }
        else inflow.push(el);
      });
      if (bg) bg.classList.add('vh-bg');
      var body = null;
      inflow.forEach(function (el) { if (!body && el.contains(h1)) body = el; });
      if (!body) return;
      body.classList.add('vh-body');
      var top = null, metrics = null;
      inflow.forEach(function (el, i) {
        if (el === body) return;
        if (i === 0) { top = el; el.classList.add('vh-top'); }
        else if (i === inflow.length - 1) { metrics = el; el.classList.add('vh-metrics'); }
        else el.classList.add('vh-aux');
      });
      var list = hero.classList.contains('hero-fit') ? [] : snap(hero, bg);
      fit(hero, list);
      var act = body.querySelector('a.btn-primary, a.btn-on-dark, .btn-primary');
      rise(hero, [
        top,
        body.querySelector('.hero-eyebrow, .label-eyebrow'),
        h1,
        body.querySelector('p'),
        act ? act.parentElement : null,
        body.querySelector('.hero-controls'),
        metrics
      ]);
      var t = null;
      function refit() {
        d.documentElement.style.setProperty('--vh-hdr', hdr() + 'px');
        fit(hero, list);
      }
      w.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(refit, 160); });
      w.addEventListener('load', refit);
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(refit);
    } catch (e) {
      var h = d.querySelector('section.vh-hero');
      if (h) h.classList.add('vh-in');
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init);
  else init();
})();