// The 404 of a frame we no longer sell (12/22). Google keeps sending people to its old address for weeks, and «this page doesn't exist»
// told them nothing: it now says the frame sold out and takes them to what we have of that brand today. The page still answers 404; a
// model that is on sale in another colour never gets here (the Worker sends it there, lib/optica/retiradas.gemelas in the Central).
(() => {
  const m = /^\/([a-z0-9-]+)-hoe-([mwks])-\d+\.html$/i.exec(location.pathname);
  const title = document.getElementById('nf-title');
  const main = title && title.closest('main');
  if (!m || !main || !window.hoeCatalog) return;
  const TXT = {
    en: { title: 'This frame is sold out', lead: 'We no longer have this one, but there are other {b} frames in stock right now.', sun: 'See {b} sunglasses', opt: 'See {b} eyeglasses' },
    es: { title: 'Este armazón se agotó', lead: 'Este ya no lo tenemos, pero ahora mismo hay otros armazones {b}.', sun: 'Ver gafas de sol {b}', opt: 'Ver espejuelos {b}' }
  };
  const slug = s => String(s).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();        // the Central's archivo_marca
  const there = url => fetch(url, { method: 'HEAD' }).then(r => r.ok).catch(() => false);
  window.hoeCatalog.manifest().then(async man => {
    const path = m[1].toLowerCase() + '-';
    const brand = ((man && man.facets && man.facets.brand) || []).filter(b => slug(b) && path.startsWith(slug(b) + '-')).sort((a, b) => b.length - a.length)[0];
    if (!brand) return;
    const kinds = m[2].toLowerCase() === 's' ? ['sun', 'opt'] : ['opt', 'sun'];
    let kind = null, url = '';
    for (const k of kinds) { url = slug(brand) + (k === 'sun' ? '-sunglasses.html' : '-eyeglasses.html'); if (await there(url)) { kind = k; break; } }
    if (!kind) return;
    const lead = main.querySelector('.lead'), btn = main.querySelector('.nf-actions .btn'), label = btn && btn.querySelector('span');
    if (!lead || !label) return;
    btn.href = url;
    const paint = () => {
      const t = TXT[document.documentElement.lang === 'es' ? 'es' : 'en'], put = s => s.replace(/\{b\}/g, brand);
      title.textContent = t.title; lead.textContent = put(t.lead); label.textContent = put(t[kind]);
    };
    [title, lead, label].forEach(el => el.removeAttribute('data-i18n'));
    paint();
    document.addEventListener('hoe:lang', paint);
  });
})();
