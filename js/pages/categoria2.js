// Category pages (men.html, women.html, kids.html): the block «About our … frames» (#cp-about, 11/29). The Central writes it in
// the HTML in the page's language and leaves both languages in <script id="cp-about-data"> ({ en, es }, composed from the
// category's frames: lib/optica/categorias.py); this only shows the one of the language the visitor chose (EN | ES translates
// the page in place). A new file, not js/pages/categoria.js: the CDN keeps a published script for 30 days under the same ?v=
// (CLAUDE.md). To merge into categoria.js at the next ASSET_V change.
(() => {
  const box = document.getElementById('cp-about');
  if (!box) return;
  let about = null;
  try { const el = document.getElementById('cp-about-data'); about = el ? JSON.parse(el.textContent) : null; } catch (e) { about = null; }
  if (!about || !about.en) return;
  const lang = () => (window.hoeLang ? window.hoeLang() : 'en');
  let shown = box.dataset.lang === 'es' ? 'es' : 'en';                 // what the HTML came with (main.js may have changed <html lang> already)
  function paint() {
    const l = about[lang()] ? lang() : 'en';
    if (l === shown) return;
    box.innerHTML = about[l];
    shown = l;
  }
  paint();
  document.addEventListener('hoe:lang', paint);
})();
