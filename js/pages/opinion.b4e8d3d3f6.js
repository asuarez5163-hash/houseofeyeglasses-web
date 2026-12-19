// Opinión (opinion.html, 12/19 PASO 22): el formulario al que lleva el pedido de opinión tras la entrega.
// Lee ?o=HOE-P-n&t=<firma>&n=<nombre e inicial>. Sin pedido o sin firma con forma válida: «enlace incompleto». Manda estrellas
// (obligatorias), titular, texto, nombre y «publicar» al Worker hoe-opiniones (POST /opinion, text/plain: sin preflight de CORS).
// El Worker comprueba la firma (solo opina quien compró; una vez por pedido, la última vale) y guarda; el Central la recoge y la
// publica tal como llegó, buena o mala, si el cliente dejó marcado «publicar». Nada aquí filtra por estrellas.
(() => {
  'use strict';
  const page = document.querySelector('main.op-page');
  if (!page) return;
  const API = 'https://hoe-opiniones.asuarez5163.workers.dev';
  const $ = s => document.querySelector(s);
  const T = k => (window.hoeT ? window.hoeT(k) : k);
  const L = () => (window.hoeLang ? window.hoeLang() : 'en');
  const fill = (s, map) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  const q = new URLSearchParams(location.search);
  const order = String(q.get('o') || '').trim().toUpperCase();
  const sig = String(q.get('t') || '').trim();
  const valid = /^HOE-P-\d{1,7}$/.test(order) && /^[A-Za-z0-9_-]{16,64}$/.test(sig);
  const show = id => ['#op-form-wrap', '#op-done', '#op-bad'].forEach(s => { $(s).hidden = s !== id; });
  if (!valid) { show('#op-bad'); return; }

  const form = $('#op-form'), msg = $('#op-msg'), send = $('#op-send'), sendT = $('#op-send-t');
  let kept = true;                                   // the visitor's «publish» choice, for the thank-you line (also after EN | ES)
  const paintOrder = () => { $('#op-order').textContent = fill(T('op.order'), { o: order }); $('#op-done-lead').textContent = T(kept ? 'op.thanksLead' : 'op.thanksPrivate'); };
  paintOrder();
  document.addEventListener('hoe:lang', paintOrder);
  const name = String(q.get('n') || '').trim().slice(0, 40);
  if (name) $('#op-name').value = name;
  show('#op-form-wrap');

  const say = text => { msg.textContent = text; msg.hidden = !text; };
  let busy = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (busy) return;
    const r = form.querySelector('input[name="rating"]:checked');
    if (!r) { say(T('op.needStars')); $('#op-r5').focus(); return; }
    say('');
    const publish = $('#op-publish').checked;
    const body = JSON.stringify({ o: order, t: sig, rating: Number(r.value), title: $('#op-headline').value.trim().slice(0, 80),
      text: $('#op-text').value.trim().slice(0, 2000), name: $('#op-name').value.trim().slice(0, 40), publish, lang: L() });
    busy = true; send.disabled = true; sendT.textContent = T('op.sending');
    fetch(API + '/opinion', { method: 'POST', mode: 'cors', credentials: 'omit', headers: { 'Content-Type': 'text/plain' }, body })
      .then(res => res.json().catch(() => ({})).then(d => { if (!res.ok || !d.ok) throw new Error(d.error || ('HTTP ' + res.status)); return d; }))
      .then(() => {
        kept = publish; paintOrder();
        show('#op-done');
        window.scrollTo(0, 0);
      })
      .catch(err => { say(/firma|sesion|pedido/.test(String(err.message)) ? T('op.badLead') : T('op.err')); })
      .finally(() => { busy = false; send.disabled = false; sendT.textContent = T('op.send'); });
  });
})();
