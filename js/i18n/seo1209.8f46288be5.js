// 12/09 (daily SEO pass). (1) catalogo.html for «eyeglass frames» (Search Console 11/24–12/07: position 11.1) and «designer
// eyeglass frames online»: js/pages/catalogo.js writes document.title from catalogo.meta and the H1 from catalogo.h1, so the
// English title lives HERE too (same text as the front matter, ≤ 60, the search first); three questions with facts the site
// already states (about.r1p: new, photographed as it is, in stock, 150+ brands; s7.blue.frame.a: Non-prescription = the frame
// with its own clear lenses as it arrives; legal.html §6–§7: 30-day return of frames without prescription lenses, unworn and in
// the original packaging; 5–10 business days, free standard U.S. shipping; s8.rx.make.a: type the prescription or upload a
// photo, an optician checks it). (2) extra-wide-glasses.html: its texts live in js/i18n/seo1209-estilo.js, loaded only by the
// style moulds, so no key of THIS file reaches tpl/ssr.json (the Central uses catalogo.h1 in some product breadcrumbs).
// (3) Links with the search as their text: about.r5p → catalogo («all eyeglass frames»), cat2.r1p and face.hub.r2p →
// extra-wide-glasses.html. No price written by hand. A new file: the CDN keeps a published dictionary for 30 days. Loaded LAST.
window.HOE_I18N = window.HOE_I18N || { en: {}, es: {} };
Object.assign(window.HOE_I18N.en, {
  "catalogo.meta": "Eyeglass Frames: 150+ Designer Brands | House of Eyeglasses",
  "catalogo.h1": "Eyeglass frames",
  "cat2.r1p": "<p>Every frame here is new and in stock, from more than 150 designer brands. Shop eyeglass frames for <a href=\"men.html\">men</a>, <a href=\"women.html\">women</a> and <a href=\"kids.html\">kids</a> and <a href=\"sunglasses.html\">sunglasses</a>, or browse <a href=\"brands.html\">by brand</a> and <a href=\"styles.html\">by style</a>. Each frame lists its size in millimetres, and you can <a href=\"talla.html\">find your size</a> from the glasses you already own. For a bigger fit, see our <a href=\"extra-wide-glasses.html\">extra wide glasses</a>.</p>",

  "s9.faq.kicker": "Questions",
  "s9.faq.title": "Buying eyeglass frames online",
  "s9.new.q": "Are your designer eyeglass frames new?",
  "s9.new.a": "Yes. Every frame on this site is new, photographed as it is and physically in stock, from more than 150 designer brands. Each frame lists its size in millimetres, so you can compare it with a pair that fits you (<a href=\"talla.html\">find your size</a>).",
  "s9.frame.q": "Can I buy eyeglass frames without prescription lenses?",
  "s9.frame.a": "Yes. Choose Non-prescription: the frame comes with its own clear lenses and their coatings, just as it arrives. Frames bought without prescription lenses can be returned unworn, in their original packaging, within 30 days of delivery (<a href=\"legal.html#returns\">returns policy</a>).",
  "s9.rx.q": "How do I get prescription lenses in eyeglass frames online?",
  "s9.rx.a": "Choose a frame, pick single vision, progressive or office lenses and give us your prescription (type it or upload a photo) in four short steps. An optician checks every prescription before the lab starts. Prescription orders need extra time for lab verification and lens fabrication (10–15 business days in the lab), and then arrive within 5–10 business days of shipping; standard U.S. shipping is free (<a href=\"prescription-glasses.html\">how prescription glasses work here</a>).",

  "about.r5p": "<p>Prescription glasses for <a href=\"men.html\">men</a>, <a href=\"women.html\">women</a> and <a href=\"kids.html\">kids</a>, and <a href=\"sunglasses.html\">sunglasses</a> to wear as supplied or with prescription lenses. Browse <a href=\"brands.html\">all designer brands</a> or <a href=\"catalogo.html\">all eyeglass frames</a> in stock.</p><p>The lenses we make: <a href=\"single-vision-glasses.html\">single vision</a>, <a href=\"progressive-glasses.html\">progressive</a> and <a href=\"computer-glasses.html\">office (computer)</a> lenses, in <a href=\"polycarbonate-lenses.html\">polycarbonate</a> or <a href=\"high-index-lenses.html\">high-index 1.67 and 1.74</a>, with <a href=\"anti-glare-glasses.html\">anti-glare</a>, <a href=\"blue-light-glasses.html\">blue-light</a> or <a href=\"photochromic-glasses.html\">light-responsive</a> options. <a href=\"prescription-glasses.html\">How prescription glasses work here</a>.</p>",
  "face.hub.r2p": "<p>Whatever the shape, the frame should be about as wide as the widest part of your face, and your eyes should sit near the center of each lens. <a href=\"talla.html\">Find your frame size</a> with the numbers printed on the glasses you own. For a wide face, see our <a href=\"extra-wide-glasses.html\">extra wide glasses</a>.</p>"
});
Object.assign(window.HOE_I18N.es, {
  "cat2.r1p": "<p>Todos los armazones son nuevos y están en existencia, de más de 150 marcas de diseñador. Mira armazones para <a href=\"men.html\">hombre</a>, <a href=\"women.html\">mujer</a> y <a href=\"kids.html\">niños</a> y <a href=\"sunglasses.html\">lentes de sol</a>, o busca <a href=\"brands.html\">por marca</a> y <a href=\"styles.html\">por estilo</a>. Cada armazón trae su medida en milímetros, y puedes <a href=\"talla.html\">encontrar tu talla</a> con los espejuelos que ya tienes. Para una talla más grande, mira nuestros <a href=\"extra-wide-glasses.html\">armazones extra anchos</a>.</p>",

  "s9.faq.kicker": "Preguntas",
  "s9.faq.title": "Comprar armazones de espejuelos por internet",
  "s9.new.q": "¿Sus armazones de diseñador son nuevos?",
  "s9.new.a": "Sí. Cada armazón de este sitio es nuevo, está fotografiado tal cual es y está físicamente en existencia, de más de 150 marcas de diseñador. Cada armazón trae su medida en milímetros, para que lo compares con unos que te queden bien (<a href=\"talla.html\">encuentra tu talla</a>).",
  "s9.frame.q": "¿Puedo comprar el armazón sin lentes graduados?",
  "s9.frame.a": "Sí. Elige Sin graduación: el armazón viene con sus propios lentes transparentes y sus tratamientos, tal como llega. Los armazones comprados sin lentes graduados se pueden devolver sin usar, en su empaque original, dentro de los 30 días de la entrega (<a href=\"legal.html#returns\">política de devoluciones</a>).",
  "s9.rx.q": "¿Cómo pido lentes graduados para un armazón por internet?",
  "s9.rx.a": "Elige un armazón, escoge lentes monofocales, progresivos o de oficina y danos tu receta (escríbela o sube una foto) en cuatro pasos cortos. Un óptico revisa cada receta antes de que empiece el laboratorio. Los pedidos con receta necesitan tiempo extra para la verificación en el laboratorio y la fabricación de los lentes (10–15 días hábiles en el laboratorio), y luego llegan en 5–10 días hábiles desde el envío; el envío estándar en EE. UU. es gratis (<a href=\"prescription-glasses.html\">cómo funcionan los espejuelos graduados aquí</a>).",

  "about.r5p": "<p>Espejuelos graduados para <a href=\"men.html\">hombre</a>, <a href=\"women.html\">mujer</a> y <a href=\"kids.html\">niños</a>, y <a href=\"sunglasses.html\">lentes de sol</a> para usar como vienen o con lentes graduados. Mira <a href=\"brands.html\">todas las marcas</a> o <a href=\"catalogo.html\">todos los armazones de espejuelos</a> en existencia.</p><p>Los lentes que hacemos: <a href=\"single-vision-glasses.html\">monofocales</a>, <a href=\"progressive-glasses.html\">progresivos</a> y <a href=\"computer-glasses.html\">de oficina (computadora)</a>, en <a href=\"polycarbonate-lenses.html\">policarbonato</a> o <a href=\"high-index-lenses.html\">alto índice 1.67 y 1.74</a>, con <a href=\"anti-glare-glasses.html\">antirreflejo</a>, <a href=\"blue-light-glasses.html\">filtro de luz azul</a> o <a href=\"photochromic-glasses.html\">fotocromáticos</a>. <a href=\"prescription-glasses.html\">Cómo funcionan los espejuelos graduados aquí</a>.</p>",
  "face.hub.r2p": "<p>Sea cual sea la forma, el armazón debe ser más o menos tan ancho como la parte más ancha de tu cara, y tus ojos deben quedar cerca del centro de cada lente. <a href=\"talla.html\">Encuentra tu medida</a> con los números impresos en los espejuelos que ya tienes. Para una cara ancha, mira nuestros <a href=\"extra-wide-glasses.html\">armazones extra anchos</a>.</p>"
});
