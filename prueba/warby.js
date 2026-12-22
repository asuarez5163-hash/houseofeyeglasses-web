/* Prueba «como Warby Parker» (12/22, Mando). SOLO se carga en el teléfono de quien abrió houseofeyeglasses.com/?prueba=warby
   (cookie hoe_prueba, 30 días); los clientes no la ven. Se apaga con ?prueba=no. No está aprobada: es para que Armando la pruebe.
   Arriba, bajo el logo, una fila fija: Eyeglasses · Sunglasses. En la lista: sin la foto grande, el título, una línea y
   Filters + Women · Men · Kids en una fila. La ficha queda como está. */
(function () {
  'use strict';
  try {
    var EYE = '/catalogo.html?cat=men,women,kids', SUN = '/catalogo.html?cat=sun';
    var q = new URLSearchParams(location.search);
    var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var isCat = file === 'catalogo.html';
    var cats = (q.get('cat') || '').split(',').filter(Boolean);
    var gen = q.get('wp') || '';                                   // sunglasses tab: women | men | kids (unisex count in both)
    var sunList = isCat && cats.length === 1 && (cats[0] === 'sun' || cats[0] === 'sunglasses');
    var eyeList = isCat && cats.length > 0 && cats.every(function (c) { return c === 'men' || c === 'women' || c === 'kids'; });
    var actual = sunList || file === 'sunglasses.html' || /-hoe-s-\d+\.html$/.test(file) ? 'sun'
      : eyeList || /-hoe-[mwk]-\d+\.html$/.test(file) ? 'eye' : '';
    var list = sunList || eyeList;

    // The catalog lists a sunglass under men/women too (cats ['men','sun']). Eyeglasses = no sunglasses; a sunglasses tab = only
    // that group. The catalog script reads its chunks with fetch(): this filters them before it sees them (only on these pages).
    var keep = eyeList ? function (f) { return !(f && ((Array.isArray(f.cats) && f.cats.indexOf('sun') >= 0) || /^HOE-S-/.test(f.id || ''))); }
      : (sunList && gen) ? function (f) { return !!(f && Array.isArray(f.cats) && f.cats.indexOf(gen) >= 0); } : null;
    if (keep && window.fetch) {
      var of = window.fetch;
      window.fetch = function () {
        return of.apply(this, arguments).then(function (r) {
          try {
            if (r && r.ok && /\.json(\?|$)/.test(String(r.url || ''))) {
              var j = r.json.bind(r);
              r.json = function () { return j().then(function (d) { return Array.isArray(d) && d.length && d[0] && d[0].id ? d.filter(keep) : d; }); };
            }
          } catch (e) { /* as it came */ }
          return r;
        });
      };
    }
    // the catalog rewrites the address from its own state: keep the tab (wp) in it
    if (sunList && gen && history.replaceState) {
      var rs = history.replaceState;
      history.replaceState = function (st, t, u) {
        try { if (typeof u === 'string' && u.indexOf('wp=') < 0) u += (u.indexOf('?') < 0 ? '?' : '&') + 'wp=' + gen; } catch (e) {}
        return rs.call(this, st, t, u);
      };
    }

    var css = [
      // 12/22 (2): the two doors must be seen at once — a drawing of each kind of lens (clear rims · tinted lenses) in the gold of the
      // logo, the word under it, a gold hairline under both and a gold hairline between them; the page you are on, gold and thicker.
      '.wp-row{display:flex;justify-content:center;padding:4px 0 0;border-bottom:1px solid rgba(201,163,90,.28)}',
      '.wp-row a{flex:0 1 50%;max-width:220px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:8px 0 11px;font:500 14px/1 var(--font-ui);letter-spacing:.22em;text-transform:uppercase;color:var(--ink);text-decoration:none;border-bottom:2px solid transparent;margin-bottom:-1px;text-shadow:0 1px 10px rgba(0,0,0,.55)}',
      '.wp-row a + a{border-left:1px solid rgba(201,163,90,.35)}',
      '.wp-row a.on{color:var(--gold);border-bottom-color:var(--gold)}',
      '.wp-ico{width:52px;height:20px;overflow:visible}',
      '.wp-ico .r{fill:none;stroke:var(--gold);stroke-width:1.6}',
      '.wp-ico .t{fill:#7d6a48;fill-opacity:.9;stroke:var(--gold);stroke-width:1.6}',
      '@media (min-width:861px){.wp-row{display:none}}',
      // the header box is 72px (56 once glass) and the hero slides under it by that much: on the phone the row lives INSIDE the box,
      // so the glass covers it, «hidden» (-110%) hides all of it and the heads move down by the same height
      '@media (max-width:860px){:root{--hdr-h:140px;--hdr-glass:124px}.site-header .header-bar{height:72px}.site-header.is-glass .header-bar{height:56px}}',
      '.main-nav a.on{color:var(--gold)}',
      'html.wp-list .catp-hero__media,html.wp-list .catp-hero__veil,html.wp-list #cat-head .kicker,html.wp-list .catp-count,html.wp-list .catp-sort,html.wp-list #cat-h1,html.wp-list .catp-sub,html.wp-list #cat-cats{display:none!important}',
      'html.wp-list .catp-hero{min-height:0!important;padding-top:28px!important;padding-bottom:6px!important;background:none!important}',
      'html.wp-list .catp-hero__copy{min-height:0!important;padding-top:0!important;padding-bottom:0!important}',
      '.wp-title{font:300 34px/1.1 var(--font-ui);color:var(--ink);margin:0 0 10px;letter-spacing:0}',
      '.wp-sub{font:300 16px/1.5 var(--font-ui);color:var(--ink-2,#cfc9bf);margin:0}',
      'html.wp-list .catp-bar__in{display:flex!important;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px 18px}',
      '.wp-tabs{display:flex;gap:26px;align-items:center;margin-left:auto}',
      '.wp-tabs a{font:400 13px/1 var(--font-ui);letter-spacing:.2em;text-transform:uppercase;color:var(--ink-2,#cfc9bf);text-decoration:none;padding-bottom:7px;border-bottom:1px solid transparent}',
      '.wp-tabs a.on{color:var(--gold);border-bottom-color:var(--gold)}',
      'html.wp-list .catp-chips{flex-basis:100%;order:3}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = 'wp-prueba';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
    if (list) document.documentElement.classList.add('wp-list');

    var link = function (href, txt, on) {
      return '<a href="' + href + '"' + (on ? ' class="on" aria-current="page"' : '') + '>' + txt + '</a>';
    };
    // a pair of glasses: clear rims (eyeglasses) or tinted lenses (sunglasses)
    var ico = function (sun) {
      var c = sun ? 't' : 'r';
      return '<svg class="wp-ico" viewBox="0 0 52 20" aria-hidden="true">' +
        '<rect class="' + c + '" x="3" y="3" width="19" height="14" rx="6"/><rect class="' + c + '" x="30" y="3" width="19" height="14" rx="6"/>' +
        '<path class="r" d="M22 8c1.6-2 6.4-2 8 0M3 6 0.8 4.5M49 6l2.2-1.5"/></svg>';
    };
    var puerta = function (href, txt, on, sun) {
      return '<a href="' + href + '"' + (on ? ' class="on" aria-current="page"' : '') + '>' + ico(sun) + '<span>' + txt + '</span></a>';
    };

    function fila() {
      var bar = document.querySelector('.site-header .header-bar');
      if (bar && !document.querySelector('.wp-row')) {
        var n = document.createElement('nav');
        n.className = 'wp-row';
        n.setAttribute('aria-label', 'Shop');
        n.innerHTML = puerta(EYE, 'Eyeglasses', actual === 'eye', false) + puerta(SUN, 'Sunglasses', actual === 'sun', true);
        bar.insertAdjacentElement('afterend', n);
      }
      var mn = document.querySelector('.main-nav ul');
      if (mn && !mn.dataset.wp) {
        mn.dataset.wp = '1';
        mn.innerHTML = '<li>' + link(EYE, 'Eyeglasses', actual === 'eye') + '</li><li>' + link(SUN, 'Sunglasses', actual === 'sun') + '</li>';
      }
      var dc = document.querySelector('#drawer .drawer-cats');
      if (dc && !dc.dataset.wp) {
        var items = dc.querySelectorAll(':scope > li');
        if (items.length >= 2) {
          dc.dataset.wp = '1';
          var put = function (li, href, txt) {
            var a = li.querySelector('a');
            if (!a) return;
            a.setAttribute('href', href);
            a.removeAttribute('data-i18n');
            var lbl = a.querySelector('[data-i18n]') || a;
            lbl.removeAttribute('data-i18n');
            lbl.textContent = txt;
          };
          put(items[0], EYE, 'Eyeglasses');
          put(items[1], SUN, 'Sunglasses');
          for (var i = 2; i < items.length; i++) items[i].style.display = 'none';
        }
      }
    }

    function lista() {
      if (!list) return;
      // the page head sits under the see-through header: push the title below the header and the row, whatever their height
      var hero = document.getElementById('cat-head'), hdr = document.querySelector('.site-header');
      if (hero && hdr && window.scrollY < 5) {
        var row = document.querySelector('.wp-row');
        var bottom = Math.max(hdr.getBoundingClientRect().bottom, row ? row.getBoundingClientRect().bottom : 0);
        var over = bottom - hero.getBoundingClientRect().top;
        hero.style.setProperty('padding-top', Math.max(28, Math.round(over) + 26) + 'px', 'important');
      }
      var txt = document.querySelector('#cat-head .catp-hero__text');
      if (txt && !document.querySelector('.wp-title')) {
        var h = document.createElement('div');
        h.className = 'wp-head';
        h.innerHTML = '<p class="wp-title" role="heading" aria-level="2">' + (sunList ? 'Sunglasses' : 'Eyeglasses') + '</p>' +
          '<p class="wp-sub">' + (sunList ? 'Wear them as they come, or with your prescription.' : 'Frame prices shown. Choose your lenses on each frame.') + '</p>';
        txt.insertBefore(h, txt.firstChild);
      }
      var fil = document.getElementById('cat-filters-btn');
      if (fil && !document.querySelector('.wp-tabs')) {
        var t = document.createElement('div');
        t.className = 'wp-tabs';
        var base = sunList ? SUN : EYE;
        t.innerHTML = ['women', 'men', 'kids'].map(function (g) {
          var label = g.charAt(0).toUpperCase() + g.slice(1);
          var on = sunList ? gen === g : (cats.length === 1 && cats[0] === g);
          var href = on ? base : (sunList ? SUN + '&wp=' + g : '/catalogo.html?cat=' + g);
          return link(href, label, on);
        }).join('');
        fil.insertAdjacentElement('afterend', t);
      }
    }

    function todo() { try { fila(); lista(); } catch (e) { /* la prueba nunca rompe la página */ } }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', todo); else todo();
    window.addEventListener('load', todo);
    // the catalog script may repaint its bar: put the row and the tabs back if they go
    var mo = new MutationObserver(function () { if (!document.querySelector('.wp-row') || (list && !document.querySelector('.wp-tabs'))) todo(); });
    var start = function () { mo.observe(document.body, { childList: true, subtree: true }); setTimeout(function () { mo.disconnect(); }, 15000); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  } catch (e) { /* nothing */ }
})();
