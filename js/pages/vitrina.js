// 12/19 (paso 6, points 30, 132, 152, 345 and 349 of the Google list): the showcase of the eleven service pages (the ten lens pages
// and sunglasses.html). The Central writes up to 240 frames INTO the HTML (lib/optica/servicios.py, data-n on the list), each card
// with data-g (for whom), data-sh (shape), data-mat (material) and data-p (price). This script only shows, hides and orders those
// cards: for whom · shape · material · sort, the same filters and words as the catalog, and «Show more» 24 at a time. It never paints
// or removes a card: the links Google and the AI assistants read are the ones a visitor sees.
// · Women and Men include Unisex; Kids is exact (as sunglasses.js and the catalog links of the sunglasses page did).
// · The «See all» link (data-vit-all) takes the filters to the catalog (catalogo.html?cat=…&shape=…&material=…).
// · sunglasses.html (data-vit="sun"): its count is the whole collection (the sun chunk), as before, with the filters on.
// Without JavaScript the first 24 are shown (css/pages/vitrina.css) and all 240 links are in the HTML.
(() => {
  'use strict';
  const grid = document.querySelector('[data-vit-grid]');
  if (!grid) return;
  const root = grid.closest('[data-vit]') || document.body;
  const STEP = 24;
  const sun = root.dataset.vit === 'sun';
  const T = k => (window.hoeT ? window.hoeT(k) : k);
  const $ = s => root.querySelector(s);
  const cards = Array.from(grid.children).filter(li => li.classList.contains('fcard'));
  if (!cards.length) return;
  cards.forEach((li, i) => { li.dataset.i = String(i); });

  const gBtns = Array.from(root.querySelectorAll('[data-vit-g]'));
  const fSel = Array.from(root.querySelectorAll('[data-vit-f]'));
  const sortSel = $('[data-vit-sort]');
  const count = $('[data-vit-count]');
  const more = $('[data-vit-more]');
  const moreBtn = $('[data-vit-more-btn]');
  const shown = $('[data-vit-shown]');
  const empty = $('[data-vit-empty]');
  const allLink = $('[data-vit-all]');
  const allBase = allLink ? allLink.getAttribute('href').split('?')[0] : '';
  const st = { g: 'all', sh: '', mat: '', sort: 'rel', limit: STEP };
  let chunk = null;                                                        // sunglasses: the whole collection, for the count

  const forWhom = (g, want) => want === 'all' || (want === 'kids' ? g === 'kids' : g === want || g === 'unisex');
  const fits = (rec, skip) => (skip === 'g' || forWhom(rec.g, st.g))
    && (skip === 'sh' || !st.sh || rec.sh === st.sh) && (skip === 'mat' || !st.mat || rec.mat === st.mat);
  const ofCard = li => ({ g: li.dataset.g || '', sh: li.dataset.sh || '', mat: li.dataset.mat || '' });
  const name = li => ((li.querySelector('.fcard-name') || {}).textContent || '').trim();
  const price = li => Number(li.dataset.p) || 0;

  // an option with no frame (given the other filters) is greyed out and hidden; the chosen one always stays
  function options() {
    fSel.forEach(sel => {
      const key = sel.dataset.vitF;
      const have = new Set(cards.map(ofCard).filter(r => fits(r, key)).map(r => r[key]));
      Array.from(sel.options).forEach(o => {
        const off = !!o.value && !have.has(o.value) && o.value !== st[key];
        o.disabled = off;
        o.hidden = off;
      });
    });
    gBtns.forEach(b => {
      const v = b.dataset.vitG;
      b.setAttribute('aria-pressed', String(v === st.g));
      b.disabled = v !== 'all' && v !== st.g && !cards.some(li => { const r = ofCard(li); return forWhom(r.g, v) && fits(r, 'g'); });
    });
  }

  function order() {
    const by = {
      rel: (a, b) => a.dataset.i - b.dataset.i,
      'price-asc': (a, b) => (price(a) - price(b)) || (a.dataset.i - b.dataset.i),
      'price-desc': (a, b) => (price(b) - price(a)) || (a.dataset.i - b.dataset.i),
      brand: (a, b) => name(a).localeCompare(name(b), undefined, { sensitivity: 'base' }) || (a.dataset.i - b.dataset.i),
    }[st.sort] || ((a, b) => a.dataset.i - b.dataset.i);
    const now = Array.from(grid.children).filter(li => li.classList.contains('fcard'));
    const want = cards.slice().sort(by);
    if (want.some((li, i) => li !== now[i])) want.forEach(li => grid.appendChild(li));
  }

  function link() {
    if (!allLink) return;
    const q = [];
    if (sun) q.push('cat=sun');
    if (st.g !== 'all') {
      if (sun) q.push('gender=' + (st.g === 'kids' ? 'kids' : st.g + ',unisex'));
      else q.push('cat=' + st.g);                                          // the catalog's women/men chunks include unisex
    }
    if (st.sh) q.push('shape=' + st.sh);
    if (st.mat) q.push('material=' + st.mat);
    allLink.setAttribute('href', allBase + (q.length ? '?' + q.join('&') : ''));
  }

  function total() {
    if (!count) return;
    let n;
    if (sun) {
      if (!chunk) return;                                                  // until the collection arrives, the Central's figure stays
      n = chunk.filter(r => fits(r)).length;
      count.textContent = n === 1 ? T('sun.shop.count1') : T('sun.shop.count').replace('{n}', n.toLocaleString(document.documentElement.lang === 'es' ? 'es-US' : 'en-US'));
      return;
    }
    n = cards.filter(li => fits(ofCard(li))).length;
    count.textContent = n === 1 ? T('catalogo.count1') : T('catalogo.count').replace('{n}', n);
  }

  function paint() {
    const hits = cards.filter(li => fits(ofCard(li)));
    let k = 0;
    Array.from(grid.children).forEach(li => {
      if (!li.classList.contains('fcard')) return;
      const on = hits.includes(li) && k < st.limit;
      if (hits.includes(li)) k += 1;
      li.classList.toggle('is-out', !on);
    });
    const a = Math.min(st.limit, hits.length);
    if (more) more.hidden = hits.length <= a;
    if (shown) shown.textContent = T('catalogo.shown').replace('{a}', a).replace('{n}', hits.length);
    if (empty) empty.hidden = hits.length > 0;
    options();
    total();
    link();
  }

  function change(fn) {
    fn();
    st.limit = STEP;
    order();
    paint();
    const top = root.getBoundingClientRect().top;
    if (top < 0) root.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  gBtns.forEach(b => b.addEventListener('click', () => {
    if (b.dataset.vitG !== st.g) change(() => { st.g = b.dataset.vitG; });
  }));
  fSel.forEach(sel => sel.addEventListener('change', () => change(() => { st[sel.dataset.vitF] = sel.value; })));
  if (sortSel) sortSel.addEventListener('change', () => change(() => { st.sort = sortSel.value; }));
  if (moreBtn) moreBtn.addEventListener('click', () => { st.limit += STEP * 2; paint(); });
  root.querySelectorAll('[data-vit-clear]').forEach(b => b.addEventListener('click', () => change(() => {
    st.g = 'all'; st.sh = ''; st.mat = '';
    fSel.forEach(sel => { sel.value = ''; });
  })));

  grid.classList.add('is-live');                                           // from here on this script decides what is shown (no jump: also 24)
  fSel.forEach(sel => { sel.value = ''; });                               // a select the browser restored on «back» starts again with the page
  if (sortSel) sortSel.value = 'rel';
  paint();
  document.addEventListener('hoe:lang', paint);

  const CAT = window.hoeCatalog;
  if (sun && CAT) CAT.chunk('sun').then(list => {
    const seen = new Set();
    chunk = (list || []).filter(r => r && r.id && Number(r.st) > 0 && !seen.has(r.id) && seen.add(r.id));
    if (chunk.length) total(); else chunk = null;
  }).catch(() => { /* no collection: the Central's figure stays */ });
})();
