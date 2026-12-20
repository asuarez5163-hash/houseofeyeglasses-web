// Thank-you page (gracias.html): Google Customer Reviews opt-in (Merchant Center 5901112580). When the payment is
// confirmed (js/pages/gracias.js shows #thanks-ok) this asks the Worker for the order once more — the buyer's email
// travels only in that answer (`mail`) — and lets Google offer the buyer its survey: order reference, email, country and
// the date the order should have arrived (12/19 PASO 12: the latest of legal.html §6, see arrival()). Google asks the
// buyer for consent in its own dialog and nothing is sent to anyone if the buyer says no. Once per payment session.
// A new file, not js/pages/gracias.js. A failure here never touches the page.
(() => {
  'use strict';
  const ok = document.getElementById('thanks-ok');
  const C = window.hoeCart;
  const sid = new URLSearchParams(location.search).get('s') || '';
  if (!ok || !C || typeof C.order !== 'function' || !/^cs_(test|live)_[A-Za-z0-9]{10,}$/.test(sid)) return;
  const KEY = 'hoe-gcr-' + sid;
  let done = false;
  // 12/19 PASO 12: legal.html §6 — up to 3 business days to ship a frame (up to 15 when the lab makes lenses), then up to 7 in
  // transit with UPS (12/19 Paso 12b); an order after 1:00 PM Eastern or on a weekend starts the next business day. Any lens but «Non-prescription» counts as lab.
  function arrival(items) {
    const lab = (items || []).some(it => it && it.lentes && !/^(Non-prescription|Sin graduación)/.test(it.lentes));
    const et = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
    const d = new Date(Date.UTC(et.getFullYear(), et.getMonth(), et.getDate()));
    const workday = x => x.getUTCDay() !== 0 && x.getUTCDay() !== 6;
    const next = x => { do { x.setUTCDate(x.getUTCDate() + 1); } while (!workday(x)); };
    if (!workday(d) || et.getHours() >= 13) next(d);
    for (let n = (lab ? 15 : 3) + 7; n > 0; n--) next(d);
    return d.toISOString().slice(0, 10);
  }
  // 12/19 PASO 22: a second ask for the order that failed once (a dropped connection, the Worker slow for a moment) left the buyer
  // without the survey for good (tested: the page showed the order, no survey). Now it asks again, up to 4 times in ~12 s.
  const ask = (n) => C.order(sid).catch(e => {
    if (n >= 3) throw e;
    return new Promise(res => setTimeout(res, 1500 * (n + 1))).then(() => ask(n + 1));
  });
  function offer() {
    if (done || ok.hidden) return;
    done = true;
    try { if (sessionStorage.getItem(KEY)) return; } catch (e) { /* private mode: offer it anyway */ }
    ask(0).then(r => {
      if (!r || r.estado !== 'pagado' || !r.mail) return;
      const eta = arrival(r.items);
      window.___gcfg = { lang: window.hoeLang && window.hoeLang() === 'es' ? 'es' : 'en_US' };
      window.renderOptIn = function () {
        window.gapi.load('surveyoptin', function () {
          window.gapi.surveyoptin.render({ merchant_id: 5901112580, order_id: String((r.pedidos && r.pedidos[0]) || r.ref || sid),
            email: r.mail, delivery_country: 'US', estimated_delivery_date: eta });
          try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* private mode */ }
        });
      };
      const s = document.createElement('script');
      s.src = 'https://apis.google.com/js/platform.js?onload=renderOptIn'; s.async = true; s.defer = true;
      document.head.appendChild(s);
    }).catch(() => { /* the page already shows the order */ });
  }
  new MutationObserver(offer).observe(ok, { attributes: true, attributeFilter: ['hidden'] });
  offer();
})();
