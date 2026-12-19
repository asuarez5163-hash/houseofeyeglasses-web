// 12/16: the price in figures on sunglasses.html (the same idea and the same rules as js/i18n/servicios.js, which loads before; a new
// file because the CDN keeps a published dictionary for 30 days). Every {hole} is a number of the catalog: none is written by hand.
window.HOE_I18N = window.HOE_I18N || { en: {}, es: {} };
Object.assign(window.HOE_I18N.en, {
  "srv.sun.n": "Prescription sunglasses online",
  "srv.of.tint": "Sun tint",
  "srv.sun.q": "How much do prescription sunglasses cost?",
  "srv.sun.a": "A complete pair starts at {frame_min+single+tint}: our lowest-priced frame, {frame_min}, with single vision lenses, {single}, and a sun tint, {tint}. Light-responsive lenses, which darken outdoors, are {light_responsive} instead of the tint. Standard U.S. shipping is free."
});
Object.assign(window.HOE_I18N.es, {
  "srv.sun.n": "Lentes de sol con receta online",
  "srv.of.tint": "Tinte solar",
  "srv.sun.q": "¿Cuánto cuestan los lentes de sol con receta?",
  "srv.sun.a": "Un par completo empieza en {frame_min+single+tint}: nuestro armazón de menor precio, {frame_min}, con lentes monofocales, {single}, y tinte solar, {tint}. Los lentes fotocromáticos, que se oscurecen al aire libre, cuestan {light_responsive} en lugar del tinte. El envío estándar en EE. UU. es gratis."
});
