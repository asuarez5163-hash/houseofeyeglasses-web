// Category pages (men.html, women.html, kids.html): the block «About our … frames» under the twelve frames (11/29). The
// Central composes it from the category's frames with these patterns (lib/optica/categorias.py, via tpl/ssr.json) and leaves
// it in the page in both languages (#cp-about-data); js/pages/categoria2.js only shows the visitor's. The patterns are
// written as HTML; what comes from the catalog (brands, numbers) is escaped by the Central. A link to a page that is not
// published stays as plain text (never a broken link). A new file: the CDN keeps a published dictionary for 30 days.
// What it states = legal.html §6–§7 and what the lens configurator offers: if that changes, this changes.
Object.assign(window.HOE_I18N.en, {
  "cat.about.h.men": "About our men’s frames", "cat.about.h.women": "About our women’s frames", "cat.about.h.kids": "About our kids’ frames",
  "cat.about.who.men": "men’s", "cat.about.who.women": "women’s", "cat.about.who.kids": "kids’",
  "cat.about.stock": "We carry {n} {who} eyeglass frames from {b} designer brands, every one new and in stock, {price}.",
  "cat.about.price": "from {min} to {max}", "cat.about.price1": "all at {min}",
  "cat.about.brands": "Brands with the most frames: {list}. See <a href=\"brands.html\">all designer brands</a>.",
  "cat.about.shapes": "Shapes: {list}.", "cat.about.materials": "Materials: {list}.",
  "cat.about.item": "{name} ({n})", "cat.about.and": " and ",
  "cat.about.sizes": "Lens widths run from {a} to {b} mm: <a href=\"talla.html\">find your size</a> from the glasses you already own.",
  "cat.about.rxh.men": "Men’s prescription glasses", "cat.about.rxh.women": "Women’s prescription glasses", "cat.about.rxh.kids": "Kids’ prescription glasses",
  "cat.about.rx": "Every frame on this page can be made with your prescription. Choose <a href=\"single-vision-glasses.html\">single-vision</a>, <a href=\"progressive-glasses.html\">progressive</a> or <a href=\"computer-glasses.html\">computer</a> lenses, clear or as <a href=\"sunglasses.html\">prescription sunglasses</a>, and add <a href=\"anti-glare-glasses.html\">anti-glare</a>, <a href=\"blue-light-glasses.html\">blue-light</a> or <a href=\"photochromic-glasses.html\">light-responsive</a> options. Stronger prescriptions can use <a href=\"high-index-lenses.html\">thinner high-index lenses</a>. You add your prescription in four short steps, and an optician checks every prescription.",
  "cat.about.rx.kids": "Kids’ lenses are made in <a href=\"polycarbonate-lenses.html\">impact-resistant polycarbonate</a>. Every frame on this page can be made with your child’s prescription, clear or as <a href=\"sunglasses.html\">prescription sunglasses</a>, with <a href=\"anti-glare-glasses.html\">anti-glare</a> or <a href=\"photochromic-glasses.html\">light-responsive</a> options. You add the prescription in four short steps, and an optician checks every prescription.",
  "cat.about.sun.men": "Looking for sunglasses? See our <a href=\"mens-sunglasses.html\">men’s sunglasses</a>.",
  "cat.about.sun.women": "Looking for sunglasses? See our <a href=\"womens-sunglasses.html\">women’s sunglasses</a>.",
  "cat.about.sun.kids": "Looking for sunglasses? See our <a href=\"kids-sunglasses.html\">kids’ sunglasses</a>.",
  "cat.about.ship": "Standard U.S. shipping is free. Frames ordered without prescription lenses can be returned within 30 days.",
});
Object.assign(window.HOE_I18N.es, {
  "cat.about.h.men": "Nuestros armazones para hombre", "cat.about.h.women": "Nuestros armazones para mujer", "cat.about.h.kids": "Nuestros armazones para niños",
  "cat.about.who.men": "para hombre", "cat.about.who.women": "para mujer", "cat.about.who.kids": "para niños",
  "cat.about.stock": "Tenemos {n} armazones de espejuelos {who} de {b} marcas de diseñador, todos nuevos y en existencia, {price}.",
  "cat.about.price": "de {min} a {max}", "cat.about.price1": "a {min} cada uno",
  "cat.about.brands": "Las marcas con más armazones: {list}. Mira <a href=\"brands.html\">todas las marcas</a>.",
  "cat.about.shapes": "Formas: {list}.", "cat.about.materials": "Materiales: {list}.",
  "cat.about.item": "{name} ({n})", "cat.about.and": " y ",
  "cat.about.sizes": "El ancho de lente va de {a} a {b} mm: <a href=\"talla.html\">encuentra tu talla</a> con los espejuelos que ya tienes.",
  "cat.about.rxh.men": "Espejuelos graduados para hombre", "cat.about.rxh.women": "Espejuelos graduados para mujer", "cat.about.rxh.kids": "Espejuelos graduados para niños",
  "cat.about.rx": "Cualquier armazón de esta página se puede hacer con tu receta. Elige lentes <a href=\"single-vision-glasses.html\">monofocales</a>, <a href=\"progressive-glasses.html\">progresivos</a> o <a href=\"computer-glasses.html\">para computadora</a>, transparentes o como <a href=\"sunglasses.html\">lentes de sol con receta</a>, y agrega <a href=\"anti-glare-glasses.html\">antirreflejo</a>, <a href=\"blue-light-glasses.html\">filtro de luz azul</a> o <a href=\"photochromic-glasses.html\">fotocromáticos</a>. Para graduaciones altas hay <a href=\"high-index-lenses.html\">lentes más delgados de alto índice</a>. Agregas tu receta en cuatro pasos cortos y un óptico revisa cada receta.",
  "cat.about.rx.kids": "Los lentes para niños se hacen en <a href=\"polycarbonate-lenses.html\">policarbonato resistente a impactos</a>. Cualquier armazón de esta página se puede hacer con la receta de tu hijo, transparente o como <a href=\"sunglasses.html\">lentes de sol con receta</a>, con <a href=\"anti-glare-glasses.html\">antirreflejo</a> o <a href=\"photochromic-glasses.html\">fotocromáticos</a>. Agregas la receta en cuatro pasos cortos y un óptico revisa cada receta.",
  "cat.about.sun.men": "¿Buscas lentes de sol? Mira nuestros <a href=\"mens-sunglasses.html\">lentes de sol para hombre</a>.",
  "cat.about.sun.women": "¿Buscas lentes de sol? Mira nuestros <a href=\"womens-sunglasses.html\">lentes de sol para mujer</a>.",
  "cat.about.sun.kids": "¿Buscas lentes de sol? Mira nuestros <a href=\"kids-sunglasses.html\">lentes de sol para niños</a>.",
  "cat.about.ship": "El envío estándar en EE. UU. es gratis. Los armazones pedidos sin lentes graduados se pueden devolver en 30 días.",
});
