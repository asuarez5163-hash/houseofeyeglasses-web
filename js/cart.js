// Carrito compartido: un solo almacén en localStorage ('hoe-cart'), leído por el cajón #cart del encabezado en todas las
// páginas y por carrito.html. Cada paquete = armazón real { sku, name, colorName {en,es}, colorKey, cc, img, price, band, size }
// + lentes { use, material, coatings, rx }. Un ítem sin sku (del prototipo anterior) se descarta al leer, con aviso.
// Pago: window.hoeCart.pay() manda los paquetes (sku + lentes + receta) al Worker de Cloudflare que despliega el Central, que
// cobra EL PRECIO DEL CATÁLOGO PUBLICADO y abre Stripe Checkout; el Central lee el pago en Stripe y lo anota como pedido.
// config() dice si el cobro está abierto y el envío.
(() => {
  const KEY = 'hoe-cart';
  const API = 'https://hoe-pagos.asuarez5163.workers.dev';    // Cloudflare Worker deployed by the Central (scripts/cloudflare/pagos-worker.js)
  const T = k => (window.hoeT ? window.hoeT(k) : k);
  const L = () => (window.hoeLang ? window.hoeLang() : 'en');
  const fill = (s, map) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let dropped = 0;                                              // older items (no sku) removed on this visit

  // the ZIP (and its state) is one per cart: the visitor gives it in step 1 of the lens configurator; it decides whether the eye doctor is asked for
  const cleanShip = o => (o && typeof o === 'object' && /^\d{5}$/.test(String(o.zip)) && /^[A-Z]{2}$/.test(String(o.state)) ? { zip: String(o.zip), state: String(o.state) } : null);
  function read() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || 'null');
      const items = d && Array.isArray(d.items) ? d.items : [];
      const keep = items.filter(i => i && typeof i === 'object' && typeof i.sku === 'string' && i.sku);
      if (keep.length !== items.length) {
        dropped += items.length - keep.length;
        try { localStorage.setItem(KEY, JSON.stringify({ items: keep })); } catch (e) { /* storage blocked */ }
      }
      return { items: keep, ship: cleanShip(d && d.ship) };
    } catch (e) { return { items: [], ship: null }; }
  }
  function write(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage blocked: the cart lives for this page only */ }
    memory = data;
    document.dispatchEvent(new CustomEvent('hoe:cart', { detail: data }));
  }
  let memory = read();
  const get = () => memory;
  // Google Analytics (si la página lo carga: build.py GA_ID): add_to_cart · begin_checkout aquí, purchase en js/pages/gracias.js
  const ga = (ev, params) => { try { if (typeof window.gtag === 'function') window.gtag('event', ev, params); } catch (e) { /* nunca rompe la compra */ } };
  const gaItems = items => items.map(it => ({ item_id: it.sku, item_name: it.name, price: Number(it.price) || 0, quantity: 1 }));
  const add = item => { const d = get(); item.id = item.id || ('p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)); d.items.push(item); write(d); ga('add_to_cart', { currency: 'USD', value: Number(item.price) || 0, items: gaItems([item]) }); return item.id; };
  const remove = id => { const d = get(); d.items = d.items.filter(i => i.id !== id); write(d); };
  const update = (id, patch) => { const d = get(); const it = d.items.find(i => i.id === id); if (it) Object.assign(it, patch); write(d); };
  const clear = () => write({ items: [], ship: get().ship || null });   // the ZIP stays for the next purchase
  const ship = () => null;   // 12/28 (Armando: «quita el zip code»): the ZIP code is no longer asked in the lens steps, so the cart has none to show, to require or to send (an older cart may still carry one: it is ignored)
  const setShip = o => { const s = cleanShip(o); if (!s) return; const d = get(); d.ship = s; write(d); };
  // PD as the cart shows it: "31.5/32" (one per eye), "63" (one number) or '' (not given: the store measures it)
  const pdText = pd => (pd && pd.mode === 'own' ? (pd.kind === 'one' || !(pd.od && pd.os) ? (pd.total || '') : `${pd.od}/${pd.os}`) : '');
  // items that still lack the eye doctor where the ZIP's state asks for it (table: js/data/rx-states.js; loaded by the pages that call this)
  // 12/20 (Armando, fix 5): the uses that need a prescription (the configurator's needsDoctor: single, progressive, office); only they need
  // the ZIP, and only where one of them is in the cart is the ZIP asked before paying. Non-prescription glasses never ask for it.
  const RX_USES = ['single', 'progressive', 'office'];
  const needsRx = it => RX_USES.includes(it.use);
  const needsShip = () => false;   // 12/28: no ZIP code is required any more (see ship)
  const needsDoc = it => { const sh = ship(), R = window.hoeRxStates; return !!(sh && R && R.strict(sh.state) && needsRx(it)); };
  const hasDoc = it => { const d = it.rx && it.rx.doc; return !!(d && String(d.name || '').trim().length >= 2 && String(d.phone || '').replace(/\D/g, '').length >= 10); };
  // 12/20 (fix 5: «mensajes falsos de prescription uploaded»): the Worker keeps an uploaded file 30 days, so a file older than 29 days is
  // treated as gone (upload again) and never shown as «uploaded». Its time: file.at (since 12/20) or, for an older line, when the line
  // was added (its id starts with Date.now() in base 36).
  const FILE_MS = 29 * 864e5;
  const lineTime = id => { const m = /^p([0-9a-z]{8})/.exec(String(id || '')); const t = m ? parseInt(m[1], 36) : 0; return t > 1.6e12 && t < Date.now() + 864e5 ? t : 0; };
  const fileFresh = (f, id) => { const at = Number(f && f.at) || lineTime(id); return !at || Date.now() - at < FILE_MS; };
  const rxHasFile = (rx, id) => !!(rx && rx.path === 'upload' && rx.file && rx.file.id && fileFresh(rx.file, id));
  const hasFile = it => rxHasFile(it.rx, it.id);
  const fileMissing = it => !!(it.rx && it.rx.path === 'upload') && !hasFile(it);      // uploaded and then gone (30 days) → upload again
  const pdMissing = it => needsRx(it) && !pdText(it.rx && it.rx.pd);                  // the PD is always the visitor's own (nobody measures it for them)
  const proofMissing = it => needsDoc(it) && !hasDoc(it) && !hasFile(it);           // an uploaded copy, or typed numbers with the doctor
  const rxIssues = () => get().items.filter(it => fileMissing(it) || pdMissing(it) || proofMissing(it));
  // the Worker said an uploaded file is gone: those items keep the rest and ask for the file again
  const dropFiles = skus => { const set = new Set(skus); get().items.filter(it => set.has(it.sku) && it.rx && it.rx.path === 'upload').forEach(it => update(it.id, { rx: Object.assign({}, it.rx, { file: null }) })); };
  const count = () => get().items.length;
  const total = () => get().items.reduce((a, i) => a + (Number(i.price) || 0), 0);
  const price = n => (window.hoeCatalog ? window.hoeCatalog.price(n) : '$' + n);
  // 12/19 (PASO 7): the regular price of a line, struck through = the line with its frame at the regular price (it.listPrice, the
  // B2B Frames MSRP the product page saves only when it is above the frame price) and the same lenses. 0 = one price. Only shown:
  // what is charged is still it.price (pay() sends nothing else).
  const wasOf = it => { const lp = Number(it && it.listPrice) || 0, fp = Number(it && it.framePrice) || 0; return fp > 0 && lp > fp ? (Number(it.price) || 0) + lp - fp : 0; };
  const wasHtml = (it, cls) => { const w = wasOf(it); return w ? `<s class="${cls}"><span class="visually-hidden">${esc(T('prod.was'))}</span>${price(w)}</s> ` : ''; };
  const colorOf = it => { const c = it.colorName; return (c && typeof c === 'object' ? (c[L()] || c.en) : c) || T('color.' + it.colorKey); };
  // the name a line SHOWS (cart page, this drawer, pago.html) = the frame's title in the Google/Meta feed, in English whatever the
  // language (hoeCatalog.feedTitle): Meta checks the cart against its catalog. Made from the line itself: its name (hoeCatalog.name
  // of the frame), the colour in English (colorName.en = colRaw.en or the key, as the feed) and the supplier's code; sunglasses =
  // SKU HOE-S-… (the Central gives S only to sunglasses). it.name stays as it is (Analytics, the WhatsApp note); the order sent to
  // the Worker carries no name
  const title = it => {
    const K = window.hoeCatalog, c = it.colorName;
    if (!K || !K.feedTitle) return String(it.name || '');
    return K.feedTitle(it.name, (c && typeof c === 'object' ? c.en : c) || it.colorKey || '', it.cc, K.catOf(it.sku) === 'sun');
  };
  const lineImg = it => `<span class="cart-mini-img" role="img" aria-label="${esc(title(it))}" style="background-image:url('${esc(it.img)}')"></span>`;

  // the lens options are the single source (js/data/lenses.js); the cart only keeps ids
  const lensName = (kind, id) => {
    const o = window.HOE_LENS_OPTIONS && window.HOE_LENS_OPTIONS[kind] && window.HOE_LENS_OPTIONS[kind].find(x => x.id === id);
    return o ? (o[L()] || o.en).name : id;
  };
  // "Progressive · Premium" (the tier only for progressive; an older item without one is Standard)
  const useLine = it => lensName('uses', it.use) + (it.use === 'progressive' ? ` · ${lensName('tiers', it.tier || 'estandar')}` : '');
  // one line for a saved prescription: "OD −2.00 / OS −1.50 · PD 31/31" (or "PD missing")
  const rxLine = (rx, use, id) => {
    if (!rx || rx.path === 'none' || use === 'non-rx') return T('cart.rxNone');
    if (use === 'readers') return `+${rx.readers || ''}`;
    if (rx.path === 'upload') { if (!rxHasFile(rx, id)) return T('cart.rxUpAgain'); const p = pdText(rx.pd); return `${T('cart.rxUp')}${p ? ` · PD ${p}` : ''}`; }
    const s = v => (!v || Number(v) === 0 ? '0.00' : (Number(v) > 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2));
    const pdt = pdText(rx.pd);
    const pd = pdt ? `PD ${pdt}` : T('cart.pdStore');
    return `${T('rx.od')} ${s(rx.od && rx.od.sph)} / ${T('rx.os')} ${s(rx.os && rx.os.sph)} · ${pd}`;
  };

  // ---------- header drawer ----------
  const drawer = document.getElementById('cart');
  const countEl = document.querySelector('.cart-count');
  let list = null;
  function renderDrawer() {
    const d = get();
    if (countEl) { countEl.textContent = String(d.items.length); countEl.classList.toggle('has-items', d.items.length > 0); }
    if (!drawer) return;
    const empty = drawer.querySelector('.cart-empty');
    if (!list) {
      list = document.createElement('div');
      list.className = 'cart-mini';
      drawer.appendChild(list);
    }
    const warn = dropped ? `<p class="cart-mini-note cart-mini-note--warn">${esc(T('cart.cleaned'))}</p>` : '';
    if (!d.items.length) { if (empty) empty.hidden = false; list.hidden = !dropped; list.innerHTML = warn; return; }
    if (empty) empty.hidden = true;
    list.hidden = false;
    list.innerHTML = `<ul class="cart-mini-list">${d.items.map(it => `
      <li class="cart-mini-line" data-id="${esc(it.id)}">
        <span class="cart-mini-art">${lineImg(it)}</span>
        <span class="cart-mini-meta">
          <b style="font-size:calc(var(--fs-title, 21px) - 2px)">${esc(title(it))}</b>
          <span>${esc(colorOf(it))} · ${esc(T('band.' + it.band))} · ${esc(useLine(it))}</span>
          <span class="cart-mini-price">${wasHtml(it, 'cart-mini-was')}${price(it.price)} · ${esc(T('prod.included'))}</span>
        </span>
        <button type="button" class="cart-mini-x" data-remove="${esc(it.id)}" aria-label="${esc(T('cart.remove'))}: ${esc(title(it))}">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg>
        </button>
      </li>`).join('')}</ul>
      <p class="cart-mini-total"><span>${esc(T('cart.total'))}</span><b>${price(total())}</b></p>
      <a class="btn btn-gold cart-mini-go" href="carrito.html"><span>${esc(T('cart.view'))}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11.5 5.5 16 10l-4.5 4.5"/></svg></a>
      ${warn}<p class="cart-mini-note">${esc(T('cart.proto'))}</p>`;
  }
  drawer?.addEventListener('click', e => {
    const b = e.target.closest('[data-remove]');
    if (b) remove(b.dataset.remove);
  });
  document.addEventListener('hoe:cart', renderDrawer);
  document.addEventListener('hoe:lang', renderDrawer);
  // another tab changed the cart
  window.addEventListener('storage', e => { if (e.key === KEY) { memory = read(); renderDrawer(); document.dispatchEvent(new CustomEvent('hoe:cart', { detail: memory })); } });
  renderDrawer();

  // ---------- payment (the Central creates the Stripe Checkout session; the browser only carries the cart) ----------
  const fetchJson = (url, opts, ms) => {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const t = setTimeout(() => ctl && ctl.abort(), ms || 8000);
    return fetch(url, Object.assign({ signal: ctl ? ctl.signal : undefined, mode: 'cors', credentials: 'omit' }, opts || {}))
      .then(r => r.json().catch(() => ({})).then(data => { if (!r.ok) { const e = new Error(data.mensaje || ('HTTP ' + r.status)); e.status = r.status; e.data = data; throw e; } return data; }))
      .finally(() => clearTimeout(t));
  };
  let cfgP = null;
  const config = () => cfgP || (cfgP = fetchJson(API + '/config', { method: 'GET' }, 6000).catch(() => null));   // null = the Central did not answer
  // opts.ui = 'elements' → the Worker answers { clientSecret } for the on-site payment page (pago.html); without it, { url } (hosted Stripe Checkout)
  const pay = opts => {
    if ((needsShip() && !ship()) || rxIssues().length) { const e = new Error('rx'); e.data = { error: 'rx_pendiente' }; return Promise.reject(e); }   // ZIP and (where asked) eye doctor are required before paying
    const items = get().items.map(it => ({ id: it.id, sku: it.sku, price: it.price, use: it.use, ...(it.use === 'progressive' ? { tier: it.tier || 'estandar' } : {}), material: it.material, coatings: it.coatings || [], rx: it.rx || { path: 'none' } }));
    const body = { items, lang: L(), ship: ship() };
    if (opts && opts.ui) body.ui = opts.ui;
    ga('begin_checkout', { currency: 'USD', value: total(), items: gaItems(get().items) });
    return fetchJson(API + '/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, 20000);
  };
  const order = sid => fetchJson(API + '/pedido?s=' + encodeURIComponent(sid), { method: 'GET' }, 20000);

  window.hoeCart = { get, add, remove, update, clear, count, total, price, wasOf, wasHtml, colorOf, title, lensName, rxLine, fill, useLine, ship, setShip, pdText, rxIssues, pdMissing, proofMissing, fileMissing, dropFiles, needsShip, needsRx, hasFile, dropped: () => dropped, KEY, API, config, pay, order };
})();
