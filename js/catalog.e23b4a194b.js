// Catálogo real (contrato: scratchpad b2b/DATA-CONTRACT.md). El job externo escribe data/manifest.json, los chunks
// data/c/<cat>.<hash>.json (men · women · kids · sun; un unisex vive en men y women) y los sprites assets/frames/<SKU>.webp
// (800 × 800·ph, foto 1 arriba). La web los LEE sin build: nada de UPC ni proveedor llega aquí.
// window.hoeCatalog:
//   manifest()        → Promise<manifest|null>  (data/manifest.json?v=<hora>: salta la caché del CDN; null si no existe)
//   chunk(cat)        → Promise<registro[]>     (con caché; cada registro recibe .size = size(...sz))
//   all(onPartial)    → Promise<registro[]>     (los cuatro chunks EN SECUENCIA, deduplicados; onPartial(lista) tras cada uno)
//   byId(sku)         → Promise<registro|null>  (el chunk sale de la letra del SKU: HOE-W-77 → women)
//   unknown(sku)      → true si byId dio null porque NO SE PUDO LEER (sin manifest o chunk caído), no porque el armazón no exista
//   reset()           → olvida lo que falló: el siguiente manifest()/chunk() vuelve al servidor con URLs sin caché
//   Lectura robusta: manifest y chunk se reintentan una vez con el manifest pedido sin caché (un catálogo recién publicado
//   retira los chunks del anterior a las 48 h; quien tenga el manifest viejo debe poder seguir).
//   featured()        → Promise<registro[]>     (manifest.featuredItems inline → ningún chunk; si falta, manifest.featured por chunks; sólo con stock)
//   search()          → Promise<[{s,t}]>        (índice del buscador, una sola vez)
//   img(f)            → 'assets/frames/<marca>-<modelo>-<color>-<sku>.webp' (frameName) si el manifest dice fr (el Central ya
//                       publicó los sprites con nombre); si no, o sin marca y modelo, 'assets/frames/<SKU>.webp' (siempre existe)
//                       · sprite(f, k) → estilo inline del sprite en la vista k (0..ph-1)
//   photo(f, k)       → 'assets/p/<SKU>.webp' (k = 0) · 'assets/p/<SKU>-2.webp' (k = 1): las fotos limpias 800 × 800 (vistas 1 y 2)
//   size(l, b, t)     → { lens, bridge, temple, total, band }   (UNA fórmula: total = 2·lente + puente + HINGE; talla.js la usa)
//   price(n)          → "$129" en el idioma activo · colorHex(key) → hex de manifest.colors · name(f) → "Marca Modelo"
//                       (modelo sin la marca repetida: model(b, n)) · ccShort(cc) → el código de color como se busca ("0FLL00" → "FLL")
//                       feedTitle(nombre, color, cc, sol) → el título del armazón en el feed de Google/Meta (nombre de la línea del carrito)
//   colorName(f)      → texto del color en el idioma activo · catOf(sku) → 'men' | 'women' | 'kids' | 'sun' | null
//   url(f[, query])   → la página del armazón: '<marca>-<modelo>-<color>-<sku>.html' si el Central ya publicó las páginas
//                       estáticas (manifest.pages), si no 'producto.html?id=<SKU>' · slug(b, n, cc, id) → ese nombre sin .html
//   adopt(rec, cols)  → registra el armazón que una página estática trae dentro (sin bajar ningún chunk)
// Evento 'hoe:catalog' en document tras cada chunk ({ detail: { cat, list } }) y 'hoe:catalog' con { cat: null, empty: true }
// cuando no hay manifest (catálogo en actualización: las páginas muestran su estado vacío sin errores).
window.hoeCatalog = (() => {
  const S = { manifest: null, m: null, byId: new Map(), chunks: {}, search: null, featured: null, lists: {}, bad: {}, fresh: false };
  const V = Math.floor(Date.now() / 36e5);                       // one value per hour: the CDN keys by full URL
  const LETTER = { M: 'men', W: 'women', K: 'kids', S: 'sun' };
  const HINGE = 8;                                              // mm added by rims and hinges (contract §4)
  const BANDS = [{ key: 'narrow', max: 127 }, { key: 'medium', max: 137 }, { key: 'wide', max: 145 }, { key: 'xwide', max: Infinity }];
  const size = (lens, bridge, temple) => {
    const l = Number(lens) || 0, b = Number(bridge) || 0, t = Number(temple) || 0;
    const total = l * 2 + b + HINGE;
    const band = BANDS.find(x => Math.round(total) <= x.max).key;
    return { lens: l, bridge: b, temple: t, total, band };
  };
  const lang = () => (window.hoeLang ? window.hoeLang() : (document.documentElement.lang || 'en'));
  const fmt = {};
  const price = n => {
    if (n == null || isNaN(Number(n))) return '';
    const L = lang() === 'es' ? 'es-US' : 'en-US';
    fmt[L] = fmt[L] || new Intl.NumberFormat(L, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
    return fmt[L].format(Number(n));
  };
  const json = url => fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);
  const emit = detail => document.dispatchEvent(new CustomEvent('hoe:catalog', { detail }));

  // the manifest, and once more with a URL nobody has cached when the first answer is missing or broken (a download that
  // fails is not "the catalog is empty": 11/06 Google read 276 live frames as "not found" during a catalog publish)
  const readManifest = fresh => json(`data/manifest.json?v=${fresh ? Date.now() : V}`).then(m => (m && m.chunks ? m : null));
  const manifest = () => S.manifest || (S.manifest = readManifest(S.fresh).then(m => m || readManifest(true)).then(m => {
    S.m = m;
    if (!S.m) emit({ cat: null, empty: true });
    return S.m;
  }));
  const prep = (f, cat) => {
    if (!f || !f.id) return null;
    f.size = size(...(Array.isArray(f.sz) ? f.sz : [0, 0, 0]));
    f.cats = Array.isArray(f.cats) && f.cats.length ? f.cats : [cat];
    f.v = Array.isArray(f.v) ? f.v : [];
    f.ph = Math.min(3, Math.max(1, Number(f.ph) || 1));
    if (!S.byId.has(f.id)) S.byId.set(f.id, f);
    return S.byId.get(f.id);                                       // a unisex frame is one object, seen from both chunks
  };
  const chunk = cat => S.chunks[cat] || (S.chunks[cat] = manifest().then(m => {
    if (!m || !m.chunks[cat]) return [];
    return json(m.chunks[cat]).then(list => (Array.isArray(list) ? list : readManifest(true).then(m2 => {
      // the file this manifest names is gone (a newer catalog went live) or the download failed: ask for the manifest
      // again, uncached, and read the chunk it names now
      if (m2) { S.m = m2; S.manifest = Promise.resolve(m2); }
      const rel = (m2 || m).chunks[cat];
      return rel ? json(rel) : null;
    }))).then(list => {
      if (!Array.isArray(list)) S.bad[cat] = true;                  // unread ≠ empty: unknown(sku) tells the pages apart
      const out = (Array.isArray(list) ? list : []).map(f => prep(f, cat)).filter(Boolean);
      S.lists[cat] = out;
      emit({ cat, list: out });
      return out;
    });
  }));
  // every chunk, one after the other (a phone never asks for the four at once); onPartial sees the growing list
  const all = onPartial => manifest().then(m => {
    if (!m) return [];
    const cats = Object.keys(m.chunks);
    const seen = new Set(); const acc = [];
    const step = i => {
      if (i >= cats.length) return Promise.resolve(acc);
      return chunk(cats[i]).then(list => {
        list.forEach(f => { if (!seen.has(f.id)) { seen.add(f.id); acc.push(f); } });
        if (typeof onPartial === 'function') onPartial(acc.slice(), cats[i], i === cats.length - 1);
        return step(i + 1);
      });
    };
    return step(0);
  });
  const catOf = sku => { const m = /^HOE-([MWKS])-\d+$/.exec(String(sku || '').trim().toUpperCase()); return m ? LETTER[m[1]] : null; };
  const byId = sku => {
    const id = String(sku || '').trim();
    if (S.byId.has(id)) return Promise.resolve(S.byId.get(id));
    const cat = catOf(id);
    if (!cat) return Promise.resolve(null);
    return chunk(cat).then(() => S.byId.get(id) || null);
  };
  // byId() answered null: is the frame really gone, or could its data not be read (no manifest, chunk download failed)?
  const unknown = sku => { const cat = catOf(String(sku || '').trim()); return !S.m || !!(cat && S.bad[cat]); };
  // forget what failed so the next manifest()/chunk() asks the server again with uncached URLs (the product page retries once)
  const reset = () => { S.manifest = null; S.m = null; S.fresh = true; Object.keys(S.chunks).forEach(c => { if (S.bad[c] || !S.lists[c]) delete S.chunks[c]; }); S.bad = {}; };
  // the home grid: manifest.featuredItems carries the twelve records inline (≈5 KB), so the home never asks for a chunk;
  // without it (an older manifest) the SKUs of manifest.featured are looked up chunk by chunk (grouped by letter)
  const featured = () => S.featured || (S.featured = manifest().then(m => {
    if (!m) return [];
    if (Array.isArray(m.featuredItems) && m.featuredItems.length) return m.featuredItems.map(f => prep(f, catOf(f.id) || 'men')).filter(f => f && Number(f.st) > 0);
    const ids = Array.isArray(m.featured) ? m.featured : [];
    const cats = [...new Set(ids.map(catOf).filter(Boolean))];
    const step = i => (i >= cats.length ? Promise.resolve() : chunk(cats[i]).then(() => step(i + 1)));
    return step(0).then(() => ids.map(id => S.byId.get(id)).filter(f => f && Number(f.st) > 0));
  }));
  const search = () => S.search || (S.search = manifest().then(m => (m && m.search ? json(m.search) : null)).then(l => (Array.isArray(l) ? l : [])));

  // 12/20 (PASO 30): the sprite also lives under the frame's NAME (<brand>-<model>-<colour>-<sku>.webp: Google reads the file
  // name), copied by the Central (lib/optica/google_feed.py → nombre_foto, the SAME rule: build.py → FRAME_CASES checks both
  // sides and tpl/ssr.json → "marcos" carries the answers to the Central). manifest.fr = every frame of the catalogue has its
  // copy: only then is the name asked for; before that, or for a record without brand and model, the <SKU>.webp of always.
  const frameName = f => {
    const cr = f.colRaw;
    const colour = (cr && typeof cr === 'object' ? cr.en : cr) || f.col || f.cc || '';
    const t = [f.b, f.n, colour].filter(Boolean).map(String).join(' ').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
      .toLowerCase().slice(0, 70).replace(/-+$/, '');
    return (t ? t + '-' : '') + String(f.id || '').toLowerCase();
  };
  const hasFrames = () => !!(S.m && S.m.fr);
  const img = f => {
    const rec = typeof f === 'string' ? S.byId.get(f) : f;
    if (rec && rec.id && rec.b && rec.n && hasFrames()) return `assets/frames/${encodeURIComponent(frameName(rec))}.webp`;
    return `assets/frames/${encodeURIComponent(typeof f === 'string' ? f : f.id)}.webp`;
  };
  // the frame's clean square photos (800 × 800, the sprite's own squares, published by the Central for Google): the first
  // view (k = 0) and the second (k = 1, when ph > 1). The product page shows them as real <img>
  const photo = (f, k) => `assets/p/${encodeURIComponent(typeof f === 'string' ? f : f.id)}${k ? '-2' : ''}.webp`;
  // inline style for a sprite view: k = 0 (front) … ph-1; ph unknown (a colour sibling) → view 0 with the natural height
  const sprite = (f, k = 0, ph) => {
    const n = ph || (f && f.ph) || 0;
    const y = n > 1 ? (Math.min(k, n - 1) / (n - 1)) * 100 : 0;
    return `background-image:url('${img(f)}');background-size:100% ${n ? n * 100 + '%' : 'auto'};background-position:0 ${y}%;--ph:${n || 1}`;
  };
  const colorHex = key => (S.m && S.m.colors && S.m.colors[key]) || (S.colors && S.colors[key]) || '#8a8a8a';
  // ---- the frame's own page. The Central writes one static page per frame and language, with the frame's data inside
  // (<brand>-<model>-<colour code>-<sku>.html; lib/optica/paginas.py, same slug rule: the tests of both sides share the
  // vectors). manifest.pages says they are published; until then —and for a SKU known only by its id— the link is the
  // old producto.html?id=, which sends the visitor on to the static page once it knows the frame.
  const slug = (b, n, cc, id) => {
    const t = [b, n, cc].filter(Boolean).join(' ').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase().slice(0, 80).replace(/-+$/, '');
    return (t ? t + '-' : '') + String(id || '').toLowerCase();
  };
  const hasPages = () => !!(S.pages || (S.m && S.m.pages));
  const url = (f, query) => {
    if (f && typeof f === 'object' && f.id && f.b && hasPages()) return slug(f.b, f.n, f.cc, f.id) + '.html' + (query ? '?' + query : '');
    return 'producto.html?id=' + encodeURIComponent(typeof f === 'string' ? f : (f && f.id) || '') + (query ? '&' + query : '');
  };
  // a static frame page brings its own record (and the colours it paints): no chunk is downloaded for it
  const adopt = (rec, colors) => { S.pages = true; if (colors) S.colors = Object.assign(S.colors || {}, colors); return prep(rec, catOf(rec && rec.id) || 'men'); };
  // ---- the model and the colour code AS PEOPLE SEARCH THEM (what the page SHOWS; the address and the mpn keep the
  // supplier's own text: slug() and url() always get f.n and f.cc as they are). ONE rule per side: this one and
  // lib/optica/normalize.py (modelo_limpio, cc_corto) on the Central; build.py (NAME_CASES) checks both answer the same
  // cases and passes them to the Central in tpl/ssr.json → "nombres".
  //   ccShort('0FLL00') → 'FLL' · ccShort('00Z300') → '0Z3' (Safilo and the like: 0 + colour + 00) · any other code as it is
  //   model('Flexon', 'FLEXON W3012') → 'W3012' (the model starts with the whole brand and a space: not said twice)
  const CC6 = /^0([0-9A-Z]{3})00$/;
  const ccShort = cc => { const s = cc == null ? '' : String(cc); const m = CC6.exec(s); return m ? m[1] : s; };
  const model = (b, n) => {
    const B = String(b || '').trim(), N = String(n || '').trim();
    if (!B || N.slice(0, B.length).toLowerCase() !== B.toLowerCase() || !/^\s/.test(N.slice(B.length))) return N;
    return N.slice(B.length).trim() || N;
  };
  const name = f => `${String(f.b || '').trim()} ${model(f.b, f.n)}`.trim();
  // ---- the frame's title in the shopping feeds, as the Central writes it (lib/optica/google_feed.py: fila → title, then
  // para_meta for Meta's catalog): "<name()> <colour> <ccShort()> Eyeglasses Frame" (or "… Sunglasses"), the colour in ENGLISH
  // (the feeds are in English: colRaw.en, else the colour key), every run of spaces folded to one and cut as _limpio does it
  // (colour 100 characters, title 150) and «prescription » taken out (Meta's rule; Google's title only differs when a name
  // carries that word). The cart shows it as the name of each line (hoeCart.title, js/cart.js): Meta checks that the name a
  // buyer sees in the cart is the title of its catalog («A product name was incorrect»). Python's whitespace, \w and code-point
  // slicing, so both sides cut and fold the same text the same way.
  //   feedTitle('Burberry BE2422F', 'Black', '3001', false) → 'Burberry BE2422F Black 3001 Eyeglasses Frame'
  const WS = '[\\t-\\r\\x1c-\\x20\\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000]';
  const SPACES = new RegExp(WS + '+');
  const PRESC = new RegExp('prescription' + WS + '+', 'giu');
  const WORD = /[\p{L}\p{N}_]/u;
  const fold = (s, n) => { const t = String(s == null ? '' : s).split(SPACES).filter(Boolean).join(' '); return t.length > n ? Array.from(t).slice(0, n).join('') : t; };
  const feedTitle = (nm, colour, cc, sun) => {
    const t = fold(`${nm == null ? '' : nm} ${fold(colour, 100)} ${ccShort(cc)} ${sun ? 'Sunglasses' : 'Eyeglasses Frame'}`, 150);
    // \bprescription\s+ (re.I): the word only where no letter, digit or _ comes right before it
    return fold(t.replace(PRESC, (m, at, s) => (WORD.test(Array.from(s.slice(Math.max(0, at - 2), at)).pop() || '') ? m : '')), 150);
  };
  const colorName = f => { const r = f && f.colRaw; const L = lang(); return (r && (r[L] || r.en)) || (window.hoeT ? window.hoeT('color.' + (f && f.col)) : (f && f.col)) || ''; };
  const lensName = f => { const r = f && f.lcRaw; const L = lang(); return (r && (r[L] || r.en)) || (window.hoeT ? window.hoeT('lc.' + (f && f.lc)) : (f && f.lc)) || ''; };

  return { manifest, chunk, all, byId, unknown, reset, featured, search, img, frameName, hasFrames, photo, sprite, size, price, colorHex, name, model, ccShort, feedTitle, colorName, lensName, catOf, slug, url, adopt, hasPages, HINGE, BANDS, get m() { return S.m; }, _s: S };
})();
window.hoeFrameById = id => window.hoeCatalog.byId(id);
window.hoeFrameSize = f => `${f.size.lens} □ ${f.size.bridge} — ${f.size.temple}`;
// ---------------------------------------------------------------------------
// Front-view frame drawings (viewBox 0 0 240 100). The left half is drawn once
// and mirrored; the bridge sits in the middle and is drawn once.
// Materials are in the drawing itself:
//   acetate  — thick rim (.rim), a heavier brow along the top (.brow-line / .brow),
//              chunky bridge and temple, a hinge block at the outer corner
//   metal    — hairline rim (.rim--metal), nose-pad arms and pads, thin temple
//   browline — acetate brow + bridge over a metal lower rim
// Colours come from CSS variables so a parent can restyle them (hover, palettes):
//   --fc (frame), --fc2 (metal parts, defaults to --fc), --lens (lens fill)
// ---------------------------------------------------------------------------
window.HOE_SHAPES = {
  round: {
    kind: 'metal',
    side: '<circle class="rim rim--metal" cx="70" cy="54" r="33"/>'
        + '<path class="pad-arm" d="M100 61c5 2 8 5 9 10"/><ellipse class="pad" cx="110" cy="73" rx="2.4" ry="4.4" transform="rotate(-18 110 73)"/>'
        + '<rect class="hinge hinge--metal" x="28" y="40" width="9" height="5" rx="1"/><path class="temple temple--metal" d="M29 42 10 38"/>',
    mid: '<path class="bridge bridge--metal" d="M103 46c7-9 27-9 34 0"/>',
  },
  oval: {
    kind: 'acetate',
    side: '<ellipse class="rim" cx="70" cy="53" rx="37" ry="25"/><path class="brow-line" d="M44 35c8-6 44-6 52 0"/>'
        + '<rect class="hinge" x="26" y="40" width="10" height="9" rx="1.5"/><path class="temple" d="M28 44 8 40"/>',
    mid: '<path class="bridge" d="M104 46c8-8 24-8 32 0"/>',
  },
  square: {
    kind: 'acetate',
    side: '<rect class="rim rim--thick" x="34" y="23" width="72" height="60" rx="13"/><path class="brow-line brow-line--thick" d="M46 23h48"/>'
        + '<rect class="hinge" x="26" y="35" width="10" height="10" rx="1.5"/><path class="temple" d="M28 40 8 36"/>',
    mid: '<path class="bridge" d="M106 44c7-7 21-7 28 0"/>',
  },
  rect: {
    kind: 'acetate',
    side: '<rect class="rim" x="31" y="31" width="78" height="44" rx="9"/><path class="brow-line" d="M42 31h56"/>'
        + '<rect class="hinge" x="23" y="37" width="10" height="9" rx="1.5"/><path class="temple" d="M25 41 6 37"/>',
    mid: '<path class="bridge" d="M109 46c6-6 16-6 22 0"/>',
  },
  cateye: {
    kind: 'acetate',
    side: '<path class="rim" d="M26 28c26-6 66-3 82 5 3 25-7 47-37 47-30 0-43-20-45-52z"/>'
        + '<path class="brow" d="M18 22c30-9 66-6 92 6l-2 8c-27-10-60-12-84-5-3 1-5 1-6-9z"/>'
        + '<path class="temple" d="M20 26 4 24"/>',
    mid: '<path class="bridge" d="M108 44c6-7 18-7 24 0"/>',
  },
  aviator: {
    kind: 'metal',
    side: '<path class="rim rim--metal" d="M32 30c18-8 60-8 76 0 4 27-8 56-36 56-26 0-42-24-40-56z"/>'
        + '<path class="pad-arm" d="M103 55c4 3 6 7 7 12"/><ellipse class="pad" cx="111" cy="71" rx="2.4" ry="4.4" transform="rotate(-16 111 71)"/>'
        + '<rect class="hinge hinge--metal" x="25" y="29" width="8" height="5" rx="1"/><path class="temple temple--metal" d="M26 31 6 28"/>',
    mid: '<path class="bar" d="M90 24c16-5 44-5 60 0"/><path class="bridge bridge--metal" d="M108 34c6-6 18-6 24 0"/>',
  },
  browline: {
    kind: 'browline',
    side: '<path class="rim rim--metal" d="M36 37c0-5 4-9 11-9h54c6 0 9 4 9 9 0 25-12 43-38 43S36 62 36 37z"/>'
        + '<path class="pad-arm" d="M104 58c4 2 6 5 7 10"/><ellipse class="pad" cx="112" cy="72" rx="2.4" ry="4.4" transform="rotate(-18 112 72)"/>'
        + '<path class="brow" d="M30 42c1-12 8-18 20-18h56c6 0 9 3 9 8v6c-2-3-5-4-9-4H50c-8 0-13 3-14 12z"/>'
        + '<rect class="hinge" x="22" y="32" width="9" height="9" rx="1.5"/><path class="temple" d="M24 36 6 33"/>',
    mid: '<path class="bridge" d="M108 36c6-5 18-5 24 0"/>',
  },
  geo: {
    kind: 'acetate',
    side: '<path class="rim" d="M44 25l50-3 14 27-12 30-52 3-14-29z"/><path class="brow-line" d="M48 25l42-3"/>'
        + '<rect class="hinge" x="24" y="35" width="10" height="9" rx="1.5"/><path class="temple" d="M26 39 7 35"/>',
    mid: '<path class="bridge" d="M108 46c6-6 18-6 24 0"/>',
  },
};
window.HOE_SHAPE_ORDER = ['round', 'square', 'rect', 'cateye', 'aviator', 'browline', 'oval', 'geo'];
window.HOE_SHAPE_LABEL = { round: 'shape.round', square: 'shape.square', rect: 'shape.rect', cateye: 'shape.cateye', aviator: 'shape.aviator', browline: 'shape.browline', oval: 'shape.oval', geo: 'shape.geo' };

// where the light catches each lens: the glare sits in the upper-left quarter of the left lens and, mirrored
// through the bridge, of the right one (one light source for the whole drawing).
window.HOE_SHAPE_GLARE = { round: [57, 40], oval: [56, 41], square: [55, 38], rect: [54, 41], cateye: [52, 42], aviator: [55, 42], browline: [58, 42], geo: [54, 40] };

// the lens as a sheet of glass: the rim's own geometry, filled with --glass (a pale white) and no stroke,
// drawn under the rim so the rim's --lens tint (sun lenses, the darkened hover) sits on top of it
function glassOf(side) {
  const m = side.match(/<(circle|ellipse|rect|path)\s+class="rim[^"]*"[^>]*\/>/);
  return m ? m[0].replace(/class="rim[^"]*"/, 'class="glass"') : '';
}

// color: { c, c2, lens } sets inline colours. Pass nothing (or {}) to inherit --fc/--fc2/--lens from CSS,
// which is what lets a parent's :hover restyle the drawing. A transparent lens is not written inline, so a
// parent can still darken it (.is-sun, the card hover).
window.hoeFrameSVG = function (shape, color) {
  const key = window.HOE_SHAPES[shape] ? shape : 'rect';
  const s = window.HOE_SHAPES[key];
  const vars = [];
  if (color && color.c) vars.push(`--fc:${color.c}`);
  if (color && (color.c2 || color.c)) vars.push(`--fc2:${color.c2 || color.c}`);
  if (color && color.lens && color.lens !== 'transparent') vars.push(`--lens:${color.lens}`);
  const style = vars.length ? ` style="${vars.join(';')}"` : '';
  const glass = glassOf(s.side);
  const [gx, gy] = window.HOE_SHAPE_GLARE[key] || [56, 41];
  const glare = `<ellipse class="glare" cx="${gx}" cy="${gy}" rx="14" ry="4" transform="rotate(-18 ${gx} ${gy})"/>`
    + `<ellipse class="glare" cx="${240 - gx}" cy="${gy}" rx="14" ry="4" transform="rotate(-18 ${240 - gx} ${gy})"/>`;
  return `<svg class="frame frame--${s.kind}" viewBox="0 0 240 100"${style} aria-hidden="true">`
    + `<g>${glass}${s.side}</g><g transform="translate(240 0) scale(-1 1)">${glass}${s.side}</g>${s.mid}${glare}</svg>`;
};

// restyle a drawing in place (the colour swatches of a card, the colour picker of the product page):
// writes --fc / --fc2 / --lens on the svg; the CSS transition on every part does the 300 ms cross-fade.
window.hoeSetFrameColor = function (svgEl, color) {
  if (!svgEl || !color) return;
  svgEl.style.setProperty('--fc', color.c || '');
  svgEl.style.setProperty('--fc2', color.c2 || color.c || '');
  if (color.lens && color.lens !== 'transparent') svgEl.style.setProperty('--lens', color.lens);
  else svgEl.style.removeProperty('--lens');
};

// ---------------------------------------------------------------------------
// A temple arm seen from the inside (viewBox 0 0 640 150): hinge barrel and
// screw, the arm tapering to the bend behind the ear, and the tip.
// nums: the printed size, e.g. "52 □ 18 — 140". id: optional id for the text node
// so a page can update the numbers live.
// ---------------------------------------------------------------------------
// opts.marks: gold marks under the three printed numbers (lens width, bridge, temple length).
window.hoeTempleSVG = function (nums, id, opts) {
  const idAttr = id ? ` id="${id}"` : '';
  const parts = String(nums).split(/\s+/);   // e.g. ["52", "□", "18", "—", "140"]
  const marks = opts && opts.marks && parts.length === 5
    ? `<g class="temple-nums-marks" aria-hidden="true"><path class="temple-mark" d="M164 74h30M240 74h22M298 74h44"/></g>`
    : '';
  const text = parts.length === 5
    ? `<tspan x="179">${parts[0]}</tspan><tspan x="216">${parts[1]}</tspan><tspan x="251">${parts[2]}</tspan><tspan x="283">${parts[3]}</tspan><tspan x="320">${parts[4]}</tspan>`
    : nums;
  return `<svg class="temple-art" viewBox="0 0 640 150" aria-hidden="true">`
    + '<rect class="temple-hinge" x="6" y="33" width="20" height="37" rx="4"/>'
    + '<circle class="temple-screw" cx="16" cy="51.5" r="3.2"/>'
    + '<path class="temple-arm" d="M26 38H468c50 0 84 17 122 54l18 21c5 5 1 12-5 10l-15-12C551 81 519 65 468 65H26z"/>'
    + '<path class="temple-core" d="M40 51.5H150M352 51.5H460"/>'
    + `<text class="temple-nums"${idAttr} x="250" y="58" text-anchor="middle">${text}</text>`
    + marks
    + '</svg>';
};
