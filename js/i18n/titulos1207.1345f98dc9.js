// 12/07: the page scripts write document.title from these keys (js/pages/tipo.js, categoria.js, lentes.js, talla.js), so the
// title Google renders is THIS one, not the front matter: until today the new titles of 12/06 (C-cine 76f8481) were overwritten
// on load by the old ones of the dictionaries. Same text as each page's front matter `title:` (≤ 60 characters, the search
// first). English only: the Spanish titles stay as they are. A new file: the CDN keeps a published dictionary for 30 days.
// Loaded LAST on those ten pages, so it wins over the older dictionary.
Object.assign(window.HOE_I18N.en, {
  "catpage.meta.men": "Men’s Designer Glasses Frames | House of Eyeglasses",
  "catpage.meta.women": "Women’s Glasses Frames & Eyeglasses | House of Eyeglasses",
  "catpage.meta.kids": "Kids’ Glasses Frames for Children | House of Eyeglasses",
  "tp.blue.meta": "Prescription Blue Light Glasses Online | House of Eyeglasses",
  "tp.computer.meta": "Prescription Computer Glasses Online | House of Eyeglasses",
  "tp.ar.meta": "Anti-Glare & Anti-Reflective Glasses | House of Eyeglasses",
  "tp.photo.meta": "Photochromic Glasses & Lenses | House of Eyeglasses",
  "tp.single.meta": "Single Vision Glasses & Lenses Online | House of Eyeglasses",
  "lentes.meta.title": "Types of Lenses for Glasses | House of Eyeglasses",
  "talla.meta.title": "Glasses Measurements: Frame Size Guide | House of Eyeglasses"
});
