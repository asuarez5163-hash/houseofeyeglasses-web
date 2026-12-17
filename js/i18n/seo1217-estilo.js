// 12/17 (daily SEO pass): rimless-glasses.html (a rim style the Central writes with tpl/estilo.html) for «rimless eyeglasses»
// (#17.5, Search Console). The page's own name and H1 is estilo.n.rim.rimless, its <title> estilo.t.rim.rimless (≤ 60, the
// search first; the old one was 66). The moulds (src/pages/estilo.html, estilos.html) load this file LAST, so tpl/ssr.json
// carries these texts to the Central and its next export writes them. Spanish unchanged (estilo.js). Only these two keys: the
// women's page (est2.*.womens-rimless) already starts with its own search. A new file (CDN: 30 days).
window.HOE_I18N = window.HOE_I18N || { en: {}, es: {} };
Object.assign(window.HOE_I18N.en, {
  "estilo.n.rim.rimless": "Rimless eyeglasses",
  "estilo.t.rim.rimless": "Rimless Eyeglasses & Rimless Glasses | House of Eyeglasses"
});
