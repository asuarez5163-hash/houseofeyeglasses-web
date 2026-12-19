// Ficha (producto.html) — «Customer reviews» (12/19 PASO 22, puntos 140, 143, 223, 224).
// Pinta, a la vista, las opiniones que el bloque JSON-LD de la ficha (#pdp-jsonld) ya declara: aggregateRating + review. Ese
// bloque lo escribe SOLO el Central (lib/optica/opiniones → paginas.py), con opiniones de compradores reales de pedidos pagados,
// todas (buenas y malas: no se filtra por estrellas). Sin opiniones en el bloque no se pinta nada y no hay estrellas: hoy, ninguna.
// Google pide que lo marcado esté a la vista: esto es lo que lo hace visible, con las mismas cifras. Archivo nuevo, no producto.js.
(() => {
  'use strict';
  const ld = document.getElementById('pdp-jsonld');
  const top = document.getElementById('pdp-top');
  if (!ld || !top) return;
  const T = k => (window.hoeT ? window.hoeT(k) : k);
  const L = () => (window.hoeLang ? window.hoeLang() : 'en');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fill = (s, map) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  const SHOW = 5;
  let open = false;

  function read() {
    try {
      const was = JSON.parse(ld.textContent || '{}');
      const p = was.hasVariant ? was.hasVariant[0] : was;
      const a = p && p.aggregateRating, list = p && Array.isArray(p.review) ? p.review : [];
      const n = a ? Number(a.reviewCount || a.ratingCount) : 0, v = a ? Number(a.ratingValue) : 0;
      if (!n || !v || !list.length) return null;
      return { n, v: Math.round(v * 10) / 10, list };
    } catch (e) { return null; }
  }
  const stars = r => `<span class="rv-stars" style="--r:${Math.max(0, Math.min(5, Number(r) || 0))}" role="img" aria-label="${esc(fill(T('rev.outOf'), { r: String(r) }))}"></span>`;
  function date(s) {
    const d = new Date(String(s || '') + 'T12:00:00Z');
    return isNaN(d) ? '' : d.toLocaleDateString(L() === 'es' ? 'es-US' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  function one(r) {
    const val = r && r.reviewRating ? r.reviewRating.ratingValue : '';
    const who = r && r.author && r.author.name ? r.author.name : T('rev.anon');
    return `<li class="rv-item">${stars(val)}${r.name ? `<h3 class="rv-title">${esc(r.name)}</h3>` : ''}${r.reviewBody ? `<p class="rv-body">${esc(r.reviewBody)}</p>` : ''}`
      + `<p class="rv-by">${esc(who)} · ${esc(T('rev.verified'))}${r.datePublished ? ` · <time datetime="${esc(r.datePublished)}">${esc(date(r.datePublished))}</time>` : ''}</p></li>`;
  }
  function paint() {
    const d = read();
    let sec = document.getElementById('pdp-reviews');
    if (!d) { if (sec) sec.remove(); return; }
    if (!sec) {
      sec = document.createElement('section');
      sec.className = 'wrap pdp-reviews';
      sec.id = 'pdp-reviews';
      sec.setAttribute('aria-labelledby', 'pdp-reviews-h');
      top.after(sec);
    }
    const rest = d.list.length - SHOW;
    sec.innerHTML = `<h2 class="pdp-reviews-h" id="pdp-reviews-h">${esc(T('rev.title'))}</h2>`
      + `<p class="rv-sum">${stars(d.v)}<b class="rv-avg">${esc(d.v.toFixed(1))}</b><span class="rv-n">${esc(fill(T(d.n === 1 ? 'rev.count1' : 'rev.count'), { n: d.n }))}</span></p>`
      + `<p class="rv-note">${esc(T('rev.note'))}</p>`
      + `<ol class="rv-list">${d.list.slice(0, open ? d.list.length : SHOW).map(one).join('')}</ol>`
      + (rest > 0 && !open ? `<button type="button" class="link-u rv-more" id="rv-more">${esc(fill(T('rev.more'), { n: d.list.length }))}</button>` : '');
    const more = document.getElementById('rv-more');
    if (more) more.addEventListener('click', () => { open = true; paint(); });
  }
  paint();
  document.addEventListener('hoe:lang', paint);
})();
