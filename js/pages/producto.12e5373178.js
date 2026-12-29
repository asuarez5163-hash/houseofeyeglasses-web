// Ficha de armazón (producto.html): la FOTO real sobre la loseta --paper 1:1, hasta 3 vistas (pestañas 1 · 2 · 3): la 1 y la 2
// son las fotos limpias assets/p/<SKU>.webp y <SKU>-2.webp como <img> de verdad (en una página estática la 1 ya viene escrita
// en el HTML: pinta antes que cualquier script y Google Imágenes la ve); la 3 es el tercer cuadro del sprite
// assets/frames/<SKU>.webp. Y la pestaña "Medida" con la patilla dibujada (hoeTempleSVG). Al cargar, la primera foto entra en
// foco (css: pdp-focus, una vez). Variantes = hermanos de color (f.v): cada punto enlaza a su página
// (su propia URL canónica) y, bajo el puntero, muestra su foto en la vista 1. Precio real + "lentes
// incluidos", stock (st<=0 → agotado, botón deshabilitado, noindex), Details con marca · modelo · código · color · lente ·
// material · forma · aro · medida, JSON-LD Product, y el configurador de lentes en CUATRO pasos (código postal → uso → receta → lentes) con barra
// pegajosa (nombre + precio) y "Agregar al carrito" (el botón dice "Añadido ✓" 1.2 s y se abre el cajón). En el paso 4 la lente
// de muestra (partial lens_demo, .cfg-demo) reacciona a la opción marcada o bajo el puntero.
// Debajo, "También te pueden gustar": el mismo modelo en otros colores y luego la misma forma (window.hoeFrameCard).
// Datos: js/catalog.js (hoeCatalog.byId: el chunk sale de la letra del SKU), js/data/lenses.js (opciones), js/cart.js (carrito).
// La receta nunca se "manda después de pagar": se escribe aquí y la revisa el óptico antes de que el laboratorio empiece.
// El código postal (paso 1) fija el estado: en los estados de js/data/rx-states.js (STRICT) el paso 3 pide además el doctor para verificar la receta.
// El DP se pide por ojo (derecho / izquierdo); "solo tengo un número" deja el DP total. El "?" del DP abre una guía con dibujo sin salir de la página.
(() => {
  'use strict';
  const main = document.querySelector('main.pdp');
  if (!main || !window.hoeCatalog) return;
  const CAT = window.hoeCatalog;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const T = k => (window.hoeT ? window.hoeT(k) : k);
  const L = () => (window.hoeLang ? window.hoeLang() : 'en');
  const esc = s => (window.hoeEsc ? window.hoeEsc(s) : String(s));
  const loc = o => (o && (o[L()] || o.en)) || { name: '', text: '' };
  const fill = (s, map) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  // 12/19 PASO 12: business days from the order until THIS frame ships (`hd` of the catalogue = the B2B Frames notice: «In Stock» 1–2,
  // «2-3 Days» 2–3; lib/optica/export.preparacion). A record without it gets the longest, as the Central does: never declare less
  const prepDays = frame => { const h = frame && Array.isArray(frame.hd) && frame.hd.length === 2 ? frame.hd : [2, 3]; return { min: h[0], max: h[1] }; };   // 12/19 PASO 14: frame comes in (it lives in init(frame), not here: «frame is not defined» broke every product page)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const MINUS = '−';
  const OPTS = window.HOE_LENS_OPTIONS;
  const q = new URLSearchParams(location.search);
  // A static frame page (written by the Central: <brand>-<model>-<colour>-<sku>.html) brings the frame inside
  // (<script type="application/json" id="pdp-data">: { rec, colors, also }) and needs no catalog download. The old
  // producto.html?id=<SKU> still works: it reads the catalog and, where the static pages are published, sends the
  // visitor on to the frame's own page (same ?edit= / ?step=).
  let own = null;
  try { const el = document.getElementById('pdp-data'); own = el ? JSON.parse(el.textContent) : null; } catch (e) { own = null; }
  if (own && !(own.rec && own.rec.id)) own = null;
  const id = own ? own.rec.id : (q.get('id') || '').trim();
  const SITE = 'https://houseofeyeglasses.com/';

  // SEO: each frame is its own URL. producto.html carries NO fixed canonical/og:url (a fixed one told Google that every
  // frame was the same page): they are written here once the frame is known. An unknown SKU and a sold-out one are soft 404s
  // and are not indexed; a catalog that COULD NOT BE READ (download failed, publish in progress) is neither: the page retries
  // once and, if it still cannot read it, says so without touching robots (11/06: 276 live frames were left "noindex" in
  // Google because a failed download was treated as "this frame does not exist").
  const setHead = (sel, attr, val) => { const el = document.head.querySelector(sel); if (el) el.setAttribute(attr, val); };
  const putHead = (tag, key, name, attr, val) => {
    let el = document.head.querySelector(`${tag}[${key}="${name}"]`);
    if (!el) { el = document.createElement(tag); el.setAttribute(key, name); document.head.appendChild(el); }
    el.setAttribute(attr, val);
  };
  const noindex = () => { if (document.head.querySelector('meta[name="robots"]')) return; const nf = document.createElement('meta'); nf.name = 'robots'; nf.content = 'noindex,nofollow'; document.head.appendChild(nf); };
  function notFound(updating) {
    if (!updating) noindex();
    $('#pdp-top').hidden = true; const box = $('#pdp-404'); box.hidden = false;
    const p = box.querySelector('p'); const key = updating ? 'cat.updating' : 'prod.notFound';
    p.dataset.i18n = key; p.textContent = T(key);
    // "could not read the catalog" keeps the page's own title: if Google ever keeps this snapshot, it is not a result titled "being updated"
    const title = () => { document.title = `${T(key)} — House of Eyeglasses`; };
    if (!updating) { title(); document.addEventListener('hoe:lang', title); }
  }
  const read = () => CAT.manifest().then(m => (m ? CAT.byId(id).then(f => ({ f })) : { updating: true }));
  const start = tries => read().then(r => {
    const unread = r.updating || (!r.f && CAT.unknown(id));           // not "gone": the data could not be read
    if (unread && tries > 0) { CAT.reset(); return new Promise(ok => setTimeout(ok, 1200)).then(() => start(tries - 1)); }
    if (unread) { notFound(true); return; }
    if (!r.f) { notFound(false); return; }
    if (CAT.hasPages()) {                                             // the frame has its own page: go there (edit / step travel along)
      const keep = ['edit', 'step'].filter(k => q.get(k)).map(k => k + '=' + encodeURIComponent(q.get(k))).join('&');
      location.replace(CAT.url(r.f, keep) + location.hash);
      return;
    }
    init(r.f);
  });
  if (own) {
    // the manifest alone (≈5 KB: colours, lens prices); the page already shows the frame, written in its HTML
    CAT.manifest().then(() => init(CAT.adopt(own.rec, own.colors)));
  } else if (document.getElementById('pdp-gone')) {
    notFound(false);                                                  // a frame that left the catalog: its page says so (and is not indexed)
  } else start(1);

  function init(frame) {
  const name = CAT.name(frame);
  // what the page SHOWS: the colour code and the model as people search them ('0FLL00' → 'FLL', 'FLEXON W3012' of Flexon →
  // 'W3012'; js/catalog.js, the Central's rule). The address, the mpn and the cart keep the supplier's text (frame.n, frame.cc)
  const cc = CAT.ccShort(frame.cc);
  const model = CAT.model(frame.b, frame.n);
  const inStock = Number(frame.st) > 0;
  // the frame's own address: its static page when this is one, else the old ?id= (which only lives until it forwards there)
  const url = SITE + (own ? CAT.slug(frame.b, frame.n, frame.cc, frame.id) + '.html' : 'producto.html?id=' + encodeURIComponent(frame.id));
  // the clean square photos the Central publishes for Google (assets/p/<SKU>.webp, 800 × 800; -2 = second view): link
  // previews and Google's product results show the frame alone, never the stacked sprite
  // The route of each photo is decided by the Central (pdp-data.photos: -hd names when the supplier's original is >= 1200 px,
  // else today's 800 px names); without it, today's names.
  const photoRel = i => (own && own.photos && own.photos[i]) || ('assets/p/' + encodeURIComponent(frame.id) + (i ? '-2' : '') + '.webp');
  const photoSide = i => (/-hd(-2)?\.webp$/.test(photoRel(i)) ? 1200 : 800);
  const photos = [SITE + photoRel(0)].concat(frame.ph > 1 ? [SITE + photoRel(1)] : []);
  putHead('link', 'rel', 'canonical', 'href', url);
  putHead('meta', 'property', 'og:url', 'content', url);
  setHead('meta[property="og:type"]', 'content', 'product');
  setHead('meta[property="og:image"]', 'content', photos[0]);
  setHead('meta[property="og:image:width"]', 'content', String(photoSide(0)));
  setHead('meta[property="og:image:height"]', 'content', String(photoSide(0)));
  if (!inStock) noindex();
  try { localStorage.setItem('hoe-view-' + frame.id, String(Number(localStorage.getItem('hoe-view-' + frame.id) || 0) + 1)); } catch (e) { /* per visit */ }

  const isKids = frame.g === 'kids' || frame.cats.includes('kids');
  const isSun = frame.cats.includes('sun');
  // 12/22 (Armando: «los que son un cristal enterizo no se pueden hacer»): the Central marks a sunglass with ONE lens across both eyes
  // with rx: 0 (lib/optica/receta.py): it is sold as it comes, with no prescription; the cashier refuses one too. It is still a sunglass.
  const onePiece = frame.rx === 0;
  const editId = q.get('edit');
  const editing = editId && window.hoeCart ? window.hoeCart.get().items.find(i => i.id === editId && i.sku === frame.id) : null;
  const LOCKED = [];   // no coating is automatic any more: the frame's sample lenses have anti-reflective + scratch, but the prescription lens is new, so they are chosen (and priced) in step 4
  // treatments that do not go on the same lens: a light-responsive lens darkens by itself in the sun, a sun tint stays dark
  // (Armando 11/18, after the E2E audit: both could be ordered together). Choosing one takes the other off.
  const EXCLUSIVE = [['light-responsive', 'tint'], ['polarized', 'tint'], ['polarized', 'light-responsive']];   // a lens is polarized, tinted or light-responsive: one of the three
  // 11/25 (business rule: sunglasses = frame + sun tint WITH prescription; the store does not sell polarized lenses): no frame
  // offers «polarized» any more — a sunglass gets the sun tint like any frame. An older cart line that carried it drops it when edited.
  const OFFERED_NOT = [];   // 12/28 (Armando: «a los espejuelos de prescripción, a los regulares, también agrégale polarizado»): polarized is offered on sunglasses and on eyeglasses (it was not offered at all since 11/25)
  // 12/28 (Armando: «cuando click la opción de polarizado, en grey or brown; de tinte que salga para que elijan el color, y para tinte también
  // gradient o solid tiene que estar la opción de escoger»): an extra that asks for more once it is marked. Each choice is one more id in
  // the line's coatings (polarized-grey, tint-brown, tint-gradient…): it has no price of its own and the order says exactly what to make.
  const SUBS = {
    polarized: [{ key: 'color', label: 'cfg.subColor', err: 'cfg.subErrColor', ids: ['polarized-blue', 'polarized-grey', 'polarized-brown'] }],   // 12/28 (Armando: «polarizado va en blue, grey y brown y no hay degradado, es sólido»): its colour, always solid
    tint: [{ key: 'color', label: 'cfg.subColor', err: 'cfg.subErrColor', ids: ['tint-grey', 'tint-brown'] },             // «¿por qué pusiste green y blue en tinte?»: grey or brown

           { key: 'style', label: 'cfg.subStyle', err: 'cfg.subErrStyle', ids: ['tint-solid', 'tint-gradient'] }],
  };
  const SUB_IDS = Object.values(SUBS).flatMap(gs => gs.flatMap(g => g.ids));
  const choiceName = id => { const c = (OPTS.choices || []).find(x => x.id === id); return c ? loc(c).name : id; };   // js/data/lenses.js → choices
  // 12/28 (Armando: «polarizado, sun tint y light responsive: solo se escoge una opción y anular cualquiera de las otras 2; y deshabilitar
  // blue light cuando la opción sea polarizado y tinte, esto solo para sunglasses; para eyeglasses… deshabilita 2 cuando escoja 1 de los 3»):
  // while one of the three is marked the other two are OFF (they cannot be marked; unmark it to choose another); on a sunglass, a
  // polarized or tinted lens also turns the blue-light filter off.
  const TRIO = ['polarized', 'tint', 'light-responsive'];
  const offIds = () => { const on = TRIO.find(x => state.extras.has(x)); const off = on ? TRIO.filter(x => x !== on) : []; if (isSun && (state.extras.has('polarized') || state.extras.has('tint'))) off.push('blue-light'); return off; };
  const subVal = (id, g) => (g.ids.length === 1 ? g.ids[0] : state.sub[id + '.' + g.key]);   // a group with one option is chosen by itself
  const subsFrom = ids => { const o = {}; for (const [id, gs] of Object.entries(SUBS)) for (const g of gs) { const hit = (ids || []).find(x => g.ids.includes(x)); if (hit) o[id + '.' + g.key] = hit; } return o; };

  const freshRx = () => ({ path: 'now', od: { sph: '0.00', cyl: '0.00', axis: '' }, os: { sph: '0.00', cyl: '0.00', axis: '' }, add: '', pd: { mode: 'own', kind: 'two', od: '', os: '', total: '' }, doc: { name: '', phone: '' }, file: null, confirm: false });
  const loadRx = src => {   // a saved package (maybe from an older shape of the form) → today's shape
    const rx = freshRx();
    if (!src || typeof src !== 'object') return rx;
    ['od', 'os'].forEach(e => { if (src[e]) { rx[e].sph = src[e].sph || '0.00'; rx[e].cyl = src[e].cyl || '0.00'; rx[e].axis = src[e].axis || ''; } });
    rx.add = src.add || (src.od && src.od.add) || '';
    if (src.pd) {
      rx.pd.od = src.pd.od || ''; rx.pd.os = src.pd.os || ''; rx.pd.total = src.pd.total || '';
      rx.pd.kind = src.pd.kind === 'one' || (!src.pd.kind && src.pd.total && !(src.pd.od && src.pd.os)) ? 'one' : 'two';   // older carts only have the single number
    }
    if (src.doc && typeof src.doc === 'object') { rx.doc.name = src.doc.name || ''; rx.doc.phone = src.doc.phone || ''; }
    if (src.path === 'upload' && src.file && src.file.id) { rx.path = 'upload'; rx.file = { id: src.file.id, name: src.file.name || '', type: src.file.type || '', size: src.file.size || 0, ...(src.file.at ? { at: src.file.at } : {}) }; }
    rx.confirm = !!src.confirm;
    return rx;
  };
  const ship0 = window.hoeCart && window.hoeCart.ship ? window.hoeCart.ship() : null;   // the ZIP the visitor already gave (one per cart)
  const state = {
    zip: '', st: '',   // 12/28: the ZIP code is no longer asked (kept empty: the eye-doctor rule reads the state)
    use: onePiece ? 'non-rx' : editing ? editing.use : '',   // 12/29 (Armando: «no puedes caer en single vision… tienes que dejar que el cliente escoja»): nothing chosen until the visitor picks
    material: editing ? editing.material : null,
    sub: subsFrom(editing ? editing.coatings : []),   // the colour / style chosen for a polarized lens or a sun tint (SUBS)
    extras: new Set(editing ? (editing.coatings || []).filter(id => !LOCKED.includes(id) && !OFFERED_NOT.includes(id) && !SUB_IDS.includes(id)) : []),   // 12/28 (Armando: «ahí no puede haber nada marcado… cuando la persona llegue con el single vision, no puede haber nada marcado previamente»): NOTHING comes marked, not even the sun tint of a sunglass with a prescription (it was marked, and in the price, since 12/22): the customer marks what they want
    tier: editing && editing.tier ? editing.tier : 'estandar',          // nivel del progresivo (Estándar · Premium · Ultimate)
    rx: loadRx(editing && editing.rx),
    done: { 1: false, 2: !!editing, 3: !!editing, 4: !!editing, 5: !!editing },
  };
  // ---- the PD measured on pd.html (11/17): «Use this PD» writes localStorage hoe-pd = { od, os, total, at, src }. It is used
  // for 7 days and only to fill PD boxes that are still EMPTY (a PD typed here or coming from the cart always wins).
  // Leaving for pd.html from the "?" card keeps this configurator in sessionStorage (hoe-pd-draft, this frame only, 3 h), so
  // the visitor comes back to step 3 with what they had chosen; the PD then fills in from hoe-pd.
  const has = k => T(k) !== k;                                         // js/i18n/pd.js is there (the page's template loads it)
  const mmStr = n => String(Math.round(Number(n) * 10) / 10);
  let draft = null, pdSaved = null;
  try {
    const d = JSON.parse(sessionStorage.getItem('hoe-pd-draft') || 'null');
    sessionStorage.removeItem('hoe-pd-draft');
    if (d && d.sku === frame.id && !editing && Date.now() - Number(d.t) < 3 * 3600e3) draft = d;
  } catch (e) { draft = null; }
  if (draft) {
    if (!onePiece && OPTS.uses.some(u => u.id === draft.use) && !(isSun && draft.use === 'office')) state.use = draft.use;
    state.rx = loadRx(draft.rx);
    if (typeof draft.material === 'string') state.material = draft.material;            // renderLens() checks it against the list
    if (typeof draft.tier === 'string') state.tier = draft.tier;                         // idem
    if (Array.isArray(draft.extras)) state.extras = new Set(draft.extras.filter(x => OPTS.coatings.some(c => c.id === x) && !LOCKED.includes(x) && !OFFERED_NOT.includes(x) && !SUB_IDS.includes(x)));
    if (draft.sub && typeof draft.sub === 'object') state.sub = subsFrom(Object.values(draft.sub));
    state.done[2] = !!(draft.done && draft.done[2]);
    state.done[4] = !!(draft.done && draft.done[4]); state.done[5] = !!(draft.done && draft.done[5]);   // back from pd.html to the prescription (the last step): the lens was already chosen
  }
  try {
    const s = has('pdm.prod.noteCam') ? JSON.parse(localStorage.getItem('hoe-pd') || 'null') : null;
    const age = s ? Date.now() - Number(s.at) : NaN, pd = state.rx.pd;
    if (s && age > -6e4 && age < 7 * 864e5 && !pd.od && !pd.os && !pd.total) {
      const od = Number(s.od), os = Number(s.os), tot = Number(s.total);
      if (s.od != null && s.os != null && od >= 20 && od <= 45 && os >= 20 && os <= 45 && od + os >= 40 && od + os <= 80) {
        Object.assign(pd, { kind: 'two', od: mmStr(od), os: mmStr(os), total: mmStr(od + os) }); pdSaved = s;
      } else if (tot >= 40 && tot <= 80) { Object.assign(pd, { kind: 'one', total: mmStr(tot) }); pdSaved = s; }
    }
  } catch (e) { pdSaved = null; }

  /* =========================================================
     Gallery: the sprite's views (1 · 2 · 3) and the temple drawing ("Size")
     ========================================================= */
  const mm = () => `${frame.size.lens} □ ${frame.size.bridge} ${frame.size.temple}`;
  const tabs = $$('.pdp-thumbs [role="tab"]');
  const liveTabs = () => tabs.filter(b => !b.hidden);
  // Views 1 and 2 = the frame's clean square photos (assets/p/<SKU>.webp · <SKU>-2.webp: the sprite's own squares, published
  // for Google) as real <img>. The first one is already in the HTML of a static page (the Central writes it), so it paints
  // before any script runs: here it is only adopted (never re-created: no second download, no flicker) and its alt follows the
  // language. Its entrance —the signature moment of the page, once: the photo comes into focus on the paper— is css
  // (producto.css pdp-focus), so nothing ever shows and then hides. View 2 loads when its tab is first shown (or the pointer
  // reaches the tabs); view 3 only lives in the sprite. A photo that cannot be read falls back to the sprite's square.
  const photoLabel = i => `${name} · ${fill(T('prod.photo'), { k: i + 1, n: frame.ph })}`;
  const photoAlt = i => (i ? photoLabel(i) : [name, CAT.colorName(frame), cc].filter(Boolean).join(' '));
  const spriteView = i => `<div class="pdp-img" role="img" aria-label="${esc(photoLabel(i))}" style="${CAT.sprite(frame, i)}"></div>`;
  function renderViews() {
    ['1', '2', '3'].forEach((k, i) => {
      const fig = $('#pdp-view-' + k), tab = tabs.find(b => b.dataset.view === k);
      const on = i < frame.ph;
      if (tab) tab.hidden = !on;
      if (!on) { fig.hidden = true; return; }
      const art = $('.pdp-art', fig);
      if (i > 1 || art.dataset.sprite) art.innerHTML = spriteView(i);
      else {
        let img = $('img.pdp-img', art);
        if (!img) {
          art.innerHTML = `<img class="pdp-img" src="${esc(photoRel(i))}" alt="" width="${photoSide(i)}" height="${photoSide(i)}"${i ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async">`;
          img = art.firstChild;
        }
        img.alt = photoAlt(i);
        if (!img.dataset.own) {
          img.dataset.own = img.getAttribute('src');
          const toSprite = () => { art.dataset.sprite = '1'; art.innerHTML = spriteView(i); };
          // its own file is missing → the sprite; a sibling's preview is missing → back to its own
          img.addEventListener('error', () => { if (img.getAttribute('src') === img.dataset.own) toSprite(); else img.src = img.dataset.own; });
          if (!i && img.complete && !img.naturalWidth) toSprite();
        }
      }
      $('.pdp-plate-l', fig).textContent = `${CAT.colorName(frame)} · ${cc}`;
      $('.pdp-plate-r', fig).textContent = `${mm()} · ${frame.size.total} mm`;
    });
    $('#pdp-art-side').innerHTML = window.hoeTempleSVG(window.hoeFrameSize(frame), null, { marks: true });
    $('#pdp-plate-mm2').textContent = window.hoeFrameSize(frame);
  }
  const gsapOn = () => window.hoeMotion && window.hoeMotion.hasGsap && !reduced.matches;
  function setView(v) {
    document.documentElement.classList.add('pdp-seen');   // the css entrance of the first photo is over: from here the views change hands below
    $$('.pdp-view').forEach(f => { const on = f.dataset.view === v; f.hidden = !on; f.classList.toggle('is-on', on); });
    tabs.forEach(b => b.setAttribute('aria-selected', String(b.dataset.view === v)));
    const img = $(`.pdp-view[data-view="${v}"] .pdp-img, .pdp-view[data-view="${v}"] .temple-art`);
    if (!img || !gsapOn()) return;
    const show = () => window.gsap.fromTo(img, { autoAlpha: 0, scale: .985 }, { autoAlpha: 1, scale: 1, duration: .5, ease: 'expo.out', clearProps: 'opacity,visibility,transform' });
    if (img.tagName !== 'IMG' || img.complete) { show(); return; }
    // a photo that is still on its way comes into focus when it arrives (never a fade over an empty tile)
    window.gsap.set(img, { autoAlpha: 0 });
    const done = () => { img.removeEventListener('load', done); img.removeEventListener('error', done); if (img.isConnected) show(); };
    img.addEventListener('load', done); img.addEventListener('error', done);
  }
  tabs.forEach(b => {
    b.addEventListener('click', () => setView(b.dataset.view));
    b.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const live = liveTabs(), i = live.indexOf(b);
      const n = live[(i + (e.key === 'ArrowRight' ? 1 : -1) + live.length) % live.length];
      n.focus(); setView(n.dataset.view);
    });
  });
  const pre = new Set();
  const preload = src => { if (pre.has(src)) return; pre.add(src); const i = new Image(); i.decoding = 'async'; i.src = src; };
  // the other views are fetched once the pointer (or the focus, or a finger) reaches the tabs: the second photo, and the
  // sprite when there is a third
  const thumbs = $('.pdp-thumbs');
  const warmViews = () => { if (frame.ph > 1 && !$('#pdp-view-2 .pdp-art').dataset.sprite) preload(photoRel(1)); if (frame.ph > 2) preload(CAT.img(frame)); };
  if (thumbs) ['pointerenter', 'focusin', 'touchstart'].forEach(ev => thumbs.addEventListener(ev, warmViews, { once: true, passive: true }));
  // a colour sibling under the pointer shows its front photo in view 1; leaving brings this frame's back
  const firstImg = () => $('#pdp-view-1 .pdp-img');
  // 12/19 (Paso 27): a sibling's front photo with the product's name when the Central wrote it (own.sib); else the usual
  // assets/p/<SKU>.webp. If it fails, the error handler of view 1 brings this frame's own photo back (never a broken image)
  const sibPhoto = sku => (own && own.sib && own.sib[sku]) || CAT.photo(sku, 0);
  const sibSrc = sku => { const el = firstImg(); return el && el.tagName === 'IMG' ? sibPhoto(sku) : CAT.img(sku); };
  function previewSibling(sku) {
    const img = firstImg(); if (!img) return;
    const back = !sku || sku === frame.id;
    if (img.tagName === 'IMG') {   // the clean photo: another src (the browser keeps the one on screen until the new one is ready)
      const src = back ? img.dataset.own : sibPhoto(sku);
      if (src && img.getAttribute('src') !== src) img.src = src;
      return;
    }
    if (back) { img.classList.remove('is-alt'); img.style.cssText = CAT.sprite(frame, 0); return; }
    preload(CAT.img(sku));
    img.classList.add('is-alt'); img.style.cssText = CAT.sprite(sku, 0, 0);
  }

  // "Try them on": the Central marks t:1 once the frame's cut-out exists (pruebatelos.html?id=<SKU>)
  const tryOn = $('#pdp-tryon');
  if (tryOn && frame.t) { tryOn.href = 'pruebatelos.html?id=' + encodeURIComponent(frame.id); tryOn.hidden = false; }

  /* =========================================================
     Buy column: name · price · colour (siblings) · size · stock · CTA · trust · details · JSON-LD
     ========================================================= */
  const sizeLine = () => `${T('band.' + frame.size.band)} · ${mm()}`;
  const sibs = () => [{ id: frame.id, col: frame.col, cc: frame.cc, self: true }, ...(frame.v || [])];
  const sibName = s => (s.self ? CAT.colorName(frame) : T('color.' + s.col)) + (s.cc ? ` · ${CAT.ccShort(s.cc)}` : '');
  const twin = (own && typeof own.twin === 'string' && own.twin) || '';
  const detailLink = k => (!own ? '' : k === 'prod.d.brand' ? own.brand : (own.styles && own.styles[k.slice(7)])) || '';   // 'prod.d.shape' → own.styles.shape
  // 12/19 (Armando, PASO 7): the regular price struck through = frame.lp, the B2B Frames MSRP, only when it is above the price
  // charged (the Central decides: lib/optica/export._precio_lista; the Google feed says the same, price = lp and sale_price = p).
  // The same element the Central writes in {{ssr:was}}. No lp: one price, nothing struck through.
  const listPrice = () => { const lp = Number(frame.lp) || 0; return lp > (Number(frame.p) || 0) ? lp : 0; };
  function paintWas() {
    const v = $('#pdp-price-v'), lp = listPrice();
    let was = $('#pdp-price-was');
    if (!lp) { if (was) was.remove(); return; }
    if (!was) { was = document.createElement('s'); was.className = 'pdp-price__was'; was.id = 'pdp-price-was'; v.parentNode.insertBefore(was, v); }
    was.innerHTML = `<span class="visually-hidden" data-i18n="prod.was">${esc(T('prod.was'))}</span>${CAT.price(lp)}`;
  }
  // 12/20 (Armando, fix 4: «Gucci $234 se vuelve $293 sin explicar»): under the price, what the frame costs WITH lenses, before
  // choosing anything: optical = with single-vision lenses (frame + manifest.lentes.piezas.single) · no-line progressives from (frame +
  // the Standard tier); sunglasses = they come with their sun lenses, with prescription lenses from (frame + single + sun tint, 12/22: the tint starts on). The same sums the
  // configurator charges (lensPrice: use + tier); without the manifest's numbers the line is not shown. Sunglasses also say «with its
  // sun lenses» next to the price instead of «frame».
  let lxNums = null;
  function paintLx() {
    const tag = document.querySelector('.pdp-price [data-i18n="prod.lensesIncluded"], .pdp-price [data-i18n="prod.sunIncluded"], .pdp-price [data-i18n="prod.onePiece"]');
    if (tag && isSun) { tag.dataset.i18n = onePiece ? 'prod.onePiece' : 'prod.sunIncluded'; tag.textContent = T(tag.dataset.i18n); }
    const base = Number(frame.p) || 0, single = lxNums && Number(isSun ? lxNums.sun : lxNums.single), prog = lxNums && Number(lxNums.estandar);
    let el = $('#pdp-lx');
    if (!base || onePiece || !(single > 0) || (!isSun && !(prog > 0))) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('p'); el.className = 'pdp-lx'; el.id = 'pdp-lx'; $('.pdp-price').insertAdjacentElement('afterend', el); }
    el.innerHTML = fill(esc(T(isSun ? 'prod.lx.sunTint' : 'prod.lx.opt')), { single: `<b>${CAT.price(base + single)}</b>`, prog: `<b>${CAT.price(base + prog)}</b>` });
  }
  // 12/22: a frame whose material key is «other» shows the supplier's own word («Plastic», «SPX+») when the Central wrote it in the
  // page's data; read once, before anything is repainted. lib/optica/paginas.py writes the same row.
  const madeOf = (() => {
    if (frame.mat !== 'other') return '';
    try { const d = JSON.parse(document.getElementById('pdp-jsonld').textContent), o = d.hasVariant ? d.hasVariant[0] : d; return o.sku === frame.id && typeof o.material === 'string' ? o.material : ''; } catch (e) { return ''; }
  })();
  const h1Color = !!document.querySelector('#pdp-name .pdp-name__color');   // PASO 17: read once, before the first render
  function renderBuy() {
    // 12/19 PASO 17: the frame's colour inside the H1, on its own line, when the Central wrote it there ({{ssr:namecolor}}):
    // a page written before keeps its H1 as it was (no half-styled colour while the pages are rewritten)
    const nameColor = h1Color ? CAT.colorName(frame) : '';
    $('#pdp-name').innerHTML = esc(name) + (nameColor ? ` <span class="pdp-name__color">${esc(nameColor)}</span>` : '');
    const head = { name, color: CAT.colorName(frame), cc, kind: T(isSun ? 'prod.kindSun' : 'prod.kind'), price: CAT.price(frame.p), size: twin };
    // a frame with a twin (same model and colour, another size) says its size in the title: the Central decides (pdp-data.twin)
    document.title = fill(T(twin ? 'prod.metaTwin' : 'prod.meta'), head).replace(/\s{2,}/g, ' ');
    setHead('meta[property="og:title"]', 'content', document.title);
    const metaDesc = fill(T(twin && T('prod.descTwin') !== 'prod.descTwin' ? 'prod.descTwin' : 'prod.desc'), head).replace(/\s{2,}/g, ' ');       // 12/16: the twin's size too, as the Central writes it
    setHead('meta[name="description"]', 'content', metaDesc);
    setHead('meta[property="og:description"]', 'content', metaDesc);
    // kicker: the brand (a link to its page when the Central says it exists: own.brand), who it is for and the material when it is
    // known ("Gucci · Women · Acetate", "Gucci · Sunglasses"): the same line the Central writes (lib/optica/paginas.py → _kicker)
    const who = isSun ? T('prod.kickerSun') : T('gender.' + (['men', 'women', 'kids', 'unisex'].includes(frame.g) ? frame.g : 'unisex'));
    const brandPage = detailLink('prod.d.brand');
    $('#pdp-kicker').innerHTML = [brandPage ? `<a href="${esc(brandPage)}">${esc(frame.b)}</a>` : esc(frame.b), esc(who),
      frame.mat === 'other' ? '' : esc(T('mat.' + frame.mat))].filter(Boolean).join(' · ');
    $('#pdp-price-v').textContent = CAT.price(frame.p);
    paintWas();
    paintLx();
    $('#pdp-color-name').textContent = `${CAT.colorName(frame)} · ${cc}`;
    $('#pdp-swatches').innerHTML = sibs().map((s, i) =>
      `<a role="radio" aria-checked="${s.self}" tabindex="${i === 0 ? 0 : -1}" href="${esc(CAT.url({ id: s.id, b: frame.b, n: frame.n, cc: s.cc }))}" style="--c:${CAT.colorHex(s.col)}" aria-label="${esc(sibName(s))}" data-sku="${esc(s.id)}"${s.self ? ' aria-current="page"' : ''}></a>`).join('');
    $('#pdp-size').innerHTML = `<span class="pdp-size-band">${esc(T('band.' + frame.size.band))}</span><span aria-hidden="true">·</span><b class="pdp-size-mm">${mm()}</b>`;
    const stock = $('#pdp-stock');
    // 12/19 PASO 12: «In stock · Ships in 1–2 business days» with this frame's days (`hd`), the same line the Central writes
    stock.textContent = inStock && T('prod.stockShip') !== 'prod.stockShip' ? fill(T('prod.stockShip'), prepDays(frame)) : T(inStock ? 'prod.stock' : 'prod.soo');
    stock.classList.toggle('is-out', !inStock);
    cta.disabled = !inStock; $('#cfg-add').disabled = !inStock;
    $('#pdp-details').innerHTML = [
      ['prod.d.brand', frame.b], ['prod.d.model', model], ['prod.d.colorCode', cc], ['prod.d.color', CAT.colorName(frame)], ['prod.d.lens', CAT.lensName(frame)],
      ['prod.d.material', madeOf || T('mat.' + frame.mat)], ['prod.d.shape', T(window.HOE_SHAPE_LABEL[frame.sh] || 'shape.rect')], ['prod.d.rim', T('rim.' + frame.rim)],
      ['prod.d.size', `${sizeLine()} · ${frame.size.total} mm`], ['prod.d.incl', T('prod.d.inclText')],
      ...(T('prod.d.prepText') === 'prod.d.prepText' ? [] : [['prod.d.prep', fill(T('prod.d.prepText'), prepDays(frame))]]),   // 12/19 PASO 12: when THIS frame ships
      ...(onePiece || T('prod.d.rxText') === 'prod.d.rxText' ? [] : [['prod.d.rx', T('prod.d.rxText')]]),   // 12/19 PASO 12b: with prescription, 10–15 in the lab + 2–7 transit
      ...(T('prod.d.ship') === 'prod.d.ship' ? [] : [['prod.d.ship', T('prod.d.shipText')]]),   // a dictionary from before 12/17 does not have it
    // the brand links to its page (<brand>-eyeglasses.html) and the shape, material, rim and colour to their style pages
    // (round-glasses.html…) when this static page says which ones exist (own.brand, own.styles: the Central decides)
    ].map(([k, v]) => { const to = detailLink(k); return `<dt>${esc(T(k))}</dt><dd>${to ? `<a class="link-u" href="${esc(to)}">${esc(v)}</a>` : esc(v)}</dd>`; }).join('');
    // the frame's own paragraph on top of the list: written by the Central in both languages (own.about); here only the one of the language
    const about = $('#pdp-about');
    if (about && own && own.about) about.textContent = own.about[L()] || own.about.en || '';
    renderJsonLd();
  }
  function renderJsonLd() {
    let el = document.getElementById('pdp-jsonld');
    if (!el) { el = document.createElement('script'); el.type = 'application/ld+json'; el.id = 'pdp-jsonld'; document.head.appendChild(el); }
    // one source per fact: shipping = what the site says (free in the USA, 2–7 business days with UPS: footer, cart, legal.html §6);
    // returns = legal.html §7 (unworn non-prescription frames, 30 days, by mail, the customer pays the return label)
    // in the language of the page: the texts come from the dictionary (prod.kind, prod.ld, prod.ldCc, mat.*)
    const color = CAT.colorName(frame);
    const kind = T(isSun ? 'prod.kindSun' : 'prod.kind');
    const size = `${frame.size.lens}-${frame.size.bridge}-${frame.size.temple}`;
    // 11/27: the gtin (UPC) is written only by the Central into the static page (lib/optica/paginas.py, config feed_gtin);
    // the catalogue does not carry it, so it is kept from the block already there, and only while it is the same frame
    // 12/19 PASO 17: the Central writes it in its exact property (gtin12 / gtin13…) and the supplier's material for the frames
    // whose key is mixed/other («Metal/Acetate»): neither is in the catalogue, so both are kept from the block already there
    const GTINS = ['gtin', 'gtin8', 'gtin12', 'gtin13', 'gtin14'];
    // 12/19 PASO 16: when the home page declares the store's shipping (#shipping) and returns (#returns) policies, the Central writes
    // only their @id in the offer (lib/optica/paginas.py, Molde.politicas): kept exactly as written; otherwise the full blocks below
    let gtinKey, gtin, oldMaterial, storeShip, storeReturns, rating, reviews;
    // 12/19 PASO 22: the opinions of real buyers (aggregateRating + review) are written only by the Central from real paid orders
    // (lib/optica/opiniones → paginas.py); the catalogue does not carry them, so they are kept from the block like the gtin
    try {
      const was = JSON.parse(el.textContent || '{}'), old = was.hasVariant ? was.hasVariant[0] : was;
      if (old.sku === frame.id) {
        gtinKey = GTINS.find(k => /^\d{8,14}$/.test(old[k] || ''));
        if (gtinKey) gtin = old[gtinKey];
        if (typeof old.material === 'string' && old.material) oldMaterial = old.material;
        const o = old.offers || {}, s = o.shippingDetails || {}, r = o.hasMerchantReturnPolicy || {};
        if (s.hasShippingService && s.hasShippingService['@id'] === SITE + '#shipping' && !s.deliveryTime) storeShip = s;
        if (r['@id'] === SITE + '#returns' && !r['@type']) storeReturns = r;
        if (old.aggregateRating && Array.isArray(old.review) && old.review.length) { rating = old.aggregateRating; reviews = old.review; }
      }
    } catch (e) { /* no block yet */ }
    const MATS = ['acetate', 'metal', 'titanium', 'tr90'];
    // PASO 17: who it is for, from the supplier's Gender (frame.g) like the Google feed: Male / Female / Unisex; «kids» says no
    // boy or girl, so only the age (Google's fixed 5–13); adults from 13 (lib/optica/paginas.py → _audiencia, the same)
    const GENDER_LD = { men: 'https://schema.org/Male', women: 'https://schema.org/Female', unisex: 'Unisex' };
    const audience = Object.assign({ '@type': 'PeopleAudience' }, GENDER_LD[frame.g] ? { suggestedGender: GENDER_LD[frame.g] } : {},
      frame.g === 'kids' ? { suggestedMinAge: 5, suggestedMaxAge: 13 } : { suggestedMinAge: 13 });
    // PASO 17: the Google product category by its taxonomy number (the feed's: 524 eyeglasses, 178 sunglasses) + the type as text
    const category = [{ '@type': 'CategoryCode', inCodeSet: 'https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt', codeValue: isSun ? '178' : '524' }, kind];
    const others = frame.m ? (frame.v || []) : [];
    const product = {
      '@type': 'Product',
      name: [name, color, cc, kind, twin].filter(Boolean).join(' '), sku: frame.id, mpn: [frame.n, frame.cc].filter(Boolean).join(' '), ...(gtin ? { [gtinKey]: gtin } : {}),
      brand: { '@type': 'Brand', name: frame.b }, category, color, material: MATS.includes(frame.mat) ? T('mat.' + frame.mat) : oldMaterial,
      size, inProductGroupWithID: others.length ? undefined : frame.m || undefined, audience,
      description: fill(T('prod.ld'), { brand: frame.b, model, kind: kind.toLowerCase(), color, cc: cc ? fill(T('prod.ldCc'), { cc }) : '', size }),
      image: photos, url, ...(rating ? { aggregateRating: rating, review: reviews } : {}),
      offers: {
        '@type': 'Offer', url, priceCurrency: 'USD', price: Number(frame.p) || 0,
        // PASO 17: the regular price struck through (listPrice(): frame.lp only when above the price charged) = the same numbers
        // the page paints, the Google feed declares (price = lp, sale_price = p) and the cart shows
        ...(listPrice() ? { priceSpecification: { '@type': 'UnitPriceSpecification', priceType: 'https://schema.org/StrikethroughPrice', price: listPrice(), priceCurrency: 'USD' } } : {}),
        availability: 'https://schema.org/' + (inStock ? 'InStock' : 'OutOfStock'), itemCondition: 'https://schema.org/NewCondition',
        seller: { '@type': 'Organization', name: 'House of Eyeglasses' },
        shippingDetails: storeShip || {
          '@type': 'OfferShippingDetails',
          shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'USD' },
          shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'US' },
          // handling = THIS frame's (`hd`, the same days the Google feed declares in min/max_handling_time); transit = the shipping
          // policy declared in Merchant Center (2–7 business days, UPS; 12/19 Paso 12b): if it changes there, it changes here and in the Central (lib/optica/paginas.py)
          deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: { '@type': 'QuantitativeValue', minValue: prepDays(frame).min, maxValue: prepDays(frame).max, unitCode: 'DAY' },
            transitTime: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 7, unitCode: 'DAY' } },
        },
        hasMerchantReturnPolicy: storeReturns || {
          '@type': 'MerchantReturnPolicy', applicableCountry: 'US', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
          merchantReturnDays: 30, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
          merchantReturnLink: SITE + 'legal.html#returns',
        },
      },
    };
    // a model with more colours is a ProductGroup: this colour in full, the others by their address (Google, «Product variants»,
    // multi-page website). The Central writes the same block (lib/optica/paginas.py → _ld_grupo)
    const codes = [frame, ...others].map(s => s.cc || '');
    el.textContent = JSON.stringify({ '@context': 'https://schema.org', ...(others.length ? {
      '@type': 'ProductGroup', productGroupID: frame.m, name, brand: product.brand,
      variesBy: ['color', ...(new Set(codes).size < codes.length ? ['size'] : [])].map(p => 'https://schema.org/' + p),
      hasVariant: [product, ...others.map(s => ({ url: SITE + CAT.url({ id: s.id, b: frame.b, n: frame.n, cc: s.cc }) }))],
    } : product) });
  }
  const swatches = $('#pdp-swatches');
  swatches.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    const all = $$('a', swatches), i = all.indexOf(document.activeElement);
    const n = all[(Math.max(0, i) + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length];
    n.focus();
  });
  // hover previews the sibling's photo; leaving brings the chosen frame back
  swatches.addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a && fine.matches) previewSibling(a.dataset.sku); });
  swatches.addEventListener('pointerleave', () => { if (fine.matches) previewSibling(null); });
  swatches.addEventListener('focusin', e => { const a = e.target.closest('a'); if (a && a.matches(':focus-visible')) previewSibling(a.dataset.sku); });
  swatches.addEventListener('focusout', e => { if (!swatches.contains(e.relatedTarget)) previewSibling(null); });
  // the siblings' photos are fetched once the pointer reaches the swatches (one Image each)
  swatches.addEventListener('pointerenter', () => (frame.v || []).forEach(s => preload(sibSrc(s.id))), { once: true });

  // accordions: closing waits for the rows to shrink (css grid-template-rows)
  function accordion(selector, exclusive) {
    const pending = new Map();
    const stop = d => { const c = pending.get(d); if (c) { c(); pending.delete(d); } };
    document.addEventListener('click', e => {
      const sum = e.target.closest(`${selector} > summary`); if (!sum) return;
      const d = sum.parentElement;
      if (d.classList.contains('is-closing')) {   // re-opened mid-close: keep it, and still close the siblings
        e.preventDefault(); stop(d); d.classList.remove('is-closing');
        if (exclusive) $$(selector + '[open]').forEach(o => { if (o !== d) closeDet(o); });
        return;
      }
      if (!d.open) {   // opening: close the siblings
        if (exclusive) $$(selector + '[open]').forEach(o => { if (o !== d) closeDet(o); });
        return;        // the browser opens it
      }
      if (reduced.matches) return;
      e.preventDefault(); closeDet(d);
    });
    function closeDet(d) {
      if (!d.open) return;
      if (reduced.matches) { d.open = false; return; }
      stop(d);
      const finish = () => { stop(d); d.open = false; d.classList.remove('is-closing'); };
      const onEnd = ev => { if (ev.target === d && ev.propertyName === 'grid-template-rows') finish(); };
      const t = setTimeout(finish, 320);
      pending.set(d, () => { clearTimeout(t); d.removeEventListener('transitionend', onEnd); });
      d.classList.add('is-closing');
      d.addEventListener('transitionend', onEnd);
    }
    return { close: closeDet };
  }
  accordion('details.pdp-det', false);
  // 12/28 (Armando: «hazlo en el mismo orden que tienen ellos… las opciones de receta para subir al final, no al principio; quita el
  // zip code; PD también al final»). The steps, in this order on the page: #cfg-s2 prescription type · #cfg-s4 lens type · #cfg-s5
  // lens material · #cfg-s3 prescription + PD, and under them #cfg-foot with «Add to cart». A page built before this (the fixed
  // product pages) brings the old order (use · prescription · lenses, the button inside the lenses): it is put in the new one here,
  // before the accordion takes the steps.
  {
    const form = document.getElementById('cfg-form'), s3 = document.getElementById('cfg-s3'), s4 = document.getElementById('cfg-s4');
    if (form && s3 && s4) {
      if (!document.getElementById('cfg-s5')) {
        const d = document.createElement('details'); d.className = 'cfg-step'; d.id = 'cfg-s5'; d.dataset.step = '5';
        d.innerHTML = '<summary><span class="cfg-n"></span><span class="cfg-step-t"></span><span class="cfg-sum" id="cfg-sum5"></span><span class="cfg-edit" data-i18n="cfg.edit"></span></summary><div class="cfg-body" id="cfg-body5"></div>';
        s4.after(d);
      }
      const s5 = document.getElementById('cfg-s5');
      if (s5.nextElementSibling !== s3) s5.after(s3);
      let foot = document.getElementById('cfg-foot');
      if (!foot) { foot = document.createElement('div'); foot.id = 'cfg-foot'; foot.className = 'cfg-foot'; foot.hidden = true; foot.innerHTML = '<p class="cfg-incl" id="cfg-foot-note" hidden></p>'; form.append(foot); }
      const add = document.getElementById('cfg-add');
      if (add && add.parentElement !== foot) {
        const in4 = add.parentElement;
        foot.append(add);
        if (in4 && !in4.querySelector('[data-next="4"]')) in4.insertAdjacentHTML('beforeend', '<button type="button" class="btn btn-gold cfg-next" data-next="4"><span data-i18n="cfg.next"></span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11.5 5.5 16 10l-4.5 4.5"/></svg></button>');
      }
    }
  }
  const steps = accordion('details.cfg-step', true);

  /* =========================================================
     Configurator: 3 steps
     ========================================================= */
  const cfg = $('#cfg');
  const cta = $('#pdp-cta');
  // 12/28: FOUR visible steps, in the order they are asked: 2 prescription type · 4 lens type · 5 lens material · 3 prescription + PD
  // (the numbers on screen are 1–4, VIS). No ZIP code any more. «Non-prescription» has nothing else to choose: the other three steps
  // hide and «Add to cart» shows right under the first one (syncFlow).
  const STEPS = [2, 4, 5, 3];
  const VIS = n => STEPS.indexOf(n) + 1;
  const nextOf = n => STEPS[STEPS.indexOf(n) + 1] || 0;
  const STEP_T = { 2: 'cfg.step1', 4: 'cfg.stepType', 5: 'cfg.stepMat', 3: 'cfg.step2' };
  const stepEl = n => $('#cfg-s' + n);
  const bodyEl = n => $('#cfg-body' + n);
  const price = o => (o && o.price != null ? `<span class="price">+ ${CAT.price(o.price)}</span>` : '');   // lens options carry no surcharge today (js/data/lenses.js price: null): the frame price includes them
  const opt = (type, name, o, checked, rec, demo) => `<label class="cfg-opt${type === 'checkbox' ? ' is-check' : ''}" data-press${demo ? ` data-demo="${demo}"` : ''}>
      <input type="${type}" name="${name}" value="${o.id}"${checked ? ' checked' : ''}>
      <span class="dot"></span>
      <span class="txt"><b>${loc(o).name}</b>${rec ? `<span class="rec">${T('cfg.rec')}</span>` : ''}${o.desc ? `<small class="cfg-opt-d">${loc(o).text}</small>${o.withFor ? `<small class="cfg-opt-d cfg-opt-for">${loc(o).for}</small>` : ''}` : ''}</span>
      ${price(o)}
    </label>`;
  const nextBtn = n => `<button type="button" class="btn btn-gold cfg-next" data-next="${n}"><span data-i18n="cfg.next">${T('cfg.next')}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11.5 5.5 16 10l-4.5 4.5"/></svg></button>`;
  const errBox = n => `<div class="rxf-errs" id="cfg-errs${n}" hidden></div>`;

  // ---- the eye doctor: asked in no state today (js/data/rx-states.js keeps none strict). The ZIP code that decided it is no longer asked (12/28) ----
  const RXS = window.hoeRxStates || { stateOf: () => null, nameOf: c => String(c), strict: () => true, codes: () => [], has: () => false };
  const stName = c => RXS.nameOf(c, L());
  const needsDoctor = () => !!state.st && RXS.strict(state.st) && (state.use === 'single' || state.use === 'progressive' || state.use === 'office');
  function renderZip() { const s1 = stepEl(1); if (s1) { s1.hidden = true; const b = bodyEl(1); if (b) b.innerHTML = ''; } }   // 12/28: no ZIP code is asked; a page built before still carries that empty first step, hidden

  // piezaPrices: manifest.lentes.piezas = { id: price } for the lens type, material and coatings (published by the Central; the Worker charges the same)
  let piezaPrices = {};
  const piezaPrecio = id => (Number(piezaPrices[id]) > 0 ? Number(piezaPrices[id]) : null);   // null = included (no "+ $" label)

  // ---- step «prescription type» (the use): picking one moves on to the lens type; «non-prescription» goes straight to «Add to cart» ----
  // each use explains itself (what it is, who it is for); non-prescription needs no explanation. 12/28 (Armando: «¿por qué non-prescription
  // sigue siendo mi última opción?»): «Non-prescription» goes FIRST — it is what most people buy — then the lenses with a prescription.
  const USES = () => { const l = OPTS.uses.filter(u => (onePiece ? u.id === 'non-rx' : !(isSun && u.id === 'office'))); return [...l.filter(u => u.id === 'non-rx'), ...l.filter(u => u.id !== 'non-rx')]; };
  function renderUse() {
    bodyEl(2).innerHTML = `<div class="cfg-body-in"><div class="cfg-opts">${USES().map(u => opt('radio', 'use', u.id === 'non-rx' ? u : Object.assign({}, u, { desc: true, withFor: true, price: piezaPrecio(u.id) }), u.id === state.use)).join('')}</div>${errBox(2)}</div>`;
  }
  bodyEl(2).addEventListener('click', e => {
    const r = e.target.closest('input[name="use"]'); if (!r) return;
    if (state.use !== r.value) { state.use = r.value; state.material = null; renderRx(); renderLens(); }
    state.done[2] = true; showErrs(2, []);
    renderBar(); syncFlow();
    if (noRx()) { const f = $('#cfg-foot'); if (f) setTimeout(() => f.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'auto' : 'smooth' }), 80); }   // nothing else to choose: «Add to cart» is right under it
    else openStep(nextOf(2));
  });

  // ---- step 3: prescription ----
  const selOpt = (v, label, sel) => `<option value="${v}"${sel ? ' selected' : ''}>${label}</option>`;
  function powerOptions(max, cur) {
    let plus = '', minus = '';
    for (let n = max * 4; n >= 1; n--) { const v = (n / 4).toFixed(2); plus += selOpt(v, '+' + v, cur === v); }
    for (let n = 1; n <= max * 4; n++) { const v = (-n / 4).toFixed(2); minus += selOpt(v, MINUS + (n / 4).toFixed(2), cur === v); }
    return `<optgroup label="+">${plus}</optgroup>${selOpt('0.00', '0.00', cur === '0.00' || !cur)}<optgroup label="${MINUS}">${minus}</optgroup>`;
  }
  function addOptions(cur) {
    let h = selOpt('', '—', !cur);
    for (let v = 0.25; v <= 3.5 + 1e-9; v += 0.25) { const s = v.toFixed(2); h += selOpt(s, '+' + s, cur === s); }
    return h;
  }
  const eyeRow = e => {
    const r = state.rx[e];
    const axisOn = Number(r.cyl) !== 0;
    return `<div class="rxf-eye">
      <p class="rxf-eye-h">${T('rx.' + e)}</p>
      <div class="rxf-fields">
        <div class="rx-field"><label for="rx-${e}-sph">${T('rx.sph')}</label><select class="rx-select" id="rx-${e}-sph" data-eye="${e}" data-f="sph">${powerOptions(20, r.sph)}</select></div>
        <div class="rx-field"><label for="rx-${e}-cyl">${T('rx.cyl')}</label><select class="rx-select" id="rx-${e}-cyl" data-eye="${e}" data-f="cyl">${powerOptions(10, r.cyl)}</select></div>
        <div class="rx-field"><label for="rx-${e}-axis">${T('rx.axis')}</label><input class="rx-input" id="rx-${e}-axis" data-eye="${e}" data-f="axis" type="text" inputmode="numeric" maxlength="3" autocomplete="off" value="${r.axis}" placeholder="${axisOn ? '1–180' : '—'}"${axisOn ? '' : ' disabled'}></div>
      </div>
    </div>`;
  };
  // PD: the visitor measures it (nobody measures it for them: the shop is online only). Two boxes, one per eye (from the nose to each pupil);
  // "I only have one number" keeps the single total. The "?" teaches how to measure it, with a mirror or with someone's help,
  // and links to the camera tool (pd.html); a PD filled in from it says so under the hint until the visitor types.
  const pdDate = at => { try { return new Date(Number(at)).toLocaleDateString(L() === 'es' ? 'es-US' : 'en-US', { month: 'short', day: 'numeric' }); } catch (e) { return ''; } };
  const pdNote = () => (!pdSaved ? '' : `<p class="rxf-pd-note" id="rx-pd-note">${esc(fill(T(pdSaved.src === 'camera' ? 'pdm.prod.noteCam' : 'pdm.prod.noteMan'), { date: pdDate(pdSaved.at) }))}</p>`);
  const pdBlock = () => {
    const pd = state.rx.pd, one = pd.kind === 'one';
    const box = (id, key, label, ph) => `<div class="rx-field rxf-pd-f"><label for="${id}">${label}</label><span class="rxf-pd-mm"><input class="rx-input rxf-pd-in" id="${id}" data-pd="${key}" type="text" inputmode="decimal" maxlength="4" autocomplete="off" placeholder="${ph}" value="${esc(pd[key])}"><span aria-hidden="true">mm</span></span></div>`;
    return `<div class="rxf-pd" role="group" aria-labelledby="rx-pd-lbl">
        <span class="rxf-pd-lbl" id="rx-pd-lbl">${T('rx.pd')}<button type="button" class="pd-help" id="pd-help" aria-label="${T('pd.helpAria')}" aria-expanded="false" aria-controls="pd-pop"><span aria-hidden="true">?</span></button></span>
        <p class="rxf-pd-hint">${T('rx.pdHint')}</p>${pdNote()}${camBtn()}
        <div class="rxf-pd-vals" id="rx-pd-vals">
          <div class="rxf-pd-row">${one ? box('rx-pd', 'total', T('rx.pdTotal'), '63') : box('rx-pd-od', 'od', T('rx.pdRight'), '31.5') + box('rx-pd-os', 'os', T('rx.pdLeft'), '31.5')}</div>
          <button type="button" class="link-u rxf-pd-switch" id="pd-switch">${T(one ? 'rx.pdTwoLink' : 'rx.pdOneLink')}</button>
        </div>
      </div>`;
  };
  // the eye doctor, only where the state asks us to verify the prescription with them (js/data/rx-states.js)
  const docBlock = () => !needsDoctor() ? '' : `<div class="rxf-doc">
      <p class="rxf-eye-h">${T('rx.docTitle')}</p>
      <p class="rxf-doc-why">${fill(T('rx.docWhy'), { state: stName(state.st) })}</p>
      <div class="rxf-doc-f">
        <div class="rx-field"><label for="rx-doc-name">${T('rx.docName')}</label><input class="rx-input" id="rx-doc-name" data-doc="name" type="text" maxlength="40" autocomplete="off" value="${esc(state.rx.doc.name)}"></div>
        <div class="rx-field"><label for="rx-doc-phone">${T('rx.docPhone')}</label><input class="rx-input" id="rx-doc-phone" data-doc="phone" type="tel" inputmode="tel" maxlength="16" autocomplete="off" value="${esc(state.rx.doc.phone)}"></div>
      </div>
    </div>`;
  // ---- uploaded prescription (photo or PDF) instead of typing it: the Worker keeps it, the Central downloads it (lib/optica/recetas) ----
  let rxUp = false;                                    // the Worker's /config said rx:true (an upload store is there)
  let upBusy = false, upErr = '', upThumb = '';        // the thumbnail is an object URL, only for this visit
  let modeTouched = !!(editing && editing.rx && editing.rx.path === 'upload');
  const uploading = () => rxUp && state.rx.path === 'upload';
  // a state that asks for the doctor starts on "Upload" (a copy of the prescription is the proof); elsewhere on typing; the visitor can switch
  const autoMode = () => { if (!modeTouched && rxUp) state.rx.path = needsDoctor() ? 'upload' : 'now'; };
  const modeBlock = () => !rxUp ? '' : `<div class="rxf-mode" role="radiogroup" aria-label="${T('rx.modeAria')}">
        <label class="rxf-pd-opt" data-press><input type="radio" name="rxmode" value="now"${uploading() ? '' : ' checked'}><span class="dot"></span><span>${T('rx.modeType')}</span></label>
        <label class="rxf-pd-opt" data-press><input type="radio" name="rxmode" value="upload"${uploading() ? ' checked' : ''}><span class="dot"></span><span>${T('rx.modeUpload')}</span></label>
      </div>
      <p class="rxf-mode-note">${fill(T(needsDoctor() ? 'rx.modeStrict' : 'rx.modeOpen'), { state: stName(state.st) })}</p>`;
  const fmtSize = n => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
  const UP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/></svg>';
  const upBlock = () => {
    const f = state.rx.file;
    const body = upBusy ? `<p class="rxf-up-busy" role="status">${T('rx.upBusy')}</p>`
      : f && f.id ? `<div class="rxf-up-file">${upThumb ? `<img class="rxf-up-thumb" src="${upThumb}" alt="">` : `<span class="rxf-up-icon" aria-hidden="true">${f.type === 'application/pdf' ? 'PDF' : 'IMG'}</span>`}
          <span class="rxf-up-meta"><b>${esc(f.name || 'receta')}</b><span>${f.size ? fmtSize(f.size) + ' · ' : ''}${T('rx.upOk')}</span></span>
          <button type="button" class="link-u rxf-up-x" id="rx-up-x">${T('rx.upRemove')}</button></div>`
      : `<button type="button" class="btn rxf-up-btn" id="rx-up-btn">${UP_ICON}<span>${T('rx.upBtn')}</span></button><p class="rxf-up-hint">${T('rx.upHint')}</p>`;
    return `<div class="rxf-up${f && f.id ? ' has-file' : ''}" id="rx-up">${body}${upErr ? `<p class="rxf-up-err" role="alert">${esc(upErr)}</p>` : ''}<input type="file" id="rx-file" accept="image/*,application/pdf,.pdf,.heic,.heif" hidden></div>`;
  };
  // a phone photo is 3–8 MB: big JPG/PNG/WebP photos go as a JPEG of 2400 px at most (still sharp for the optician); PDF and HEIC go as they are
  async function shrink(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size <= 1.5 * 1048576 || !window.createImageBitmap) return file;
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
      return blob && blob.size < file.size ? new File([blob], (file.name || 'receta').replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
    } catch (e) { return file; }
  }
  const UP_ERR = { tipo: 'rx.upErrType', vacio: 'rx.upErrType', grande: 'rx.upErrBig', muchas: 'rx.upErrMany', sin_almacen: 'rx.upErrOff' };
  async function upload(file) {
    if (!file || upBusy || !window.hoeCart) return;
    upErr = '';
    if (file.size > 25 * 1048576) { upErr = T('rx.upErrBig'); renderRx(); return; }
    upBusy = true; renderRx();
    try {
      const f = await shrink(file);
      if (f.size > 6 * 1048576) throw Object.assign(new Error('big'), { code: 'grande' });
      const ctl = typeof AbortController === 'function' ? new AbortController() : null;
      const t = setTimeout(() => ctl && ctl.abort(), 60000);
      const r = await fetch(window.hoeCart.API + '/rx?n=' + encodeURIComponent(String(f.name || 'receta').slice(0, 60)),
        { method: 'POST', body: f, headers: { 'Content-Type': f.type || 'application/octet-stream' }, mode: 'cors', credentials: 'omit', signal: ctl ? ctl.signal : undefined });
      clearTimeout(t);
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.id) throw Object.assign(new Error('up'), { code: d.error });
      if (upThumb) URL.revokeObjectURL(upThumb);
      upThumb = /^image\/(jpeg|png|webp)$/.test(d.type) ? URL.createObjectURL(f) : '';
      state.rx.file = { id: d.id, name: d.name, type: d.type, size: d.size, at: Date.now() };
      showErrs(3, []);
    } catch (e) {
      upErr = T(UP_ERR[e && e.code] || 'rx.upErrNet');
    }
    upBusy = false; renderRx();
    const back = $('#rx-up-x') || $('#rx-up-btn'); if (back) back.focus({ preventScroll: true });
  }
  if (window.hoeCart && window.hoeCart.config) window.hoeCart.config().then(c => {
    rxUp = !!(c && c.rx);
    if (!rxUp && state.rx.path === 'upload') state.rx.path = 'now';
    renderRx(); renderLens();
  });

  function renderRx() {
    const rx = state.rx;
    let inner = '';
    if (state.use === 'non-rx') {
      inner = `<p class="rxf-none">${T('rx.none')}</p>`;
    } else {
      autoMode();
      const up = uploading();
      inner = `${modeBlock()}
        ${up ? upBlock() : `${eyeRow('od')}${eyeRow('os')}
        ${(state.use === 'progressive' || state.use === 'office') ? `<div class="rx-field rxf-one"><label for="rx-add">${T('rx.add')}</label><select class="rx-select" id="rx-add">${addOptions(rx.add)}</select></div>` : ''}`}
        ${pdBlock()}
        ${up ? '' : docBlock()}
        <label class="rxf-confirm" data-press><input type="checkbox" id="rx-confirm"${rx.confirm ? ' checked' : ''}><span class="dot"></span><span>${T('rx.confirm')}</span></label>
        <p class="rxf-help"><a class="link-u" href="receta.html">${T('rx.howTo')}</a></p>`;
    }
    bodyEl(3).innerHTML = `<div class="cfg-body-in">${inner}${errBox(3)}</div>`;
  }
  const num = v => Number(String(v == null ? '' : v).replace(',', '.'));
  const fmtMm = n => String(Math.round(n * 10) / 10);
  function validateRx() {
    const rx = state.rx, errs = [];
    if (state.use === 'non-rx') return errs;
    const up = uploading();
    if (up) { if (!(rx.file && rx.file.id)) errs.push(T('rx.errUpload')); }
    else {
      ['od', 'os'].forEach(e => { const r = rx[e]; if (Number(r.cyl) !== 0 && !(/^\d{1,3}$/.test(r.axis) && Number(r.axis) >= 1 && Number(r.axis) <= 180)) errs.push(fill(T('rx.errAxis'), { eye: T('rx.' + e) })); });
      if ((state.use === 'progressive' || state.use === 'office') && !rx.add) errs.push(T('rx.errAdd'));
    }
    if (rx.pd.kind === 'one') { const v = num(rx.pd.total); if (!(v >= 40 && v <= 80)) errs.push(T('rx.errPd')); }
    else { const a = num(rx.pd.od), b = num(rx.pd.os); if (!(a >= 20 && a <= 45 && b >= 20 && b <= 45 && a + b >= 40 && a + b <= 80)) errs.push(T('rx.errPd2')); }
    if (!up && needsDoctor()) {                 // an uploaded copy already is the proof; typed numbers need the doctor to verify them
      if (rx.doc.name.trim().length < 2) errs.push(T('rx.errDocName'));
      if (rx.doc.phone.replace(/\D/g, '').length < 10) errs.push(T('rx.errDocPhone'));
    }
    if (!rx.confirm) errs.push(T('rx.errConfirm'));
    return errs;
  }
  // what goes to the cart: only the PD that was chosen (two numbers → also their sum as `total`, so a reader that knows only the total still shows a PD), the doctor only where it is asked
  function rxForCart() {
    const rx = JSON.parse(JSON.stringify(state.rx));
    const pd = rx.pd;
    if (pd.kind === 'one') rx.pd = { mode: 'own', kind: 'one', total: String(pd.total).replace(',', '.') };
    else rx.pd = { mode: 'own', kind: 'two', od: String(pd.od).replace(',', '.'), os: String(pd.os).replace(',', '.'), total: fmtMm(num(pd.od) + num(pd.os)) };
    if (uploading() && rx.file && rx.file.id) return { path: 'upload', file: { id: rx.file.id, name: rx.file.name, type: rx.file.type, size: rx.file.size, ...(rx.file.at ? { at: rx.file.at } : {}) }, pd: rx.pd, confirm: rx.confirm };
    rx.path = 'now'; delete rx.file;
    if (!needsDoctor()) delete rx.doc; else { rx.doc.name = rx.doc.name.trim(); rx.doc.phone = rx.doc.phone.trim(); }
    return rx;
  }
  bodyEl(3).addEventListener('change', e => {
    const el = e.target, rx = state.rx;
    if (el.name === 'rxmode') { rx.path = el.value; modeTouched = true; upErr = ''; showErrs(3, []); renderRx(); renderLens(); const r = bodyEl(3).querySelector(`input[name="rxmode"][value="${el.value}"]`); if (r) r.focus({ preventScroll: true }); return; }
    if (el.id === 'rx-file') { const f = el.files && el.files[0]; el.value = ''; upload(f); return; }
    if (el.dataset.eye) {
      rx[el.dataset.eye][el.dataset.f] = el.value;
      if (el.dataset.f === 'cyl') { const ax = $(`#rx-${el.dataset.eye}-axis`); const on = Number(el.value) !== 0; ax.disabled = !on; ax.placeholder = on ? '1–180' : '—'; if (!on) { ax.value = ''; rx[el.dataset.eye].axis = ''; } }
      renderLens();
    }
    if (el.id === 'rx-add') rx.add = el.value;
    if (el.id === 'rx-confirm') rx.confirm = el.checked;
  });
  bodyEl(3).addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.f === 'axis') { const clean = el.value.replace(/\D/g, '').slice(0, 3); if (clean !== el.value) el.value = clean; state.rx[el.dataset.eye].axis = clean; }
    if (el.dataset.pd) {
      const clean = el.value.replace(/[^\d.,]/g, '').slice(0, 4); if (clean !== el.value) el.value = clean; state.rx.pd[el.dataset.pd] = clean;
      if (pdSaved) { pdSaved = null; const n = $('#rx-pd-note'); if (n) n.remove(); }   // typed by hand: no longer the measured one
    }
    if (el.dataset.doc) {
      const clean = el.dataset.doc === 'phone' ? el.value.replace(/[^\d+\-() ]/g, '').slice(0, 16) : el.value.slice(0, 40);
      if (clean !== el.value) el.value = clean;
      state.rx.doc[el.dataset.doc] = clean;
    }
  });
  bodyEl(3).addEventListener('click', e => {
    if (e.target.closest('#rx-up-btn')) { const i = $('#rx-file'); if (i) i.click(); return; }
    if (e.target.closest('#rx-up-x')) { state.rx.file = null; if (upThumb) { URL.revokeObjectURL(upThumb); upThumb = ''; } renderRx(); const b = $('#rx-up-btn'); if (b) b.focus({ preventScroll: true }); return; }
  });
  // drop a file on the upload area (desktop)
  bodyEl(3).addEventListener('dragover', e => { const z = e.target.closest && e.target.closest('#rx-up'); if (!z) return; e.preventDefault(); z.classList.add('is-over'); });
  bodyEl(3).addEventListener('dragleave', e => { const z = e.target.closest && e.target.closest('#rx-up'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('is-over'); });
  bodyEl(3).addEventListener('drop', e => { const z = e.target.closest && e.target.closest('#rx-up'); if (!z) return; e.preventDefault(); z.classList.remove('is-over'); upload(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]); });
  bodyEl(3).addEventListener('click', e => {
    if (!e.target.closest('#pd-switch')) return;
    const pd = state.rx.pd;
    if (pd.kind === 'one') pd.kind = 'two';
    else { pd.kind = 'one'; if (!pd.total && num(pd.od) && num(pd.os)) pd.total = fmtMm(num(pd.od) + num(pd.os)); }   // two numbers → their sum is the single PD
    renderRx();
    const f = $('#rx-pd-vals input'); if (f) f.focus({ preventScroll: true });
  });

  // ---- PD help: the small "?" opens a floating card (drawing + three steps) over the page, so nobody leaves the purchase to learn how to measure ----
  let pop = null, popBtn = null, popHide = 0;
  const popHTML = () => `<button class="pd-pop-x" type="button" aria-label="${T('pd.close')}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg></button>
    <p class="pd-pop-t" id="pd-pop-t">${T('pd.title')}</p>
    <svg class="pd-fig" viewBox="0 0 320 176" role="img" aria-label="${T('pd.figAria')}">
      <path class="pd-brow" d="M58 44c16-12 46-14 66-3M196 41c20-11 50-9 66 3"/>
      <path class="pd-eye" d="M62 78c14-22 50-22 64 0-14 20-50 20-64 0zM194 78c14-22 50-22 64 0-14 20-50 20-64 0z"/>
      <circle class="pd-iris" cx="94" cy="78" r="13"/><circle class="pd-iris" cx="226" cy="78" r="13"/>
      <circle class="pd-pupil" cx="94" cy="78" r="5"/><circle class="pd-pupil" cx="226" cy="78" r="5"/>
      <path class="pd-nose" d="M160 14v108"/>
      <path class="pd-guide" d="M94 92v38M226 92v38"/>
      <path class="pd-arrow" d="M160 112H98M106 107l-8 5 8 5M160 112h62M214 107l8 5-8 5"/>
      <text class="pd-lbl pd-lbl--gold" x="127" y="104" text-anchor="middle">${T('pd.l')} 31.5</text>
      <text class="pd-lbl pd-lbl--gold" x="193" y="104" text-anchor="middle">${T('pd.r')} 31.5</text>
      <text class="pd-lbl pd-lbl--dim" x="160" y="10" text-anchor="middle">${T('pd.nose')}</text>
      <rect class="pd-ruler" x="24" y="132" width="272" height="30" rx="2"/>
      <path class="pd-ticks" d="M34 132v8M42 132v8M50 132v8M58 132v14M66 132v8M74 132v8M82 132v8M90 132v8M98 132v14M106 132v8M114 132v8M122 132v8M130 132v8M138 132v14M146 132v8M154 132v8M162 132v8M170 132v8M178 132v14M186 132v8M194 132v8M202 132v8M210 132v8M218 132v14M226 132v8M234 132v8M242 132v8M250 132v8M258 132v14M266 132v8M274 132v8M282 132v8M290 132v8"/>
      <text class="pd-lbl pd-lbl--paper" x="288" y="156" text-anchor="end">mm</text>
    </svg>
    <ol class="pd-steps">
      <li>${T('pd.s1')}</li><li>${T('pd.s2')}</li><li>${T('pd.s3')}</li>
    </ol>
    <p class="pd-sum"><b>31.5 + 31.5 = 63 mm</b><span>${T('pd.sum')}</span></p>
    ${camLink()}<a class="link-u pd-more" href="receta.html#pd" target="_blank" rel="noopener">${T('pd.more')}</a>`;
  // the camera tool: pd.html?back=<this frame's page> brings the visitor back here (a page being edited from the cart keeps
  // its ?edit= only in this tab, so there the tool opens in a new one, without the way back)
  const pdHere = () => { const h = location.pathname.split('/').pop() || ''; return own && /^[A-Za-z0-9][A-Za-z0-9._-]*\.html$/.test(h) && h !== 'producto.html' ? h : ''; };
  const camHref = () => (editing || !pdHere() ? `href="pd.html"${editing ? ' target="_blank" rel="noopener"' : ''}` : `href="pd.html?back=${encodeURIComponent(pdHere())}"`);
  const camLink = () => (!has('pdm.prod.cam') ? '' : `<a class="link-u pd-cam" id="pd-cam" data-pd-cam ${camHref()}>${T('pdm.prod.cam')}</a>`);
  // 11/17: the same tool as a visible button right in the PD block (the "?" link stays for whoever opens it)
  const camBtn = () => (!has('pdm.prod.camBtn') ? '' : `<a class="rxf-pd-cam" data-pd-cam ${camHref()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/></svg><span>${T('pdm.prod.camBtn')}</span></a>`);
  document.addEventListener('click', e => {
    if (editing || !(e.target.closest && e.target.closest('[data-pd-cam]'))) return;
    try { sessionStorage.setItem('hoe-pd-draft', JSON.stringify({ sku: frame.id, t: Date.now(), use: state.use, rx: state.rx, material: state.material, tier: state.tier, extras: [...state.extras], sub: state.sub, done: state.done })); } catch (err) { /* the PD still comes back; only these choices are lost */ }
  });
  function placePop() {
    if (!pop || pop.hidden || !popBtn) return;
    const r = popBtn.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, m = 12;
    pop.style.maxWidth = Math.min(360, vw - 2 * m) + 'px';
    const w = pop.offsetWidth, h = pop.offsetHeight;
    const left = Math.max(m, Math.min(r.left + r.width / 2 - w / 2, vw - w - m));
    let top = r.bottom + 10;
    const above = top + h > vh - m && r.top - h - 10 >= m;
    if (above) top = r.top - h - 10; else if (top + h > vh - m) top = Math.max(m, vh - h - m);   // no room below: above the "?"
    pop.classList.toggle('is-above', above);
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
    pop.style.setProperty('--pd-arrow', Math.max(14, Math.min(w - 14, r.left + r.width / 2 - left)) + 'px');
  }
  function showPop(btn, focusIn) {
    clearTimeout(popHide);
    if (!pop) {
      pop = document.createElement('div'); pop.className = 'pd-pop'; pop.id = 'pd-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-labelledby', 'pd-pop-t'); pop.hidden = true;
      document.body.appendChild(pop);
      pop.addEventListener('pointerenter', () => clearTimeout(popHide));
      pop.addEventListener('pointerleave', () => { if (fine.matches) schedHide(); });
      pop.addEventListener('click', e => { if (e.target.closest('.pd-pop-x')) hidePop(true); });
    }
    popBtn = btn;
    pop.innerHTML = popHTML();
    pop.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    placePop();
    if (focusIn) pop.querySelector('.pd-pop-x').focus({ preventScroll: true });
  }
  function hidePop(refocus) {
    clearTimeout(popHide);
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    const b = popBtn; if (b) { b.setAttribute('aria-expanded', 'false'); if (refocus && document.contains(b)) b.focus({ preventScroll: true }); }
  }
  const schedHide = () => { clearTimeout(popHide); popHide = setTimeout(() => hidePop(false), 180); };
  bodyEl(3).addEventListener('pointerover', e => { const b = e.target.closest('#pd-help'); if (b && fine.matches) showPop(b, false); });
  bodyEl(3).addEventListener('pointerout', e => { const b = e.target.closest('#pd-help'); if (b && fine.matches && !(e.relatedTarget && b.contains(e.relatedTarget))) schedHide(); });
  bodyEl(3).addEventListener('click', e => {
    const b = e.target.closest('#pd-help'); if (!b) return;
    if (pop && !pop.hidden && b.getAttribute('aria-expanded') === 'true' && !fine.matches) { hidePop(false); return; }
    if (pop && !pop.hidden && fine.matches && e.detail === 0) { hidePop(true); return; }   // keyboard: Enter/Space toggles
    showPop(b, e.detail === 0);                                                             // keyboard open moves focus into the card (× and the link are reachable)
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop && !pop.hidden) hidePop(true); });
  document.addEventListener('pointerdown', e => { if (pop && !pop.hidden && !pop.contains(e.target) && !(e.target.closest && e.target.closest('#pd-help'))) hidePop(false); });
  window.addEventListener('scroll', () => { if (pop && !pop.hidden) placePop(); }, { passive: true });
  window.addEventListener('resize', () => { if (pop && !pop.hidden) placePop(); });
  document.addEventListener('hoe:lang', () => { if (pop && !pop.hidden) { pop.innerHTML = popHTML(); placePop(); } });

  // ---- step 4: lenses (material + extras in one list) + the sample lens ----
  const maxPower = () => {
    if (state.use === 'non-rx' || uploading()) return null;      // uploaded: the optician reads the power from the file
    return Math.max(...['od', 'os'].map(e => Math.abs(Number(state.rx[e].sph) || 0) + Math.abs(Number(state.rx[e].cyl) || 0)));
  };
  const MATERIALS = () => {
    const ids = ['poly-159', 'index-167', 'index-174'];   // polycarbonate first (impact-resistant), then high index by prescription
    return ids.map(id => OPTS.materials.find(m => m.id === id)).filter(Boolean);
  };
  // a sunglass: what makes it a sun lens first (polarized · sun tint · light-responsive), and no anti-reflective (12/28, Armando: «en gafas de sol quita el antireflectivo»)
  const EXTRAS = () => (isSun ? ['polarized', 'tint', 'light-responsive', 'scratch', 'blue-light'] : ['anti-reflective', 'scratch', 'blue-light', 'light-responsive', 'polarized', 'tint'])
    .filter(id => !OFFERED_NOT.includes(id)).map(id => OPTS.coatings.find(c => c.id === id)).filter(Boolean);
  // under a marked extra that asks for more (SUBS): its choices, nothing marked beforehand
  const subBlock = id => (!SUBS[id] ? '' : `<div class="cfg-sub" data-sub="${id}"${state.extras.has(id) ? '' : ' hidden'}>` + SUBS[id].map(g =>
    (g.ids.length === 1 ? `<div class="cfg-sub-g"><span class="cfg-sub-l">${T(g.label)}</span><span class="cfg-sub-one">${choiceName(g.ids[0])}</span></div>`
      : `<div class="cfg-sub-g" role="radiogroup" aria-label="${T(g.label)}"><span class="cfg-sub-l">${T(g.label)}</span>` + g.ids.map(x =>
        `<label class="rxf-pd-opt" data-press><input type="radio" name="sub-${id}-${g.key}" value="${x}"${state.sub[id + '.' + g.key] === x ? ' checked' : ''}><span class="dot"></span><span>${choiceName(x)}</span></label>`).join('') + `</div>`)).join('') + `</div>`);
  const subMissing = () => (noRx() ? [] : Object.keys(SUBS).filter(id => state.extras.has(id)).flatMap(id => SUBS[id].filter(g => !subVal(id, g)).map(g => fill(T(g.err), { x: loc(OPTS.coatings.find(c => c.id === id)).name }))));
  // 12/29 (Armando): sunglasses with a prescription always get a lens with colour: one of the three (polarized, sun tint, light-responsive) is required
  const sunMissing = () => (isSun && !noRx() && !TRIO.some(x => state.extras.has(x)) ? [T('cfg.sunPick')] : []);
  const lensMissing = () => [...sunMissing(), ...subMissing()];
  const coatingsOut = () => [...LOCKED, ...[...state.extras].flatMap(id => [id, ...(SUBS[id] || []).map(g => subVal(id, g)).filter(Boolean)])];
  const DEMO_OF = { 'light-responsive': 'sun', 'blue-light': 'blue', 'anti-reflective': 'ar', polarized: 'sun', tint: 'sun' };
  const recommended = () => {
    const mats = MATERIALS();
    if (isKids) return mats.find(m => m.impact) || mats[0];
    const p = maxPower();
    if (p == null) return mats[0];
    return mats.find(m => p <= m.maxPower) || mats[mats.length - 1];
  };
  const opts4 = $('#cfg-opts4');
  // progressive tiers: their price comes from the Central (manifest.lentes.progressive); without it the group is not shown
  let tierPrices = null;
  CAT.manifest().then(m => { tierPrices = (m && m.lentes && m.lentes.progressive) || null; piezaPrices = (m && m.lentes && (m.lentes.piezas || m.lentes.extras)) || {}; lxNums = { single: piezaPrecio('single'), sun: piezaPrecio('single') && piezaPrecio('tint') ? piezaPrecio('single') + piezaPrecio('tint') : 0, estandar: tierPrices && Number(tierPrices.estandar) }; renderUse(); renderLens(); renderBar(); paintLx(); });
  const showTiers = () => state.use === 'progressive' && !!tierPrices && (OPTS.tiers || []).some(t => Number(tierPrices[t.id]) > 0);
  const noRx = () => state.use === 'non-rx';       // «Sin graduación» = el armazón tal cual, con sus lentes de muestra: todo incluido, nada que elegir ni cobrar
  const extrasPrice = () => noRx() || !state.use ? 0 : [state.use, state.material, ...state.extras].reduce((s, id) => s + (piezaPrecio(id) || 0), 0);
  const lensPrice = () => (showTiers() ? Number(tierPrices[state.tier]) || 0 : 0) + extrasPrice();
  const totalPrice = () => (Number(frame.p) || 0) + lensPrice();
  const tierName = () => { const t = (OPTS.tiers || []).find(x => x.id === state.tier); return t ? loc(t).name : ''; };
  function renderLens() {
    const body5 = bodyEl(5);
    if (noRx()) {                                   // nothing to choose: the two lens steps are hidden (syncFlow) and stay empty
      opts4.innerHTML = ''; if (body5) body5.innerHTML = '';
      $('#cfg-add > span').textContent = T('cfg.addToCart');
      demoRest(); syncFlow();
      return;
    }
    // an older cart line (before 11/18) could carry both halves of an exclusive pair: keep the first (light-responsive)
    for (const [a, b] of EXCLUSIVE) if (state.extras.has(a) && state.extras.has(b)) state.extras.delete(b);
    for (const x of offIds()) state.extras.delete(x);
    const mats = MATERIALS(), rec = recommended();
    if (!state.material || !mats.some(m => m.id === state.material)) state.material = rec.id;
    if (!(OPTS.tiers || []).some(t => t.id === state.tier)) state.tier = 'estandar';
    const tiers = showTiers()
      ? `<p class="cfg-group">${T('cfg.tierTitle')}</p>` + OPTS.tiers.map(t => opt('radio', 'tier', Object.assign({}, t, { price: Number(tierPrices[t.id]) || 0, desc: true }), t.id === state.tier, false, 'progressive')).join('')
      : '';
    // step «lens type»: the progressive design (when it is one) and the treatments · step «lens material»: the material
    opts4.innerHTML = tiers + (tiers ? `<p class="cfg-group">${T('cfg.extraTitle')}</p>` : '')
      + EXTRAS().map(c => opt('checkbox', 'coat', Object.assign({}, c, { price: piezaPrecio(c.id), desc: true }), state.extras.has(c.id), false, DEMO_OF[c.id] || '') + subBlock(c.id)).join('')
      + `<p class="cfg-incl" id="cfg-excl" role="status" hidden></p>`;
    if (body5) body5.innerHTML = `<div class="cfg-body-in"><div class="cfg-opts" id="cfg-opts5">`
      + mats.map(m => opt('radio', 'material', Object.assign({}, m, { desc: true, withFor: true, price: piezaPrecio(m.id) }), m.id === state.material, rec.id === m.id)).join('')
      + `</div>${nextBtn(5)}</div>`;
    $('#cfg-add > span').textContent = T('cfg.addToCart');
    syncOff();
    demoRest(); syncFlow();
  }
  function syncOff() {
    const off = offIds();
    opts4.querySelectorAll('input[name="coat"]').forEach(i => { const o = off.includes(i.value); i.disabled = o; const row = i.closest('.cfg-opt'); if (row) row.classList.toggle('is-off', o); });
  }
  const onLens = e => {
    if (e.target.name === 'material') { state.material = e.target.value; renderBar(); }
    if (e.target.name === 'tier') { state.tier = e.target.value; renderBar(); }
    if ((e.target.name || '').startsWith('sub-')) { const [, id, key] = e.target.name.split('-'); state.sub[id + '.' + key] = e.target.value; showErrs(4, []); }
    if (e.target.name === 'coat') {
      const id = e.target.value, note = $('#cfg-excl');
      const subOf = (x, on) => { const blk = opts4.querySelector(`[data-sub="${x}"]`); if (blk) { blk.hidden = !on; if (!on) { blk.querySelectorAll('input').forEach(i => { i.checked = false; }); for (const g of SUBS[x] || []) delete state.sub[x + '.' + g.key]; } } };
      if (note) note.hidden = true;
      showErrs(4, []);
      subOf(id, e.target.checked);
      if (e.target.checked) {
        state.extras.add(id);
        // what it turns off leaves the lens if it was marked, and a line says why
        for (const other of offIds().filter(x => state.extras.has(x))) {
          state.extras.delete(other);
          const box = opts4.querySelector(`input[name="coat"][value="${other}"]`); if (box) box.checked = false;
          subOf(other, false);
          const c = (OPTS.coatings || []).find(x => x.id === other);
          if (note) { note.textContent = T(other === 'blue-light' ? 'cfg.exclBlue' : 'cfg.exclSun').replace('{x}', c ? loc(c).name : other); note.hidden = false; }
        }
      } else state.extras.delete(id);
      syncOff();
      renderBar();
    }
    renderSummaries();
    demoRest();
  };
  bodyEl(4).addEventListener('change', onLens);
  if (bodyEl(5)) bodyEl(5).addEventListener('change', onLens);

  // the sample lens: the partial (src/partials/lens_demo.html) or, until it lands, the same drawing built here
  const demoWrap = $('#cfg-demo');
  const DEMO_FALLBACK = `<figure class="lens-demo" data-mode="">
      <svg viewBox="0 0 220 180" role="img" aria-labelledby="demo-cap">
        <defs>
          <clipPath id="demo-clip"><path d="M18 62C18 34 44 22 110 22s92 12 92 40v46c0 34-30 50-92 50S18 142 18 108z"/></clipPath>
          <linearGradient id="demo-glass-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6ded2"/></linearGradient>
          <linearGradient id="demo-glare-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient>
          <linearGradient id="demo-prog-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b28834" stop-opacity="0"/><stop offset=".5" stop-color="#b28834" stop-opacity=".08"/><stop offset="1" stop-color="#b28834" stop-opacity=".26"/></linearGradient>
        </defs>
        <path class="demo-glass" d="M18 62C18 34 44 22 110 22s92 12 92 40v46c0 34-30 50-92 50S18 142 18 108z"/>
        <g clip-path="url(#demo-clip)">
          <path class="demo-layer demo-blue" d="M0 0h220v180H0z"/>
          <path class="demo-layer demo-dark" d="M0 0h220v180H0z"/>
          <g class="demo-layer demo-prog"><rect class="zone" x="0" y="0" width="220" height="180"/><path class="zone-line" d="M30 78h160M44 120h132"/>
            <text x="110" y="56" text-anchor="middle" data-i18n="demo.far">Far</text><text x="110" y="104" text-anchor="middle" data-i18n="demo.mid">Middle</text><text x="110" y="148" text-anchor="middle" data-i18n="demo.near">Near</text></g>
          <g class="demo-layer demo-single"><circle cx="110" cy="90" r="9"/><path d="M110 66v16M110 98v16M86 90h16M118 90h16"/>
            <text x="110" y="128" text-anchor="middle" data-i18n="demo.one">One power</text><text x="110" y="144" text-anchor="middle" data-i18n="demo.one2">edge to edge</text></g>
          <ellipse class="demo-glare" cx="66" cy="52" rx="44" ry="13" transform="rotate(-16 66 52)"/>
        </g>
        <path class="demo-edge" d="M18 62C18 34 44 22 110 22s92 12 92 40v46c0 34-30 50-92 50S18 142 18 108z"/>
      </svg>
      <figcaption id="demo-cap"><span class="demo-name" id="demo-name"></span><span class="demo-what" id="demo-what"></span></figcaption>
    </figure>`;
  if (demoWrap && !demoWrap.querySelector('.lens-demo')) demoWrap.innerHTML = DEMO_FALLBACK;
  const demo = demoWrap && demoWrap.querySelector('.lens-demo');
  const demoName = demo && (demo.querySelector('#demo-name') || demo.querySelector('.demo-name'));
  const demoWhat = demo && (demo.querySelector('#demo-what') || demo.querySelector('.demo-what'));
  // what the lens shows when nothing is under the pointer: the extras marked win, then the use
  const restMode = () => (state.extras.has('light-responsive') || state.extras.has('polarized') || state.extras.has('tint')) ? 'sun'
    : state.extras.has('blue-light') ? 'blue' : (state.use === 'progressive' || state.use === 'office') ? 'progressive' : state.use === 'non-rx' ? 'ar' : 'single';
  const restName = () => {
    const m = restMode();
    const id = m === 'sun' ? ['light-responsive', 'polarized', 'tint'].find(x => state.extras.has(x)) : m === 'blue' ? 'blue-light' : m === 'ar' ? 'anti-reflective' : null;
    return id ? loc(OPTS.coatings.find(c => c.id === id)).name : loc(OPTS.uses.find(u => u.id === state.use)).name;
  };
  let demoCur = '';
  function setDemo(mode, name, id) {
    if (!demo) return;
    demo.classList.remove('is-sun');
    if (mode !== demoCur && window.hoeMotion && !reduced.matches && demo.querySelector('figcaption')) demo.querySelector('figcaption').animate([{ opacity: .4 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
    demoCur = mode;
    demo.dataset.mode = mode;
    demoWrap.dataset.mode = mode;
    if (demoName) demoName.textContent = name || '';
    if (demoWhat) { const own = id ? 'cfg.demo.' + id : ''; demoWhat.textContent = own && T(own) !== own ? T(own) : T('cfg.demo.' + mode); }   // an option with words of its own (the sun tint keeps its colour: it is not the light-responsive one)
  }
  const restId = () => (restMode() === 'sun' ? ['light-responsive', 'polarized', 'tint'].find(x => state.extras.has(x)) : '') || '';
  const rowId = row => { const i = row.querySelector('input'); return i ? i.value : ''; };
  // At rest the sample lens is the lens being built. 12/28 (Armando, on a progressive sunglass: «¿por qué el estándar sigue saliendo como un
  // Sun tint?»): with an extra marked, the caption used to name only that extra («Sun tint», which a sunglass with a prescription brings
  // marked), right above the progressive design, and read as its name. Now the lens TYPE is named first and drawn («Progressive · Sun
  // tint»: the three zones on a dark lens), and the sentence under it is the extra's.
  const useMode = () => ((state.use === 'progressive' || state.use === 'office') ? 'progressive' : 'single');
  function demoRest() {
    const m = restMode(), id = restId() || (m === 'blue' ? 'blue-light' : '');
    if (!demo || noRx() || !id) { setDemo(m, restName(), restId()); return; }
    const useN = loc(OPTS.uses.find(u => u.id === state.use)).name, exN = loc(OPTS.coatings.find(c => c.id === id)).name;
    setDemo(m === 'sun' ? useMode() : m, `${useN} · ${exN}`);          // a darkening extra: the drawing of the type; blue-light keeps its own
    if (m === 'sun') demo.classList.add('is-sun');                     // …on a dark lens (css: .is-sun .demo-dark)
    if (demoWhat) { const own = 'cfg.demo.' + id; demoWhat.textContent = T(own) !== own ? T(own) : T('cfg.demo.' + m); }
  }
  // the option under the pointer (or focused) previews its lens; leaving goes back to what is marked
  opts4.addEventListener('pointerover', e => { const row = e.target.closest('[data-demo]'); if (row && fine.matches) setDemo(row.dataset.demo, row.querySelector('b').textContent, rowId(row)); });
  opts4.addEventListener('pointerleave', () => { if (fine.matches) demoRest(); });
  opts4.addEventListener('focusin', e => { const row = e.target.closest('[data-demo]'); if (row && e.target.matches(':focus-visible')) setDemo(row.dataset.demo, row.querySelector('b').textContent, rowId(row)); });
  opts4.addEventListener('focusout', e => { if (!opts4.contains(e.relatedTarget)) demoRest(); });

  // ---- bar, summaries, flow ----
  // 12/29 (Armando: «dé el precio con un acento para que vea lo que va cambiando»): the figure is the accent of the bar; with nothing
  // chosen it is the frame's price, and each choice of the visitor that moves it makes the figure pulse once
  let barTotal = null, barLive = false;
  ['pointerdown', 'keydown'].forEach(ev => $('#cfg-form').addEventListener(ev, () => { barLive = true; }, { capture: true, once: true }));
  function renderBar() {
    const total = totalPrice(), el = $('#cfg-bar-price');
    $('#cfg-bar-name').textContent = `${name} · ${CAT.colorName(frame)}`;
    el.innerHTML = `<span class="cfg-bar-n">${CAT.price(total)}</span><span class="cfg-bar-w"> · ${T(state.use ? 'prod.included' : 'cfg.barFrame')}</span>`;
    if (barLive && barTotal !== null && total !== barTotal) { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); }
    barTotal = total;
    renderSummaries();
  }
  const fmt = v => (!v || Number(v) === 0 ? '0.00' : (Number(v) > 0 ? '+' : MINUS) + Math.abs(Number(v)).toFixed(2));
  const rxSummary = () => {
    const rx = state.rx;
    if (state.use === 'non-rx') return T('rx.sumNone');
    const pd = rx.pd.kind === 'one' ? `${T('rx.pd')} ${rx.pd.total}` : `${T('rx.pd')} ${rx.pd.od}/${rx.pd.os}`;
    if (uploading()) return rx.file && rx.file.id ? `${T('rx.sumUploaded')} · ${pd}` : `${T('rx.sumUpPending')} · ${pd}`;   // 12/20: «uploaded» only with a file
    return `${T('rx.od')} ${fmt(rx.od.sph)} / ${T('rx.os')} ${fmt(rx.os.sph)} · ${pd}`;
  };
  const useName = () => loc(OPTS.uses.find(u => u.id === state.use)).name;
  const matName = () => { const m = OPTS.materials.find(x => x.id === state.material); return m ? loc(m).name : ''; };
  const extrasNames = () => [...state.extras].map(id => { const n = loc(OPTS.coatings.find(c => c.id === id)).name, more = (SUBS[id] || []).map(g => subVal(id, g)).filter(Boolean).map(choiceName); return more.length ? `${n} (${more.join(', ')})` : n; });
  function renderSummaries() {
    const put = (n, t) => { const el = $('#cfg-sum' + n); if (el) el.textContent = t; };
    put(1, '');
    put(2, state.done[2] ? useName() : '');
    put(4, state.done[4] && !noRx() ? [showTiers() ? tierName() : '', ...extrasNames()].filter(Boolean).join(' · ') : '');
    put(5, state.done[5] && !noRx() ? matName() : '');
    put(3, state.done[3] && !noRx() ? rxSummary() : '');
    STEPS.forEach(n => stepEl(n).classList.toggle('is-done', !!state.done[n] && (n === 2 || !noRx())));
  }
  // the numbers and the titles of the steps in the order they are asked, and the words of the buttons
  function paintSteps() {
    STEPS.forEach(n => { const d = stepEl(n), num = d.querySelector('.cfg-n'), t = d.querySelector('.cfg-step-t'); if (num) num.textContent = VIS(n); if (t) { t.dataset.i18n = STEP_T[n]; t.textContent = T(STEP_T[n]); } });
    cfg.querySelectorAll('[data-next] > span').forEach(el => { el.dataset.i18n = 'cfg.next'; el.textContent = T('cfg.next'); });
    cfg.querySelectorAll('.cfg-edit').forEach(el => { el.dataset.i18n = 'cfg.edit'; el.textContent = T('cfg.edit'); });
    const lead = cfg.querySelector('.cfg-lead'); if (lead) { lead.dataset.i18n = 'cfg.lead'; lead.textContent = T('cfg.lead'); }
    if (!onePiece) { const l = cta.querySelector('span'); if (l) { l.dataset.i18n = 'prod.lensesBuy'; l.textContent = T('prod.lensesBuy'); } }
  }
  // what shows of the flow: with no prescription there is nothing else to choose (the other steps hide and «Add to cart» shows with the
  // line saying everything is included); with one, «Add to cart» shows once the lens is chosen, under the prescription (the last step)
  function syncFlow() {
    const no = noRx(), foot = $('#cfg-foot'), note = $('#cfg-foot-note');
    [4, 5, 3].forEach(n => { const d = stepEl(n); d.hidden = no; if (no && d.open) d.open = false; });
    if (foot) foot.hidden = !(no ? state.done[2] : state.done[4] && state.done[5]);
    if (note) { note.hidden = !no; note.textContent = no ? T(isSun ? 'cfg.nonrxSun' : 'cfg.nonrx') : ''; }
  }
  // Scroll so `el` sits just under the compact header + the sticky bar (the target is re-read every frame, so the
  // step still lands right while the previous one collapses).
  let scrollRaf = 0;
  const chromeOffset = () => {
    const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-compact')) || 64;
    return hdr + ($('#cfg-bar').offsetHeight || 56) + 8;
  };
  function scrollToStep(el) {
    const target = () => Math.max(0, el.getBoundingClientRect().top + window.scrollY - chromeOffset());
    cancelAnimationFrame(scrollRaf); scrollRaf = 0;
    if (reduced.matches) { window.scrollTo({ top: target(), behavior: 'instant' }); return; }
    const t0 = performance.now(); let last = t0;
    const root = document.documentElement;
    root.style.overflowAnchor = document.body.style.overflowAnchor = 'none';
    const stop = () => { cancelAnimationFrame(scrollRaf); scrollRaf = 0; root.style.overflowAnchor = document.body.style.overflowAnchor = ''; window.removeEventListener('wheel', stop); window.removeEventListener('touchstart', stop); };
    window.addEventListener('wheel', stop, { passive: true, once: true }); window.addEventListener('touchstart', stop, { passive: true, once: true });
    const tick = now => {
      const dt = Math.min(48, now - last); last = now;
      const to = target(), y = window.scrollY, diff = to - y;
      window.scrollTo({ top: Math.abs(diff) < .5 ? to : y + diff * (1 - Math.exp(-dt / 80)), behavior: 'instant' });
      const settled = Math.abs(to - window.scrollY) < .5 && now - t0 > 340;
      if (!settled && now - t0 < 1200) scrollRaf = requestAnimationFrame(tick); else stop();
    };
    scrollRaf = requestAnimationFrame(tick);
  }
  function openStep(n, focus = true) {
    STEPS.forEach(i => { if (i !== n) steps.close(stepEl(i)); });
    const d = stepEl(n);
    if (!d.open) d.open = true;
    if (focus) setTimeout(() => { scrollToStep(d); d.querySelector('select, input:not(:disabled), button')?.focus({ preventScroll: true }); }, 60);
  }
  function showErrs(n, errs) {
    const box = $('#cfg-errs' + n); if (!box) return;
    box.hidden = !errs.length;
    box.innerHTML = errs.length ? `<ul>${errs.map(e => `<li>${e}</li>`).join('')}</ul>` : '';
    if (errs.length) box.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'auto' : 'smooth' });
  }
  const needUse = () => { if (state.use) return false; openStep(2, false); showErrs(2, [T('cfg.pickUse')]); return true; };
  $('#cfg-form').addEventListener('click', e => {       // capture: before the accordion opens the row
    const sum = e.target.closest('details.cfg-step > summary'); if (!sum || state.use || sum.parentElement === stepEl(2)) return;
    e.preventDefault(); e.stopPropagation(); needUse();
  }, true);
  $('#cfg-form').addEventListener('click', e => {
    const b = e.target.closest('[data-next]'); if (!b) return;
    if (needUse()) return;
    const n = Number(b.dataset.next);
    if (n === 4) { const miss = lensMissing(); showErrs(4, miss); if (miss.length) return; }   // sunglasses: one of the three sun lenses first · a polarized lens or a sun tint: its colour (and solid or gradient) first
    state.done[n] = true;
    renderSummaries(); syncFlow();
    if (nextOf(n)) openStep(nextOf(n));
  });
  // a summary click re-opens a step for editing (the others close)
  $('#cfg-form').addEventListener('click', e => {
    const sum = e.target.closest('details.cfg-step > summary'); if (!sum) return;
    const d = sum.parentElement;
    if (!d.open) STEPS.forEach(i => { if (stepEl(i) !== d) steps.close(stepEl(i)); });
  });

  // the configurator is always on the page (four closed rows under "Details"); .is-active = a step is open (the bar shows)
  const openStepN = () => STEPS.find(n => stepEl(n).open) || 0;
  const syncActive = () => { const on = !!openStepN(); cfg.classList.toggle('is-active', on); cta.setAttribute('aria-expanded', on ? 'true' : 'false'); };
  STEPS.forEach(n => stepEl(n).addEventListener('toggle', syncActive));
  function openCfg(step) {
    step = Number(step) || 2;
    if (!STEPS.includes(step) || noRx() || !state.use) step = 2;   // 12/28: no ZIP step; with no prescription only the first step is there
    cfg.classList.add('is-active');
    cta.setAttribute('aria-expanded', 'true');
    openStep(step || 1, false);
    setTimeout(() => { cfg.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'auto' : 'smooth' }); stepEl(step || 1).querySelector('summary').focus({ preventScroll: true }); }, 40);
  }
  if (onePiece) {                                 // nothing to choose: the button adds the sunglass as it comes and there is no lens section
    cfg.hidden = true; cfg.style.display = 'none';
    cta.removeAttribute('aria-controls'); cta.removeAttribute('aria-expanded');
    const lbl = cta.querySelector('span'); lbl.dataset.i18n = 'cfg.addToCart'; lbl.textContent = T('cfg.addToCart');
  }
  cta.addEventListener('click', () => { if (onePiece) { $('#cfg-add').click(); return; } if (!openStepN()) openCfg(2); else cfg.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'auto' : 'smooth' }); });

  // ---- add to cart (under the steps): the button says "Added ✓" for 1.2 s and the cart drawer opens ----
  const addBtn = $('#cfg-add');
  let addedTimer = 0;
  $('#cfg-form').addEventListener('click', e => {
    if (!e.target.closest('#cfg-add') || !window.hoeCart || addBtn.dataset.busy || !inStock) return;
    if (needUse()) return;
    { const miss = lensMissing(); if (miss.length) { openStep(4, false); showErrs(4, miss); return; } }
    const errsRx = validateRx();                    // 12/28: the prescription and the PD are the last thing asked, so they are checked here
    if (errsRx.length) { if (!stepEl(3).open) openStep(3, false); showErrs(3, errsRx); return; }
    showErrs(3, []);
    state.done[2] = state.done[3] = state.done[4] = state.done[5] = true;
    const pkg = {
      sku: frame.id, ...(CAT.hasPages() ? { u: CAT.slug(frame.b, frame.n, frame.cc, frame.id) } : {}), name, colorName: { en: (frame.colRaw && frame.colRaw.en) || frame.col, es: (frame.colRaw && frame.colRaw.es) || (frame.colRaw && frame.colRaw.en) || frame.col },
      colorKey: frame.col, cc: frame.cc, img: CAT.img(frame), price: totalPrice(), framePrice: Number(frame.p) || 0, ...(listPrice() ? { listPrice: listPrice() } : {}), band: frame.size.band,
      size: { lens: frame.size.lens, bridge: frame.size.bridge, temple: frame.size.temple, total: frame.size.total },
      use: state.use, material: noRx() ? '' : state.material, coatings: noRx() ? [] : coatingsOut(), rx: rxForCart(),
      ...(state.use === 'progressive' ? { tier: state.tier } : {}),
    };
    if (pkg.use === 'non-rx') pkg.rx = { path: 'none' };
    if (editing) { window.hoeCart.update(editing.id, pkg); location.href = 'carrito.html'; return; }
    window.hoeCart.add(pkg);
    renderSummaries();
    addBtn.dataset.busy = '1';
    addBtn.querySelector('span').textContent = T('cfg.added');
    clearTimeout(addedTimer);
    addedTimer = setTimeout(() => { addBtn.querySelector('span').textContent = T('cfg.addToCart'); delete addBtn.dataset.busy; }, 1200);
    const cartBtn = document.querySelector('.cart-btn');
    if (cartBtn && cartBtn.getAttribute('aria-expanded') !== 'true') setTimeout(() => cartBtn.click(), 180);
  });

  /* 12/29 (Armando: «en similar frames to explore ponlos en una carrilera, no con letras que rueden»): the links the Central writes in
     #pdp-chain become the tiles of a rail, each with the frame's clean photo (assets/p/<SKU>.webp: the SKU is in the link's own address).
     Same links, same order (the page is the Central's memory of the chain); without this script it is still the list of links. */
  (() => {
    const chain = document.getElementById('pdp-chain'); if (!chain) return;
    const skuOf = a => { const m = /-(hoe-[a-z]+-\d+)\.html(?:[?#].*)?$/i.exec(a.getAttribute('href') || ''); return m ? m[1].toUpperCase() : ''; };
    const arrow = d => `<button type="button" data-dir="${d}" aria-label="${T(d < 0 ? 'prod.railPrev' : 'prod.railNext')}" data-i18n-aria="${d < 0 ? 'prod.railPrev' : 'prod.railNext'}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d < 0 ? 'M12.5 4.5 7 10l5.5 5.5' : 'M7.5 4.5 13 10l-5.5 5.5'}"/></svg></button>`;
    chain.querySelectorAll('ul.pdp-lenslist').forEach(ul => {
      const links = [...ul.querySelectorAll('li > a[href]')];
      if (!links.length || !links.every(skuOf)) return;
      links.forEach(a => {
        const tile = document.createElement('span'), im = new Image();
        tile.className = 'chain-tile'; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.width = 800; im.height = 800;
        im.addEventListener('error', () => im.remove());
        im.src = 'assets/p/' + skuOf(a) + '.webp';
        tile.appendChild(im); a.prepend(tile);
      });
      ul.classList.add('pdp-rail');
      const nav = document.createElement('div'); nav.className = 'pdp-rail-nav'; nav.innerHTML = arrow(-1) + arrow(1); ul.after(nav);
      const sync = () => { const max = ul.scrollWidth - ul.clientWidth, x = ul.scrollLeft; ul.classList.toggle('is-end', max - x < 6); nav.hidden = max < 6; nav.children[0].disabled = x < 6; nav.children[1].disabled = max - x < 6; };
      nav.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ul.scrollBy({ left: Number(b.dataset.dir) * ul.clientWidth * .8, behavior: reduced.matches ? 'auto' : 'smooth' }); });
      ul.addEventListener('scroll', sync, { passive: true }); window.addEventListener('resize', sync, { passive: true }); sync();
    });
  })();

  /* =========================================================
     Second read: the same model in its other colours, then the same shape (the global card)
     ========================================================= */
  const more = $('#pdp-more'), moreGrid = $('#pdp-more-grid');
  let moreList = null;
  function paintMore() {
    if (!more || !window.hoeFrameCard || !moreList) return;
    if (!moreList.length) { more.hidden = true; return; }
    more.hidden = false;
    const cat = frame.cats.find(c => c !== 'sun') || frame.cats[0];
    $('#pdp-more-all').href = 'catalogo.html?cat=' + encodeURIComponent(cat) + '&shape=' + encodeURIComponent(frame.sh);
    moreGrid.innerHTML = moreList.map(f => window.hoeFrameCard(f)).join('');
    delete moreGrid.dataset.revealed;
    if (window.hoeMotion) window.hoeMotion.reveal(moreGrid);
  }
  function renderMore() {
    if (moreList) { paintMore(); return; }
    const ok = f => f && f.id !== frame.id && Number(f.st) > 0;
    if (own && Array.isArray(own.also)) { moreList = own.also.map(r => CAT.adopt(r)).filter(ok); paintMore(); return; }
    Promise.all((frame.v || []).map(s => CAT.byId(s.id))).then(sibsFound => {
      const list = sibsFound.filter(ok);
      if (list.length >= 3) return list.slice(0, 3);
      return CAT.chunk(CAT.catOf(frame.id) || frame.cats[0]).then(chunk => {
        const same = chunk.filter(f => ok(f) && f.sh === frame.sh && !list.includes(f));
        const rest = chunk.filter(f => ok(f) && !list.includes(f) && !same.includes(f));
        return list.concat(same, rest).slice(0, 3);
      });
    }).then(l => { moreList = l; paintMore(); });
  }

  /* ---------- language ---------- */
  document.addEventListener('hoe:lang', () => {
    renderViews(); renderBuy(); renderMore();
    { const open = openStepN(); renderZip(); renderUse(); renderRx(); renderLens(); renderBar(); paintSteps(); syncFlow(); if (open) stepEl(open).open = true; }
  });

  renderViews(); renderBuy(); renderMore();
  renderZip(); renderUse(); renderRx(); renderLens(); renderBar(); paintSteps(); syncFlow();   // the steps are rendered closed, ready for a click on any row
  if ((q.get('step') || editing) && inStock) openCfg(Number(q.get('step')) || 2);
  else if (draft && inStock) { renderSummaries(); openCfg(3); }      // back from pd.html: the prescription step, its PD filled in
  }
})();
