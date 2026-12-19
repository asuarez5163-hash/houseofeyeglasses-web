// 12/08 (daily SEO pass): the home page, prescription-glasses.html and reading-glasses.html named the way people search for
// them with our name («house of eyeglasses», «house of eyeglasses prescription glasses», «house of eyeglasses reading glasses»,
// all three outside the top 10 today). The page scripts write document.title from index.docTitle (main.js) and tp.<id>.meta
// (tipo.js), so the English title lives HERE too (same text as each page's front matter, ≤ 60). The home title still starts
// with the name (rule 11/12). New questions repeat facts the site already states: about.lead / about.r1p (who we are),
// tp.rx.lead and lectura.js (the lenses we make; reading = single vision set for near; no ready-made readers), legal.html
// §6–§7 (U.S. only, free standard shipping, 5–10 business days, custom lenses not returnable, free remake for our error).
// Shipping and return answers reuse s7.ship.a / s7.prog.ret.a of seo1207.js (one source). No price written by hand.
// A new file: the CDN keeps a published dictionary for 30 days. Loaded LAST, so it wins over the older dictionaries.
window.HOE_I18N = window.HOE_I18N || { en: {}, es: {} };
Object.assign(window.HOE_I18N.en, {
  "index.docTitle": "House of Eyeglasses — Prescription Glasses & Designer Frames",
  "tp.rx.meta": "Prescription Glasses Online | House of Eyeglasses",
  "tp.rx.h1": "Prescription glasses online at House of Eyeglasses",
  "tp.reading.meta": "Prescription Reading Glasses Online | House of Eyeglasses",
  "tp.reading.h1": "Prescription reading glasses at House of Eyeglasses",

  "s8.brand.q": "What is House of Eyeglasses?",
  "s8.brand.a": "House of Eyeglasses is an online eyeglasses store based in Florida. We sell new, in-stock designer frames from more than 150 brands and have the prescription lenses made for them. Standard shipping anywhere in the United States is free. More <a href=\"about.html\">about us</a>.",
  "s8.rx.make.q": "Does House of Eyeglasses make prescription glasses?",
  "s8.rx.make.a": "Yes. Choose any frame we carry, give us your prescription (type it or upload a photo) and we make single vision, progressive or office lenses for it. An optician checks every prescription before the lab starts. Compare them in <a href=\"lentes.html\">types of lenses</a>.",
  "s8.ship.where.q": "Where does House of Eyeglasses ship?",
  "s8.ship.where.a": "Within the United States, and standard shipping is free. Frames ship in 1–3 business days (each frame’s page shows its own; orders placed by 1:00 PM Eastern count from that day) and arrive within 5–10 business days of shipping; with prescription lenses, the lab first needs 10–15 business days. See the <a href=\"legal.html#shipping\">shipping policy</a>.",

  "s8.reading.q": "Does House of Eyeglasses sell reading glasses?",
  "s8.reading.a": "Yes, made to your prescription: single vision lenses set for near, each eye with its own power, in any designer frame we carry. We don’t sell ready-made readers. If you also need help for far or computer distance, see <a href=\"progressive-glasses.html\">progressive glasses</a>.",
  "s8.ship.q.reading": "How long do prescription reading glasses take to arrive?",
  "s8.reading.ret.q": "Can I return prescription reading glasses?",

  "s8.links.rx": "House of Eyeglasses prescription glasses",
  "s8.links.reading": "House of Eyeglasses reading glasses"
});
Object.assign(window.HOE_I18N.es, {
  "s8.brand.q": "¿Qué es House of Eyeglasses?",
  "s8.brand.a": "House of Eyeglasses es una tienda de espejuelos por internet con base en Florida. Vendemos armazones de marca nuevos y en existencia de más de 150 marcas, y mandamos a hacer los lentes con receta para ellos. El envío estándar a cualquier lugar de Estados Unidos es gratis. Más <a href=\"about.html\">sobre nosotros</a>.",
  "s8.rx.make.q": "¿House of Eyeglasses hace espejuelos con receta?",
  "s8.rx.make.a": "Sí. Elige cualquiera de nuestros armazones, danos tu receta (escríbela o sube una foto) y hacemos para él lentes monofocales, progresivos o de oficina. Un óptico revisa cada receta antes de que empiece el laboratorio. Compáralos en <a href=\"lentes.html\">tipos de lentes</a>.",
  "s8.ship.where.q": "¿A dónde envía House of Eyeglasses?",
  "s8.ship.where.a": "Dentro de Estados Unidos, y el envío estándar es gratis. Los armazones salen en 1–3 días hábiles (la página de cada armazón dice el suyo; los pedidos hechos antes de la 1:00 PM hora del Este cuentan desde ese día) y llegan en 5–10 días hábiles desde el envío; con lentes graduados, antes el laboratorio necesita 10–15 días hábiles. Mira la <a href=\"legal.html#shipping\">política de envíos</a>.",

  "s8.reading.q": "¿House of Eyeglasses vende espejuelos de lectura?",
  "s8.reading.a": "Sí, hechos con tu receta: lentes monofocales ajustados para cerca, cada ojo con su graduación, en cualquiera de nuestros armazones de marca. No vendemos lectores ya hechos. Si también necesitas ver de lejos o en la computadora, mira los <a href=\"progressive-glasses.html\">espejuelos progresivos</a>.",
  "s8.ship.q.reading": "¿Cuánto tardan en llegar los espejuelos de lectura con receta?",
  "s8.reading.ret.q": "¿Puedo devolver espejuelos de lectura con receta?",

  "s8.links.rx": "Espejuelos con receta de House of Eyeglasses",
  "s8.links.reading": "Espejuelos de lectura de House of Eyeglasses"
});
