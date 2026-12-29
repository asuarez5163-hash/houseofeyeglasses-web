// Carrito (carrito.html): una línea por paquete desde js/cart.js (localStorage 'hoe-cart'): la foto del armazón (vista 1 del
// sprite) sobre loseta --paper, nombre (= título del armazón en el feed de Google/Meta, en inglés: hoeCart.title; Meta lo compara
// con su catálogo), color · código · medida, precio real, "Lentes: uso · material · tratamientos", "Receta: OD/OI" con
// Editar (vuelve a producto.html?id=<sku>&edit=&step=3: el paso 3 es la receta), Quitar con confirmación en línea; a la derecha el resumen (armazones ·
// lentes · envío · TOTAL real) y un solo botón: hoeCart.pay() → el Central cobra el precio del Central y abre Stripe Checkout;
// si el cobro está apagado o el Central no contesta, el mismo botón abre el aviso honesto (WhatsApp con SKU · nombre · color ·
// precio). "Qué pasa después" en tres líneas.
// Vacío: el par de círculos, una línea, un botón y los tres armazones más vistos (localStorage hoe-view-<sku>) como .fcard.
(() => {
  'use strict';
  const page = document.querySelector('main.cart-page');
  if (!page || !window.hoeCart) return;
  const $ = (s, r = document) => r.querySelector(s);
  const T = k => (window.hoeT ? window.hoeT(k) : k);
  const L = () => (window.hoeLang ? window.hoeLang() : 'en');
  const esc = s => (window.hoeEsc ? window.hoeEsc(s) : String(s));
  const fill = (s, map) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const C = window.hoeCart;
  const CAT = window.hoeCatalog;
  const OPTS = window.HOE_LENS_OPTIONS || { uses: [], materials: [], coatings: [] };
  const loc = o => (o && (o[L()] || o.en)) || { name: '' };
  const find = (kind, id) => (OPTS[kind] || []).find(x => x.id === id);
  const MINUS = '−';
  const s = v => (!v || Number(v) === 0 ? '0.00' : (Number(v) > 0 ? '+' : MINUS) + Math.abs(Number(v)).toFixed(2));

  const list = $('#cart-list');
  const RXS = window.hoeRxStates;
  const stateName = c => (RXS ? RXS.nameOf(c, L()) : c);
  // what still blocks the payment: no ZIP yet (older carts), or an item that needs the eye doctor in this state; each message links to the step that fixes it
  // back to the frame's page to edit: its own static page when the line knows it (it.u, saved when it was added), else the old ?id= one
  const frameHref = (it, query) => (it.u ? `${it.u}.html?${query}` : `producto.html?id=${encodeURIComponent(it.sku)}&${query}`);
  const editHref = (it, step) => frameHref(it, `edit=${encodeURIComponent(it.id)}&step=${step}`);
  function blocker() {
    const items = C.get().items, sh = C.ship();
    if (!items.length) return null;
    if (!sh && C.needsShip()) return { text: T('cart.needZip'), href: editHref(items.find(C.needsRx), 3) };   // 12/20: only with a prescription; the ZIP is in step 3
    const noFile = items.find(C.fileMissing);
    if (noFile) return { text: T('cart.needFile'), href: editHref(noFile, 3) };
    const noPd = items.find(C.pdMissing);
    if (noPd) return { text: T('cart.needPd'), href: editHref(noPd, 3) };
    const noDoc = items.find(C.proofMissing);
    if (noDoc) return { text: fill(T('cart.needDoc'), { state: stateName(sh.state) }), href: editHref(noDoc, 3) };
    return null;
  }
  function paintShip() {
    const sh = C.ship(), el = $('#cart-shipto'), msg = $('#cart-rx-msg'), first = C.get().items[0];
    el.hidden = !sh || !first;
    if (sh && first) el.innerHTML = `${esc(fill(T('cart.shipTo'), { zip: sh.zip, state: stateName(sh.state) }))} · <a class="link-u" href="${esc(editHref(C.get().items.find(C.needsRx) || first, 3))}">${esc(T('cart.shipChange'))}</a>`;   // 12/20: the ZIP is in the prescription step
    const b = blocker();
    msg.hidden = !b;
    msg.innerHTML = b ? `${esc(b.text)} <a class="link-u" href="${esc(b.href)}">${esc(T('cart.fixIt'))}</a>` : '';
  }
  let confirming = null;   // id of the line with the "remove?" question open

  const eye = r => (r ? `${s(r.sph)}${Number(r.cyl) ? ` ${s(r.cyl)}×${r.axis || '—'}` : ''}` : '0.00');
  function rxText(it) {
    const rx = it.rx || {};
    if (rx.path === 'none' || it.use === 'non-rx') return T('cart.rxNone');
    if (it.use === 'readers') return fill(T('cart.readers'), { p: rx.readers || '' });
    if (rx.path === 'upload') { if (!C.hasFile(it)) return T('cart.rxUpAgain'); const p = C.pdText(rx.pd); return `${T('cart.rxUp')} (${rx.file.name || '—'})${p ? ` · ${T('cart.pd')} ${p}` : ''}`; }   // 12/20: «uploaded» only with a file
    const pdt = C.pdText(rx.pd);
    const pd = pdt ? `${T('cart.pd')} ${pdt}` : T('cart.pdStore');
    const doc = rx.doc && rx.doc.name ? ` · ${fill(T('cart.docIs'), { name: rx.doc.name })}` : '';
    return `${T('rx.od')} ${eye(rx.od)} / ${T('rx.os')} ${eye(rx.os)} · ${pd}${doc}`;
  }
  const sizeOf = it => (it.size ? `${it.size.lens} □ ${it.size.bridge} ${it.size.temple}` : '');
  function line(it) {
    const use = find('uses', it.use), mat = find('materials', it.material);
    // every coating in the line is one the customer chose and pays for (since 11/04 none is included: js/pages/producto.js
    // LOCKED = []), so all of them are listed; before 11/18 anti-reflective and scratch were hidden here as if included
    const extras = (it.coatings || []).map(id => find('coatings', id) || find('choices', id)).filter(Boolean).map(c => loc(c).name);   // 12/28: choices = the colour of a polarized lens, the colour and style of a tint
    const tier = it.use === 'progressive' ? find('tiers', it.tier || 'estandar') : null;
    const lenses = [loc(use).name, tier ? loc(tier).name : '', loc(mat).name, ...extras].filter(Boolean).join(' · ');
    return `<li class="cart-line" data-id="${esc(it.id)}">
      <div class="cart-line-art"><span class="cart-line-img" role="img" aria-label="${esc(C.title(it))}" style="background-image:url('${esc(it.img)}')"></span></div>
      <div class="cart-line-main">
        <div class="cart-line-top"><span class="cart-line-name">${esc(C.title(it))}</span><span class="cart-line-amt">${C.wasHtml ? C.wasHtml(it, 'cart-line-was') : ''}<span class="cart-line-price">${C.price(it.price)}</span></span></div>
        <p class="cart-line-meta">${esc(C.colorOf(it))}${it.cc ? ` · ${esc(it.cc)}` : ''} · ${esc(T('band.' + it.band))} · ${esc(sizeOf(it))}</p>
        <p class="cart-line-meta"><span class="k">${T('cart.lenses')}:</span> ${esc(lenses)} · ${esc(T('prod.included'))}</p>
        <p class="cart-line-meta cart-line-rx"><span class="k">${T('cart.rx')}:</span> <b>${esc(rxText(it))}</b> <a class="cart-line-edit" href="${esc(editHref(it, 3))}">${T('cart.edit')}</a></p>
        <p class="cart-line-actions"><button type="button" data-ask="${esc(it.id)}">${T('cart.remove')}</button></p>
        <p class="cart-confirm" data-confirm="${esc(it.id)}"${confirming === it.id ? '' : ' hidden'}><span>${T('cart.removeQ')}</span><button type="button" data-yes="${esc(it.id)}">${T('cart.yes')}</button><button type="button" data-no="${esc(it.id)}">${T('cart.no')}</button></p>
      </div>
    </li>`;
  }

  // the empty cart is not a hole: the three frames looked at most (localStorage hoe-view-<sku>, producto.js), else the best sellers
  const seen = $('#cart-seen'), seenGrid = $('#cart-seen-grid');
  let seenList = null;
  function mostViewed() {
    if (!CAT) return Promise.resolve([]);
    const views = [];
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('hoe-view-')) views.push([k.slice(9), Number(localStorage.getItem(k)) || 0]); } } catch (e) { /* per visit */ }
    const top = views.filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id]) => id);
    return Promise.all(top.map(id => CAT.byId(id))).then(found => {
      const ok = found.filter(f => f && Number(f.st) > 0).slice(0, 3);
      if (ok.length >= 3) return ok;
      return CAT.featured().then(f => ok.concat(f.filter(x => !ok.includes(x))).slice(0, 3));   // fewer than three seen: the best sellers fill the row
    });
  }
  function paintSeen() {
    if (!seenList || !seenList.length) { seen.hidden = true; return; }
    seen.hidden = false;
    seenGrid.innerHTML = seenList.map(f => window.hoeFrameCard(f)).join('');
    delete seenGrid.dataset.revealed;
    if (window.hoeMotion) window.hoeMotion.reveal(seenGrid);
  }
  function renderSeen(show) {
    if (!seen || !window.hoeFrameCard) return;
    if (!show) { seen.hidden = true; return; }
    if (seenList) { paintSeen(); return; }
    mostViewed().then(l => { seenList = l; paintSeen(); });
  }

  const proto = $('#cart-proto');
  // cfg: the Central's answer to /config ({ pagos, envio, modo }) · undefined = still asking · null = no answer (WhatsApp mode)
  let cfg;
  const canPay = () => !!(cfg && cfg.pagos);
  const shipping = () => (canPay() ? Number(cfg.envio) || 0 : 0);
  let why = '';
  function paintEmptyNote() { const n = $('#cart-empty-cleaned'); if (n) { n.hidden = !(why || C.dropped()); n.textContent = why || T('cart.cleaned'); } }
  function render() {
    const d = C.get();
    const n = d.items.length;
    $('#cart-wrap').hidden = n === 0 || !proto.hidden;
    $('#cart-page-empty').hidden = n > 0 || !proto.hidden;
    renderSeen(n === 0 && proto.hidden);
    list.innerHTML = d.items.map(line).join('');
    // the line under the headline and the first row of the summary carry the count; the total is the sum of the real prices (+ shipping when the card checkout is open)
    $('#cart-count-line').textContent = n === 1 ? T('cart.count1') : fill(T('cart.count'), { n });
    $('#cart-sum-n').textContent = String(n);
    const ship = $('#cart-sum-ship');
    if (cfg === undefined) ship.textContent = T('cart.shipCalc');
    else if (canPay()) ship.textContent = shipping() ? C.price(shipping()) : T('cart.shipFree');
    else ship.textContent = T('cart.sumShipV');
    $('#cart-sum-total-v').textContent = C.price(C.total() + shipping());
    $('#cart-pay-note').hidden = !canPay();
    paintShip();
    const cleaned = $('#cart-cleaned'); if (cleaned) { cleaned.hidden = !C.dropped(); cleaned.textContent = T('cart.cleaned'); }
    paintEmptyNote();
    document.title = T('cart.meta');
  }

  list.addEventListener('click', e => {
    const ask = e.target.closest('[data-ask]'); if (ask) { confirming = ask.dataset.ask; const p = $(`[data-confirm="${CSS.escape(confirming)}"]`); p.hidden = false; p.querySelector('[data-yes]').focus({ preventScroll: true }); return; }
    const no = e.target.closest('[data-no]'); if (no) { confirming = null; $(`[data-confirm="${CSS.escape(no.dataset.no)}"]`).hidden = true; $(`[data-ask="${CSS.escape(no.dataset.no)}"]`).focus({ preventScroll: true }); return; }
    const yes = e.target.closest('[data-yes]');
    if (yes) {
      const li = yes.closest('.cart-line');
      confirming = null;
      if (reduced.matches) { C.remove(yes.dataset.yes); return; }
      li.classList.add('is-leaving');
      setTimeout(() => C.remove(yes.dataset.yes), 200);
    }
  });

  // the honest note: the WhatsApp message carries SKU · name · colour · price per line and the total.
  // down = the Central did not answer or refused (other words: "unavailable right now"), else the cobro is simply off
  function showProto(down) {
    const d = C.get();
    const lines = d.items.map(it => `• ${it.sku} · ${it.name} · ${C.colorOf(it)}${it.cc ? ` (${it.cc})` : ''} · ${C.price(it.price)}`).join('\n');
    const msg = L() === 'es'
      ? `Hola, quiero apartar:\n${lines}\nTotal: ${C.price(C.total())}`
      : `Hi, I’d like to reserve:\n${lines}\nTotal: ${C.price(C.total())}`;
    $('#cart-proto-wa').href = 'https://wa.me/17863166252?text=' + encodeURIComponent(msg);
    $('#cart-proto-h').textContent = T(down ? 'cart.payDownTitle' : 'cart.protoTitle');
    $('#cart-proto .lead').textContent = T(down ? 'cart.payDownLead' : 'cart.protoLead');
    proto.hidden = false; render();
    setTimeout(() => { proto.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'auto' : 'smooth' }); proto.focus({ preventScroll: true }); }, 30);
  }
  const btn = $('#cart-checkout');
  const msgEl = $('#cart-pay-msg');
  // 12/22: when what was removed was the only thing in the cart, the summary is gone and nobody could read why: the empty cart says it too
  const say = txt => { why = txt || ''; msgEl.hidden = !why; msgEl.textContent = why; paintEmptyNote(); };
  function busy(on) {
    btn.setAttribute('aria-busy', on ? 'true' : 'false');
    btn.disabled = !!on;
    btn.querySelector('span').textContent = on ? T('cart.paying') : T('cart.checkout');
  }
  // checkout → the Central creates the Stripe session and we go there; 409 = a price changed (the cart refreshes itself);
  // 400 'no_disponible' = a frame is gone (removed from the cart); anything else = WhatsApp with the "down" words
  btn.addEventListener('click', () => {
    if (btn.disabled) return;
    say('');
    const block = blocker();
    if (block) { paintShip(); $('#cart-rx-msg').scrollIntoView({ block: 'center', behavior: reduced.matches ? 'auto' : 'smooth' }); return; }
    if (!canPay()) { showProto(cfg === null); return; }
    if (cfg.checkout === 'elements') { location.href = 'pago.html'; return; }   // the payment page inside the site (Worker updated); else the hosted Stripe page below
    busy(true);
    C.pay().then(r => {
      if (!r || !r.url) throw new Error('sin url');
      location.href = r.url;                                   // Stripe Checkout (card, address); back to gracias.html?s=…
    }).catch(err => {
      busy(false);
      const data = (err && err.data) || {};
      if (err && err.status === 409 && Array.isArray(data.items)) {
        data.items.forEach(p => C.get().items.filter(it => it.sku === p.sku).forEach(it => C.update(it.id, { price: Number(p.precio) || it.price, listPrice: 0 })));   // 12/19: a changed price drops the strikethrough
        say(T('cart.priceChanged')); render(); return;
      }
      if (err && err.status === 400 && data.error === 'receta_archivo' && Array.isArray(data.items)) {
        C.dropFiles(data.items.map(p => p.sku)); render(); return;                      // the uploaded file expired: the notice asks to upload it again
      }
      if (err && err.status === 400 && data.error === 'no_disponible' && Array.isArray(data.items)) {
        const gone = new Set(data.items.filter(p => p.motivo !== 'precio').map(p => p.sku));
        C.get().items.filter(it => gone.has(it.sku)).forEach(it => C.remove(it.id));
        data.items.filter(p => p.motivo === 'precio').forEach(p => C.get().items.filter(it => it.sku === p.sku).forEach(it => C.update(it.id, { price: Number(p.precio) || it.price, listPrice: 0 })));
        say(T(data.items.some(p => p.motivo === 'sin_receta') ? 'cart.noRx' : 'cart.unavailable')); render(); return;   // 12/22: one-lens sunglasses take no prescription
      }
      if (err && err.status === 503 && data.error === 'apagado') { cfg = Object.assign({}, cfg, { pagos: false }); render(); showProto(false); return; }
      showProto(true);
    });
  });
  $('#cart-proto-back').addEventListener('click', () => { proto.hidden = true; render(); btn.focus({ preventScroll: true }); });
  C.config().then(c => { cfg = c; render(); });
  // pago.html sent the visitor back with a note (a price changed · a frame is gone)
  try { const flash = sessionStorage.getItem('hoe-pay-flash'); if (flash) { sessionStorage.removeItem('hoe-pay-flash'); say(T(flash)); } } catch (e) { /* private mode */ }

  document.addEventListener('hoe:cart', render);
  document.addEventListener('hoe:lang', render);
  render();
})();
