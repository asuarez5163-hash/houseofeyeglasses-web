// 12/11 (daily SEO pass): women.html and kids.html (pages the Central writes with tpl/catwomen.html / tpl/catkids.html) named
// the way people search (Search Console 11/26–12/09: «glasses frames for women» #20, «eyeglass frames for women» #26.5,
// «glasses for women» #13, «women's eyeglasses» #30; «kids glasses frames» #6). categoria.js writes document.title from
// catpage.meta.<cat>, so the English title lives HERE too (same text as the front matter, ≤ 60). The H1 uses NEW keys
// (s11.*.h1): catpage.<cat>.title stays as it is for anything else that reads it. New questions repeat facts the site already
// states: s9.new.a / s9.frame.a (new and in stock; Non-prescription + 30-day return of frames, legal.html §7), rx.modeOpen and
// s9.rx.a (type the prescription or upload a photo; an optician checks it), ayuda «flexible materials like TR-90», est2
// kids-flexible (TR-90 page). Not repeated: the 12/07 «Good to know» questions. No price written by hand. s11.links.* are the
// internal links with the search text (portada, prescription-glasses, lentes). A new file: the CDN keeps a published dictionary
// 30 days. Loaded LAST, so it wins over the older dictionaries.
window.HOE_I18N = window.HOE_I18N || { en: {}, es: {} };
Object.assign(window.HOE_I18N.en, {
  "catpage.meta.women": "Glasses Frames for Women & Eyeglasses | House of Eyeglasses",
  "catpage.meta.kids": "Kids Glasses Frames & Eyeglasses | House of Eyeglasses",
  "s11.women.h1": "Glasses frames for women",
  "s11.kids.h1": "Kids glasses frames",

  "s11.w.designer.q": "Do you sell designer glasses frames for women?",
  "s11.w.designer.a": "Yes. Every women’s frame here is new, photographed as it is and physically in stock, from designer brands. Browse them <a href=\"brands.html\">by brand</a>, or by style: <a href=\"womens-cat-eye-glasses.html\">cat-eye</a>, <a href=\"womens-round-glasses.html\">round</a>, <a href=\"womens-tortoise-glasses.html\">tortoise</a> or <a href=\"womens-titanium-glasses.html\">titanium glasses for women</a>.",
  "s11.w.frame.q": "Can I buy women’s eyeglass frames without prescription lenses?",
  "s11.w.frame.a": "Yes. Choose Non-prescription when you pick your lenses: clear lenses with no correction, for style or with a <a href=\"blue-light-glasses.html\">blue-light filter</a>. Frames bought without prescription lenses can be returned unworn within 30 days (<a href=\"legal.html#returns\">returns policy</a>).",
  "s11.w.order.q": "How do I order women’s eyeglasses with my prescription?",
  "s11.w.order.a": "Pick a frame, choose <a href=\"single-vision-glasses.html\">single vision</a>, <a href=\"progressive-glasses.html\">progressive</a> or office lenses, then type the numbers or upload a photo of your prescription and our optician reads it for you. It takes four short steps, and an optician checks every prescription before the lab starts (<a href=\"prescription-glasses.html\">how prescription glasses work here</a>).",

  "s11.k.flex.q": "Do you have flexible glasses frames for kids?",
  "s11.k.flex.a": "Yes. Flexible materials like TR-90 hold up well to everyday play: see our <a href=\"kids-flexible-glasses.html\">flexible glasses for kids</a>, all in TR-90, new and in stock. Each frame lists its measurements in millimeters.",
  "s11.k.order.q": "Can I order kids’ glasses with my child’s prescription online?",
  "s11.k.order.a": "Yes. Pick a frame, then type the numbers or upload a photo of your child’s prescription and our optician reads it for you. An optician checks every prescription before the lab starts, and kids’ lenses are made in impact-resistant <a href=\"polycarbonate-lenses.html\">polycarbonate</a>.",

  "s11.links.women": "Glasses frames for women",
  "s11.links.kids": "Kids glasses frames",
  "s11.links.mtit": "Titanium glasses for men"
});
Object.assign(window.HOE_I18N.es, {
  "s11.women.h1": "Armazones para mujer",
  "s11.kids.h1": "Armazones para niños",

  "s11.w.designer.q": "¿Venden armazones de diseñador para mujer?",
  "s11.w.designer.a": "Sí. Cada armazón de mujer de aquí es nuevo, fotografiado tal como es y en existencia, de marcas de diseñador. Búscalos <a href=\"brands.html\">por marca</a> o por estilo: <a href=\"womens-cat-eye-glasses.html\">cat-eye</a>, <a href=\"womens-round-glasses.html\">redondos</a>, <a href=\"womens-tortoise-glasses.html\">carey</a> o <a href=\"womens-titanium-glasses.html\">de titanio para mujer</a>.",
  "s11.w.frame.q": "¿Puedo comprar armazones de mujer sin lentes con receta?",
  "s11.w.frame.a": "Sí. Elige Sin graduación al escoger tus lentes: lentes transparentes sin corrección, por estilo o con <a href=\"blue-light-glasses.html\">filtro de luz azul</a>. Los armazones comprados sin lentes con receta se pueden devolver sin usar dentro de 30 días (<a href=\"legal.html#returns\">política de devoluciones</a>).",
  "s11.w.order.q": "¿Cómo pido espejuelos de mujer con mi receta?",
  "s11.w.order.a": "Elige un armazón, escoge lentes <a href=\"single-vision-glasses.html\">monofocales</a>, <a href=\"progressive-glasses.html\">progresivos</a> o de oficina, y escribe los números o sube una foto de tu receta y nuestro óptico la lee por ti. Son cuatro pasos cortos, y un óptico revisa cada receta antes de que empiece el laboratorio (<a href=\"prescription-glasses.html\">cómo funcionan aquí los espejuelos con receta</a>).",

  "s11.k.flex.q": "¿Tienen armazones flexibles para niños?",
  "s11.k.flex.a": "Sí. Los materiales flexibles como el TR-90 aguantan bien el juego de todos los días: mira nuestros <a href=\"kids-flexible-glasses.html\">espejuelos flexibles para niños</a>, todos de TR-90, nuevos y en existencia. Cada armazón trae sus medidas en milímetros.",
  "s11.k.order.q": "¿Puedo pedir por internet espejuelos para niños con la receta de mi hijo?",
  "s11.k.order.a": "Sí. Elige un armazón y escribe los números o sube una foto de la receta de tu hijo, y nuestro óptico la lee por ti. Un óptico revisa cada receta antes de que empiece el laboratorio, y los lentes de niños se hacen en <a href=\"polycarbonate-lenses.html\">policarbonato</a> resistente a impactos.",

  "s11.links.women": "Armazones para mujer",
  "s11.links.kids": "Armazones para niños",
  "s11.links.mtit": "Espejuelos de titanio para hombre"
});
