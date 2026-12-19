// 12/10 (daily SEO pass): computer-glasses.html, glasses-for-astigmatism.html and single-vision-glasses.html named the way
// people search for them (Search Console 14 days: «computer glasses prescription» 51 impressions at #79, «astigmatism glasses»
// 17 at #67, «distance single vision glasses» 9 at #64; «single vision glasses online» outside the top 10). The page script
// writes document.title from tp.<id>.meta (tipo.js), so the English title lives HERE too (same text as each page's front
// matter, ≤ 60). New questions repeat facts the site already states: tp.computer.r4p/r5p (office lenses need an ADD; without
// one, single vision covers the screen), tp.reading.a4 (non-prescription lenses have no correction), tp.astig.r2p/r3p1 (CYL and
// AXIS, single vision or progressive), tp.single.r1p/a1 (distance or near), tp.rx.r1p (type the prescription or upload a photo),
// legal.html §6–§7 via s7.ship.a / s7.prog.ret.a of seo1207.js (one source). No price written by hand.
// A new file: the CDN keeps a published dictionary for 30 days. Loaded LAST, so it wins over the older dictionaries.
window.HOE_I18N = window.HOE_I18N || { en: {}, es: {} };
Object.assign(window.HOE_I18N.en, {
  "tp.computer.meta": "Computer Glasses Prescription Online | House of Eyeglasses",
  "tp.computer.h1": "Computer glasses prescription, made for your desk",
  "tp.astig.meta": "Astigmatism Glasses: Lenses & Frames | House of Eyeglasses",
  "tp.astig.h1": "Astigmatism glasses: lenses and frames that work",
  "tp.single.meta": "Single Vision Glasses Online | House of Eyeglasses",
  "tp.single.h1": "Single vision glasses online, for distance or reading",

  "s10.comp.need.q": "Do I need a prescription for computer glasses?",
  "s10.comp.need.a": "For office lenses, yes: we make them from your prescription, and it must include an ADD. If your prescription has no ADD, <a href=\"single-vision-glasses.html\">single vision lenses</a> already cover the screen. Our non-prescription lenses have no correction: they are clear, for style or with a <a href=\"blue-light-glasses.html\">blue-light filter</a>.",
  "s10.comp.rx.q": "Can I use my regular glasses prescription for computer glasses?",
  "s10.comp.rx.a": "Yes, the prescription you already have, as long as it is current and includes an ADD: SPH, CYL and AXIS for each eye plus the ADD, and your <a href=\"pd.html\">PD</a>. Type the numbers or upload a photo; an optician checks every prescription before the lab starts.",
  "s10.comp.ship.q": "How long do prescription computer glasses take to arrive?",

  "s10.astig.get.q": "Can you get glasses for astigmatism online?",
  "s10.astig.get.a": "Yes. Choose any frame we carry, give us your prescription with its CYL and AXIS (type it or upload a photo), and we make single vision or progressive lenses with your astigmatism correction. An optician checks every prescription before the lab starts.",
  "s10.astig.rx.q": "What does my astigmatism Rx need to include?",
  "s10.astig.rx.a": "SPH, CYL and AXIS for each eye, and your <a href=\"pd.html\">pupillary distance (PD)</a>. Add the ADD if you want progressive lenses. <a href=\"receta.html\">How to read your prescription</a> explains every number.",
  "s10.astig.ship.q": "How long do astigmatism glasses take to arrive?",

  "s10.single.dist.q": "Can I order distance single vision glasses online?",
  "s10.single.dist.a": "Yes. Most prescriptions are written for distance. Distance single vision glasses have one power across the whole lens, set for far, which sharpens driving, TV and everything across the room. Choose any frame we carry and give us your prescription (type it or upload a photo).",
  "s10.single.astig.q": "Can single vision glasses correct astigmatism?",
  "s10.single.astig.a": "Yes. Single vision lenses carry the CYL and AXIS of your prescription. More in <a href=\"glasses-for-astigmatism.html\">astigmatism glasses</a>.",
  "s10.single.ret.q": "Can I return single vision glasses?",

  "s10.links.computer": "Computer glasses prescription",
  "s10.links.astig": "Astigmatism glasses",
  "s10.links.single": "Single vision glasses online"
});
Object.assign(window.HOE_I18N.es, {
  "s10.comp.need.q": "¿Necesito receta para unos espejuelos para computadora?",
  "s10.comp.need.a": "Para lentes de oficina, sí: los hacemos con tu receta, y debe incluir una ADD. Si tu receta no tiene ADD, los <a href=\"single-vision-glasses.html\">lentes monofocales</a> ya cubren la pantalla. Nuestros lentes sin receta no tienen corrección: son transparentes, de estilo o con <a href=\"blue-light-glasses.html\">filtro de luz azul</a>.",
  "s10.comp.rx.q": "¿Puedo usar mi receta de espejuelos de siempre para los de computadora?",
  "s10.comp.rx.a": "Sí, la receta que ya tienes, siempre que esté vigente e incluya una ADD: SPH, CYL y AXIS de cada ojo más la ADD, y tu <a href=\"pd.html\">DP</a>. Escribe los números o sube una foto; un óptico revisa cada receta antes de que empiece el laboratorio.",
  "s10.comp.ship.q": "¿Cuánto tardan en llegar los espejuelos para computadora con receta?",

  "s10.astig.get.q": "¿Se pueden comprar espejuelos para el astigmatismo por internet?",
  "s10.astig.get.a": "Sí. Elige cualquiera de nuestros armazones, danos tu receta con su CYL y AXIS (escríbela o sube una foto) y hacemos lentes monofocales o progresivos con tu corrección del astigmatismo. Un óptico revisa cada receta antes de que empiece el laboratorio.",
  "s10.astig.rx.q": "¿Qué debe incluir mi receta para el astigmatismo?",
  "s10.astig.rx.a": "SPH, CYL y AXIS de cada ojo, y tu <a href=\"pd.html\">distancia pupilar (DP)</a>. Añade la ADD si quieres lentes progresivos. <a href=\"receta.html\">Cómo leer tu receta</a> explica cada número.",
  "s10.astig.ship.q": "¿Cuánto tardan en llegar los espejuelos para el astigmatismo?",

  "s10.single.dist.q": "¿Puedo pedir por internet espejuelos monofocales para lejos?",
  "s10.single.dist.a": "Sí. La mayoría de las recetas se escriben para lejos. Los espejuelos monofocales para lejos tienen una sola graduación en todo el lente, ajustada para lejos: aclaran la carretera, la tele y todo lo que está al otro lado del cuarto. Elige cualquiera de nuestros armazones y danos tu receta (escríbela o sube una foto).",
  "s10.single.astig.q": "¿Los espejuelos monofocales corrigen el astigmatismo?",
  "s10.single.astig.a": "Sí. Los lentes monofocales llevan el CYL y el AXIS de tu receta. Más en <a href=\"glasses-for-astigmatism.html\">espejuelos para el astigmatismo</a>.",
  "s10.single.ret.q": "¿Puedo devolver espejuelos monofocales?",

  "s10.links.computer": "Espejuelos para computadora con receta",
  "s10.links.astig": "Espejuelos para el astigmatismo",
  "s10.links.single": "Espejuelos monofocales por internet"
});
