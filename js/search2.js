// 12/20 (Armando, fix 3): the header search, second version. «gucci» gave five lines without photo or price and Enter jumped to the
// first frame. Now: the brands that match (→ the catalogue filtered by that brand), up to eight frames with their photo
// (assets/p/<SKU>.webp, the clean square the product page shows) and price, «See all N frames for “…”» and the guides; Enter opens
// the catalogue with every match (catalogo.html?q=…, js/pages/catalogo.js filters by those words), or the first guide when no frame
// matches. js/main.js asks for this file the first time the search opens, by its plain name on purpose: the CDN keeps js five
// minutes, so the search can change without touching the page template (every product page carries main.js). If this file does
// not arrive, main.js keeps its old search. Its own texts live here (EN/ES), its styles too (one <style>, injected once).
// 12/21 (Armando: «sale como dentro de un rectángulo el nombre»): no boxes; brands and guides are underlined words, frames are photo + text.
(() => {
  'use strict';
  const CSS = `
.search-results.s2 { display: block; }
.s2-sec + .s2-sec { margin-top: 18px; }
.s2-h { margin: 0 0 10px; font: 500 var(--fs-caps)/1.2 var(--font-ui); letter-spacing: var(--track-caps); text-transform: uppercase; color: var(--ink-3); }
.s2-brands, .s2-guides { display: flex; flex-wrap: wrap; gap: 14px 28px; }
.search-suggest .s2-brands a, .search-suggest .s2-guides a { padding: 8px 0 6px; border: 0; border-bottom: 1px solid var(--gold); color: var(--ink); font-size: 15px; }
.search-suggest .s2-brands a:hover, .search-suggest .s2-guides a:hover { color: var(--gold); }
.search-suggest ul.s2-frames { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: 14px 28px; }
.search-suggest .s2-frames a { display: grid; grid-template-columns: 64px minmax(0, 1fr); align-items: center; gap: 14px; padding: 0; border: 0; }
.search-suggest .s2-frames a:hover .s2-n { color: var(--gold); }
.s2-frames img { width: 64px; height: 64px; object-fit: contain; background: var(--paper, #efe8de); mix-blend-mode: normal; }
.s2-frames .s2-t { display: grid; gap: 4px; min-width: 0; }
.s2-frames .s2-n { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ink); font-size: 14px; }
.s2-frames .s2-p { color: var(--ink-3); font-size: 13px; font-variant-numeric: tabular-nums; }
.search-suggest .s2-all { display: inline-flex; align-items: center; gap: 10px; margin-top: 12px; padding: 0; border: 0; color: var(--gold); font: 500 var(--fs-caps)/1.2 var(--font-ui); letter-spacing: var(--track-caps); text-transform: uppercase; }
.search-suggest .s2-all:hover { color: var(--ink); }
.s2-all svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.5; }
.s2-brands .s2-c { color: var(--ink-3); margin-left: 6px; font-variant-numeric: tabular-nums; }
@media (max-width: 600px) { .search-suggest ul.s2-frames { grid-template-columns: minmax(0, 1fr); } }`;
  const TXT = {
    en: { frames: 'Frames', brands: 'Brands', results: 'Results', all: 'See all {n} frames for “{q}”', all1: 'See the frame for “{q}”', brandAll: 'All {b} frames' },
    es: { frames: 'Armazones', brands: 'Marcas', results: 'Resultados', all: 'Ver los {n} armazones de “{q}”', all1: 'Ver el armazón de “{q}”', brandAll: 'Todos los armazones {b}' },
  };
  const ARROW = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11.5 5.5 16 10l-4.5 4.5"/></svg>';
  const MAX_FRAMES = 8;

  window.hoeSearch2 = function (o) {
    if (!document.getElementById('s2-css')) {
      const st = document.createElement('style'); st.id = 's2-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    const { input, results, empty, esc, norm } = o;
    const title = document.getElementById('search-title');
    const T = k => (window.hoeT ? window.hoeT(k) : k);
    const lang = () => (String(document.documentElement.lang || 'en').slice(0, 2) === 'es' ? 'es' : 'en');
    const t = k => TXT[lang()][k];
    const fill = (s, m) => String(s).replace(/\{(\w+)\}/g, (x, k) => (k in m ? m[k] : x));
    let brands = [];
    if (window.hoeCatalog) window.hoeCatalog.manifest().then(m => { brands = (m && m.facets && Array.isArray(m.facets.brand) ? m.facets.brand : []); });
    const words = q => norm(q).split(/\s+/).filter(w => w.length > 1);
    const catUrl = q => 'catalogo.html?q=' + encodeURIComponent(q.trim().slice(0, 80));

    function frameHits(ws) {
      const idx = o.frames();
      if (!idx || !ws.length) return [];
      const hits = [];
      for (const it of idx) {
        const hay = norm(`${it.t} ${it.s}`);
        let score = 0, ok = true;
        for (const w of ws) { if (hay.includes(w)) score += 2; else { ok = false; break; } }
        if (!ok) continue;
        if (hay.startsWith(ws[0])) score += 1;
        hits.push({ it, score });
      }
      return hits.sort((a, b) => b.score - a.score);          // stable: same score keeps the index order
    }
    function brandHits(q, hits) {
      const nq = norm(q).trim();
      if (nq.length < 2) return [];
      return brands.filter(b => norm(b).startsWith(nq) || nq.startsWith(norm(b) + ' ') || norm(b) === nq).slice(0, 3).map(b => {
        const nb = norm(b);
        return { b, n: hits.filter(h => norm(h.it.t).startsWith(nb + ' ')).length };
      }).filter(x => x.n > 0);
    }
    function guideHits(ws) {
      const idx = o.guides();
      return idx.map(it => {
        const hay = norm(`${it.en} ${it.es} ${it.k}`);
        let score = 0;
        for (const w of ws) { if (hay.includes(w)) score += 2; else if (w.length > 3 && hay.includes(w.slice(0, -1))) score += 1; else return null; }
        if (norm(it[lang()] || it.en).includes(ws[0])) score += 1;
        return { it, score };
      }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 4).map(r => r.it);
    }
    const price = p => (Number(p) > 0 ? '$' + Math.round(Number(p)).toLocaleString('en-US') : '');
    const isSun = sku => /^HOE-S-/i.test(sku || '');                // sunglasses come with their sun lenses: no «Frame» in front

    function render() {
      const q = input.value.trim();
      const ws = words(q);
      if (!ws.length) {                                           // nothing typed: the popular guides, as before
        results.classList.remove('s2');
        if (title) title.textContent = T('popular');
        const idx = o.guides().slice(0, 6);
        results.innerHTML = idx.map((it, i) => `<li role="option" id="sr-${i}"><a href="${it.url}">${esc(it[lang()] || it.en)}</a></li>`).join('');
        empty.hidden = true; input.setAttribute('aria-expanded', String(idx.length > 0));
        return;
      }
      const hits = frameHits(ws);
      const top = hits.slice(0, MAX_FRAMES);
      o.askPages(top.map(h => h.it.s));
      const bs = brandHits(q, hits);
      const gs = guideHits(ws).slice(0, hits.length ? 3 : 4);
      results.classList.add('s2');
      if (title) title.textContent = t('results');
      let html = '';
      if (bs.length) {
        html += `<li class="s2-sec" role="presentation"><p class="s2-h">${esc(t('brands'))}</p><ul class="s2-brands">${bs.map(x =>
          `<li role="option"><a href="catalogo.html?brand=${encodeURIComponent(x.b)}">${esc(fill(t('brandAll'), { b: x.b }))}<span class="s2-c">${x.n}</span></a></li>`).join('')}</ul></li>`;
      }
      if (top.length) {
        html += `<li class="s2-sec" role="presentation"><p class="s2-h">${esc(t('frames'))}</p><ul class="s2-frames">${top.map(h => {
          const it = h.it, pr = price(it.p) && (isSun(it.s) ? price(it.p) : T('card.frame') + '\u00a0' + price(it.p));
          return `<li role="option" class="is-frame"><a href="${o.frameUrl(it.s)}" data-sku="${esc(it.s)}"><img src="assets/p/${encodeURIComponent(it.s)}.webp" alt="" width="64" height="64" loading="lazy" decoding="async" onerror="this.style.visibility='hidden'"><span class="s2-t"><span class="s2-n">${esc(it.t)}</span>${pr ? `<span class="s2-p">${pr}</span>` : ''}</span></a></li>`;
        }).join('')}</ul><a class="s2-all" href="${catUrl(q)}">${esc(fill(t(hits.length === 1 ? 'all1' : 'all'), { n: hits.length, q }))}${ARROW}</a></li>`;
      }
      if (gs.length) {
        html += `<li class="s2-sec" role="presentation"><p class="s2-h">${esc(T('search.tools'))}</p><ul class="s2-guides">${gs.map(it =>
          `<li role="option"><a href="${it.url}">${esc(it[lang()] || it.en)}</a></li>`).join('')}</ul></li>`;
      }
      results.innerHTML = html;
      const any = !!(bs.length || top.length || gs.length);
      empty.hidden = any;
      if (!any) empty.textContent = T('search.none').replace('{q}', q);
      input.setAttribute('aria-expanded', String(any));
    }
    // Enter: the catalogue with every frame that matches; with no frame, the first guide; with nothing, stay
    function submitUrl() {
      const q = input.value.trim();
      const ws = words(q);
      if (!ws.length) return null;
      if (frameHits(ws).length) return catUrl(q);
      const g = guideHits(ws)[0];
      return g ? g.url : null;
    }
    return { render, submitUrl };
  };
})();
