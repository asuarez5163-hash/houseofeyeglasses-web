// 12/09 (daily SEO pass): extra-wide-glasses.html, a combination page the Central writes with tpl/estilo.html, for «extra wide
// glasses», «extra wide eyeglasses», «extra wide frame glasses» (Search Console 11/24–12/07: positions 58–65). est2.n.<word> is
// the page's name and H1 (and the name in its description and in the link lists), est2.t.<word> its <title> (≤ 60, the search
// first). The style moulds (src/pages/estilo.html, estilos.html) load this file after js/i18n/estilo2.js, so tpl/ssr.json
// carries these texts to the Central and its next export (18:00) writes them; the browser shows the same in EN. Spanish
// unchanged. Only this page's two keys: nothing else of the Central's dictionary changes. A new file (CDN: 30 days per URL).
window.HOE_I18N = window.HOE_I18N || { en: {}, es: {} };
Object.assign(window.HOE_I18N.en, {
  "est2.n.extra-wide": "Extra wide glasses frames",
  "est2.t.extra-wide": "Extra Wide Glasses & Eyeglass Frames | House of Eyeglasses"
});
