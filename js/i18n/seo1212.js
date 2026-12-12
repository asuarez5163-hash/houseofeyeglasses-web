// 12/12 (daily SEO pass). (1) brands.html (the Central writes it with tpl/brands.html) for «designer eyeglasses frames online»
// and the question people ask an AI, «Where can I buy designer eyeglasses online with prescription lenses?»: js/pages/marca.js
// writes document.title from marcas.meta and the Central takes marcas.meta / marcas.desc / marcas.h1 from tpl/ssr.json, so
// they live HERE (same text as the front matter of src/pages/marcas.html, title ≤ 60). «eyeglass frames» stays with
// catalogo.html. (2) about.html for our own name: tipo.js writes document.title from about.meta; the name goes first and each
// row answers directly. Every answer repeats facts the site already states: about.lead / about.r1p / about.r3p / about.r4p,
// s9.new.a, s9.frame.a, s9.rx.a, legal.html §6–§7. Where we ship = s8.ship.where.* of seo1208.js (one source). No price
// written by hand. (3) s12.links.*: internal links with the search text (portada, prescription-glasses, lentes). A new file:
// the CDN keeps a published dictionary 30 days. Loaded LAST, so it wins over the older dictionaries.
window.HOE_I18N = window.HOE_I18N || { en: {}, es: {} };
Object.assign(window.HOE_I18N.en, {
  "marcas.meta": "Designer Eyeglasses Frames Online | House of Eyeglasses",
  "marcas.desc": "Shop designer eyeglasses frames online by brand: more than 150 brands, new and in stock. Choose a frame and add prescription lenses. Free U.S. shipping.",
  "marcas.h1": "Designer eyeglasses frames online, by brand",
  "marcas.lead": "Shop designer eyeglasses frames from more than 150 brands, all new and in stock. Pick a brand, choose your frame and add your prescription lenses.",

  "s12.b.faq.kicker": "Questions",
  "s12.b.faq.title": "Buying designer eyeglasses online",
  "s12.b.where.q": "Where can I buy designer eyeglasses online with prescription lenses?",
  "s12.b.where.a": "At House of Eyeglasses, an online eyeglasses store based in Florida. Choose a frame from more than 150 designer brands, pick <a href=\"single-vision-glasses.html\">single vision</a>, <a href=\"progressive-glasses.html\">progressive</a> or <a href=\"computer-glasses.html\">office</a> lenses, and type your prescription or upload a photo of it. An optician checks every prescription before the lab starts, and standard U.S. shipping is free (<a href=\"prescription-glasses.html\">how prescription glasses work here</a>).",
  "s12.b.new.q": "Are your designer eyeglasses frames new and in stock?",
  "s12.b.new.a": "Yes. Every frame on this site is new, photographed as it is and physically in stock. The number next to each brand is how many of its frames we have. You can also see <a href=\"catalogo.html\">all eyeglass frames</a> together, or shop <a href=\"styles.html\">by style</a>.",
  "s12.b.frame.q": "Can I buy a designer frame without prescription lenses?",
  "s12.b.frame.a": "Yes. Choose Non-prescription: the frame comes with its own clear lenses, just as it arrives. Frames bought without prescription lenses can be returned unworn, in their original packaging, within 30 days of delivery (<a href=\"legal.html#returns\">returns policy</a>).",

  "about.meta": "House of Eyeglasses — About Our Online Eyeglasses Store",
  "about.h1": "House of Eyeglasses, your online eyeglasses store",
  "about.lead": "House of Eyeglasses is an online eyeglasses store based in Florida. We sell designer frames that are new and in stock, have the prescription lenses made for them, and ship anywhere in the United States with free standard shipping.",
  "about.r1h": "What is House of Eyeglasses?",
  "about.r1p": "<p>House of Eyeglasses is a store that sells glasses only online. Every frame on this site is new, photographed as it is, and physically in stock: thousands of frames from more than 150 brands. You choose the frame, we have the lenses made to your prescription, and the finished glasses ship to your door anywhere in the United States.</p><p><a href=\"catalogo.html\">See all frames</a> · <a href=\"brands.html\">Designer eyeglasses frames by brand</a> · <a href=\"prescription-glasses.html\">How prescription glasses work here</a></p>",
  "about.r5h": "What does House of Eyeglasses sell?",

  "s12.a.faq.kicker": "Questions",
  "s12.a.faq.title": "Ordering from House of Eyeglasses",
  "s12.a.order.q": "How do I order prescription glasses from House of Eyeglasses?",
  "s12.a.order.a": "Choose a frame, pick single vision, progressive or office lenses, and give us your prescription (type it or upload a photo) in four short steps. An optician checks every prescription before the lab starts. If you don’t know your pupillary distance, you can <a href=\"pd.html\">measure your PD</a> with your camera.",
  "s12.a.ret.q": "What is the House of Eyeglasses return policy?",
  "s12.a.ret.a": "Frames bought without prescription lenses can be returned unworn, in their original packaging, within 30 days of delivery. Prescription lenses are custom-made, so they cannot be returned once the lab starts; if we made an error filling your prescription, we remake the lenses at no cost. See the <a href=\"legal.html#returns\">returns policy</a>.",
  "s12.a.contact.q": "How do I contact House of Eyeglasses?",
  "s12.a.contact.a": "Call or write on WhatsApp to <a href=\"tel:+17863166252\">(786) 316-6252</a>, or email <a href=\"mailto:amm@houseofeyeglasses.com\">amm@houseofeyeglasses.com</a>. Real people answer, in English and in Spanish. We are online only: there is no walk-in store.",

  "s12.links.brands": "Designer eyeglasses frames online",
  "s12.links.about": "About House of Eyeglasses",
  "s12.links.wblack": "Black frame glasses for women"
});
Object.assign(window.HOE_I18N.es, {
  "s12.b.faq.kicker": "Preguntas",
  "s12.b.faq.title": "Comprar espejuelos de diseñador por internet",
  "s12.b.where.q": "¿Dónde puedo comprar por internet espejuelos de diseñador con lentes graduados?",
  "s12.b.where.a": "En House of Eyeglasses, una tienda de espejuelos por internet con base en Florida. Elige un armazón de más de 150 marcas de diseñador, escoge lentes <a href=\"single-vision-glasses.html\">monofocales</a>, <a href=\"progressive-glasses.html\">progresivos</a> o <a href=\"computer-glasses.html\">de oficina</a>, y escribe tu receta o sube una foto. Un óptico revisa cada receta antes de que empiece el laboratorio, y el envío estándar en EE. UU. es gratis (<a href=\"prescription-glasses.html\">cómo funcionan los espejuelos graduados aquí</a>).",
  "s12.b.new.q": "¿Sus armazones de diseñador son nuevos y están en existencia?",
  "s12.b.new.a": "Sí. Cada armazón de este sitio es nuevo, está fotografiado tal cual es y está físicamente en existencia. El número junto a cada marca es cuántos de sus armazones tenemos. También puedes ver <a href=\"catalogo.html\">todos los armazones</a> juntos o buscar <a href=\"styles.html\">por estilo</a>.",
  "s12.b.frame.q": "¿Puedo comprar un armazón de diseñador sin lentes graduados?",
  "s12.b.frame.a": "Sí. Elige Sin graduación: el armazón viene con sus propios lentes transparentes, tal como llega. Los armazones comprados sin lentes graduados se pueden devolver sin usar, en su empaque original, dentro de los 30 días de la entrega (<a href=\"legal.html#returns\">política de devoluciones</a>).",

  "about.lead": "House of Eyeglasses es una tienda de espejuelos por internet con base en Florida. Vendemos armazones de marca nuevos y en existencia, mandamos a hacer los lentes con receta para ellos y enviamos a cualquier lugar de Estados Unidos con envío estándar gratis.",
  "about.r1h": "¿Qué es House of Eyeglasses?",
  "about.r5h": "¿Qué vende House of Eyeglasses?",

  "s12.a.faq.kicker": "Preguntas",
  "s12.a.faq.title": "Comprar en House of Eyeglasses",
  "s12.a.order.q": "¿Cómo pido espejuelos con receta en House of Eyeglasses?",
  "s12.a.order.a": "Elige un armazón, escoge lentes monofocales, progresivos o de oficina y danos tu receta (escríbela o sube una foto) en cuatro pasos cortos. Un óptico revisa cada receta antes de que empiece el laboratorio. Si no sabes tu distancia pupilar, puedes <a href=\"pd.html\">medir tu DP</a> con la cámara.",
  "s12.a.ret.q": "¿Cuál es la política de devoluciones de House of Eyeglasses?",
  "s12.a.ret.a": "Los armazones comprados sin lentes graduados se pueden devolver sin usar, en su empaque original, dentro de los 30 días de la entrega. Los lentes con receta se hacen a tu medida, así que no se pueden devolver una vez que empieza el laboratorio; si nos equivocamos al preparar tu receta, rehacemos los lentes sin costo. Mira la <a href=\"legal.html#returns\">política de devoluciones</a>.",
  "s12.a.contact.q": "¿Cómo contacto a House of Eyeglasses?",
  "s12.a.contact.a": "Llama o escribe por WhatsApp al <a href=\"tel:+17863166252\">(786) 316-6252</a>, o manda un correo a <a href=\"mailto:amm@houseofeyeglasses.com\">amm@houseofeyeglasses.com</a>. Contestan personas reales, en inglés y en español. Vendemos solo por internet: no hay tienda para visitar.",

  "s12.links.brands": "Armazones de diseñador por marca",
  "s12.links.about": "Sobre House of Eyeglasses",
  "s12.links.wblack": "Espejuelos negros para mujer"
});
