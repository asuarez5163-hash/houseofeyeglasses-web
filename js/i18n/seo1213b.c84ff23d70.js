// 12/13, second pass (points an outside audit raised, checked first against the site and Search Console). (1) The H1 of the
// three lens-option pages says they are PRESCRIPTION lenses, as their <title> and text already did. (2) gd.n.*: the row
// «Eye care guides» on the home page (same names as js/i18n/guias.js, which the home page does not load because of its weight).
// (3) The Spanish title and description of the home page no longer say we sell contact lenses: contacts.html says «Coming soon».
// A new file: the CDN keeps a published dictionary 30 days. Loaded LAST, so it wins over tipo2.js.
window.HOE_I18N = window.HOE_I18N || { en: {}, es: {} };
Object.assign(window.HOE_I18N.en, {
  "tp.poly.h1": "Polycarbonate prescription lenses at House of Eyeglasses",
  "tp.ar.h1": "Anti-glare prescription glasses at House of Eyeglasses",
  "tp.hi.h1": "High-index prescription lenses at House of Eyeglasses",
  "gd.more.title": "Eye care guides",
  "gd.n.signs": "Signs you need glasses",
  "gd.n.exam": "How often to get an eye exam",
  "gd.n.rx-valid": "How long a prescription is valid",
  "gd.n.near-far": "Nearsighted vs farsighted",
  "gd.n.contacts-vs": "Contact lenses vs glasses",
  "gd.n.lasik": "Glasses after LASIK",
  "gd.n.presby": "Glasses for presbyopia",
  "gd.n.cataract": "Glasses after cataract surgery",
  "face.hub.h1": "Glasses for your face shape"
});
Object.assign(window.HOE_I18N.es, {
  "index.docTitle": "House of Eyeglasses — Óptica online: lentes con receta y de sol",
  "tp.poly.h1": "Lentes de policarbonato con receta",
  "tp.ar.h1": "Espejuelos antirreflejo con receta",
  "tp.hi.h1": "Lentes de alto índice con receta",
  "gd.more.title": "Guías de salud visual",
  "gd.n.signs": "Señales de que necesitas espejuelos",
  "gd.n.exam": "Cada cuánto hacerte un examen de la vista",
  "gd.n.rx-valid": "Cuánto tiempo vale una receta",
  "gd.n.near-far": "Miopía o hipermetropía",
  "gd.n.contacts-vs": "Lentes de contacto o espejuelos",
  "gd.n.lasik": "Espejuelos después del LASIK",
  "gd.n.presby": "Espejuelos para la presbicia",
  "gd.n.cataract": "Espejuelos después de la operación de cataratas",
  "face.hub.h1": "Espejuelos según la forma de tu cara"
});
