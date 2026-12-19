// 12/19 (paso 5, punto 67 de la lista de Google): the site name goes at the end of every indexed title, « | House of Eyeglasses»,
// in 65 characters or fewer (the same rule as the Central's listings, paginas.titulo_justo). Loads last on its pages, after
// metas1216.js; a new file because the CDN keeps a published dictionary for 30 days. English titles only: the Spanish ones
// already carry the name (metas1216.js).
window.HOE_I18N = window.HOE_I18N || { en: {}, es: {} };
Object.assign(window.HOE_I18N.en, {
  "tp.pd.meta": "Measure Your PD Online | House of Eyeglasses",
  "tp.rx-valid.meta": "How Long Is an Eyeglass Prescription Valid? | House of Eyeglasses",
});
