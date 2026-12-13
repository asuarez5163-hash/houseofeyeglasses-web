// 12/13 (daily SEO pass), two pages the Central writes with tpl/estilo.html (Search Console, 14 days):
// · womens-white-glasses.html for «white glasses» (#39), «white glasses frames» (#30), «white eyeglass frames» (#27): a
//   combination page, est2.n.<word> = its name and H1, est2.t.<word> = its <title> (≤ 60, the search first).
// · mens-cat-eye-glasses.html for «mens cat eye glasses» (#19.9): a gender × shape page. Its texts come from the shared
//   pattern estilo.n/t.gshape, but the Central takes the page's OWN name and title when the dictionary has them:
//   estilo.n.gshape.<gender>.<shape> / estilo.t.gshape.<gender>.<shape> (paginas._textos_estilo). Only this page changes.
// The style moulds (src/pages/estilo.html, estilos.html) load this file LAST, so tpl/ssr.json carries these texts to the
// Central and its next export writes them. estilo.* keys must exist in both languages (build.py); the Spanish texts are the
// ones the page already had. A new file (CDN: 30 days).
window.HOE_I18N = window.HOE_I18N || { en: {}, es: {} };
Object.assign(window.HOE_I18N.en, {
  "est2.n.womens-white": "White glasses frames for women",
  "est2.t.womens-white": "White Glasses Frames for Women | House of Eyeglasses",
  "estilo.n.gshape.men.cateye": "Men’s cat eye glasses",
  "estilo.t.gshape.men.cateye": "Men’s Cat Eye Glasses & Frames | House of Eyeglasses"
});
Object.assign(window.HOE_I18N.es, {
  "estilo.n.gshape.men.cateye": "Espejuelos ojo de gato para hombre",
  "estilo.t.gshape.men.cateye": "Espejuelos ojo de gato para hombre | House of Eyeglasses"
});
