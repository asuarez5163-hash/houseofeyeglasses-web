// Lens pages, eye care guides and face-shape pages (12/16). The Central writes their prices and their twelve frames INTO the HTML
// (lib/optica/servicios.py, `fill: srv…` in build.py), so this script has little left to do:
// · [data-precio="<dictionary key>"]: when the visitor changes the language, the same text with the numbers of data/manifest.json
//   (lentes + the lowest frame price). On load it only repaints a line whose text is not the one the manifest gives: what the page
//   shows is always what the payment Worker charges. Without the manifest the page stays as it was written.
// · #tp-grid: left alone when it already has its frames; an empty one gets the best sellers, as before.
// · the tab title follows the language (tp.<page>.meta).
// It takes over tipo.js, tipo2.js and guias.js on these pages (a new file: the CDN keeps a published script for 30 days).
(() => {
  'use strict';
  const main = document.querySelector('main[data-tp]');
  if (!main) return;
  const CAT = window.hoeCatalog;
  const T = k => (window.hoeT ? window.hoeT(k) : k);
  const ALIAS = { blue: 'blue_light', photo: 'light_responsive' };
  const els = document.querySelectorAll('[data-precio]');
  let nums = null;

  function paint() {
    if (!nums) return;
    els.forEach(el => {
      const key = el.dataset.precio, pat = T(key);
      if (!pat || pat === key) return;
      let missing = false;
      const out = String(pat).replace(/\{([a-z0-9_]+(?:\+[a-z0-9_]+)*)\}/g, (m, hole) => {
        const parts = hole.split('+').map(p => nums[ALIAS[p] || p]);
        if (parts.some(v => !(v > 0))) { missing = true; return m; }
        return '<b>' + CAT.price(parts.reduce((s, v) => s + v, 0)) + '</b>';
      });
      if (missing) return;                                            // a number is missing: the line stays as it was written
      const box = document.createElement('div');
      box.innerHTML = out;
      if (box.textContent !== el.textContent) el.innerHTML = out;
    });
  }
  function title() {
    const key = 'tp.' + main.dataset.tp + '.meta', t = T(key);
    if (t && t !== key) document.title = t;
  }

  if (CAT) {
    if (els.length) CAT.manifest().then(m => {
      const L = m && m.lentes;
      if (!L) return;
      const raw = Object.assign({}, L.progressive || {}), piezas = L.piezas || {};
      Object.keys(piezas).forEach(k => { raw[k.replace(/-/g, '_')] = piezas[k]; });
      raw.frame_min = m.facets && Array.isArray(m.facets.price) ? m.facets.price[0] : 0;
      nums = {};
      Object.keys(raw).forEach(k => { if (Number(raw[k]) > 0) nums[k] = Number(raw[k]); });
      paint();
    }).catch(() => { /* no manifest: the page stays as it was written */ });
    const grid = document.getElementById('tp-grid');
    if (grid && !grid.querySelector('.fcard')) CAT.featured().then(list => {
      if (!list || !list.length || !window.hoeFrameCard) return;
      grid.innerHTML = list.slice(0, 12).map(f => window.hoeFrameCard(f)).join('');
      if (window.hoeMotion && typeof window.hoeMotion.reveal === 'function') window.hoeMotion.reveal(grid, { stagger: 60 });
    }).catch(() => { /* the grid stays empty */ });
  }
  title();
  document.addEventListener('hoe:lang', () => { paint(); title(); });
})();
