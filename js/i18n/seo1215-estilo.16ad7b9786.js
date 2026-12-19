// 12/15 (daily SEO pass), two pages the Central writes with tpl/estilo.html (Search Console, 14 days):
// · clear-glasses.html (a color style, transparent → «clear») for «clear frame glasses» (#43), «clear lens glasses» (#38),
//   «clear glasses» (#54), «clear eyeglasses» (#67): the page's own name and H1 is estilo.n.color.transparent, its <title>
//   estilo.t.color.transparent (≤ 60, the search first).
// · black-aviator-glasses.html (a combination page) for «black aviator eyeglasses» (#40): est2.n.black-aviator = name and
//   H1, est2.t.black-aviator = <title>.
// The style moulds (src/pages/estilo.html, estilos.html) load this file LAST, so tpl/ssr.json carries these texts to the
// Central and its next export writes them. Spanish unchanged (estilo.js / estilo2.js). Only these four keys. A new file
// (CDN: 30 days).
window.HOE_I18N = window.HOE_I18N || { en: {}, es: {} };
Object.assign(window.HOE_I18N.en, {
  "estilo.n.color.transparent": "Clear frame glasses",
  "estilo.t.color.transparent": "Clear Frame Glasses & Clear Eyeglasses | House of Eyeglasses",
  "est2.n.black-aviator": "Black aviator eyeglasses",
  "est2.t.black-aviator": "Black Aviator Eyeglasses & Frames | House of Eyeglasses"
});
