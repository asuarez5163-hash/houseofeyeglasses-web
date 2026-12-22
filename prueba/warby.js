/* Prueba «como Warby Parker» (12/22, Mando). SOLO se carga en el teléfono de quien abrió houseofeyeglasses.com/?prueba=warby
   (cookie hoe_prueba, 30 días); los clientes no la ven. Se apaga con ?prueba=no. No está aprobada: es para que Armando la pruebe.
   Arriba, bajo el logo, una fila fija: Eyeglasses · Sunglasses. En la lista: sin la foto grande, el título, una línea y
   Filters + Women · Men · Kids en una fila. La ficha queda como está.
   12/22 (3): en la portada, las dos puertas DENTRO de la primera pantalla, bajo el título, con los dibujos de armazón de la propia web. */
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
    var home = file === 'index.html' || file === 'index.es.html';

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
      '.wp-row a{flex:0 1 50%;max-width:220px;display:flex;flex-direction:column;align-items:center;gap:7px;padding:8px 0 11px;font:400 16px/1 var(--font-ui);letter-spacing:.02em;color:var(--ink);text-decoration:none;border-bottom:2px solid transparent;margin-bottom:-1px;text-shadow:0 1px 10px rgba(0,0,0,.55)}',
      '.wp-row .frame{width:60px;height:auto;--glass:rgba(239,233,223,.14)}',
      '.wp-row a + a{border-left:1px solid rgba(201,163,90,.35)}',
      '.wp-row a.on{color:var(--gold);border-bottom-color:var(--gold)}',
      '.wp-ico{width:52px;height:20px;overflow:visible}',
      '.wp-ico .r{fill:none;stroke:var(--gold);stroke-width:1.6}',
      '.wp-ico .t{fill:#7d6a48;fill-opacity:.9;stroke:var(--gold);stroke-width:1.6}',
      '@media (min-width:861px){.wp-row{display:none}}',
      // the header box is 72px (56 once glass) and the hero slides under it by that much: on the phone the row lives INSIDE the box,
      // so the glass covers it, «hidden» (-110%) hides all of it and the heads move down by the same height
      '@media (max-width:860px){html:not(.wp-home){--hdr-h:144px;--hdr-glass:128px}html:not(.wp-home) .site-header .header-bar{height:72px}html:not(.wp-home) .site-header.is-glass .header-bar{height:56px}}',
      // 12/22 (3): on the home the two doors live IN the first screen, under the title, where the eye lands — not in the header
      'html.wp-home .wp-row{display:none}',
      'html.wp-home .hero-actions .btn{display:none}',
      // the doors must be inside the first screen of a phone: the copy starts higher and the title is a little smaller
      '@media (max-width:860px){html.wp-home .hero-copy{padding-top:calc(var(--hdr-h) + 166px)!important}html.wp-home .hero-t{font-size:42px!important}}',
      '.wp-doors{display:grid;grid-template-columns:1fr 1fr;margin:22px 0 6px;max-width:520px;border-top:1px solid rgba(201,163,90,.55)}',
      '.wp-door{display:flex;flex-direction:column;gap:6px;padding:16px 16px 6px 0;color:var(--ink);text-decoration:none;-webkit-tap-highlight-color:transparent}',
      '.wp-door + .wp-door{padding:16px 0 6px 20px;border-left:1px solid rgba(201,163,90,.55)}',
      '.wp-door__art{display:block;width:92px;margin:0 0 4px -5px}',
      '.wp-door__art .frame{width:100%;height:auto;--glass:rgba(239,233,223,.14)}',
      '.wp-door__name{display:flex;align-items:center;gap:9px;font:400 25px/1.05 var(--font-ui);letter-spacing:-.01em;color:var(--ink);text-shadow:0 1px 14px rgba(0,0,0,.55);transition:color .3s var(--ease-out)}',
      '.wp-door__name svg{flex:none;width:18px;height:18px;stroke:var(--gold);fill:none;stroke-width:1.6;transition:transform .3s var(--ease-out)}',
      '.wp-door__sub{font:300 13.5px/1.35 var(--font-ui);color:var(--ink-2);text-shadow:0 1px 10px rgba(0,0,0,.6)}',
      '.wp-door:hover .wp-door__name,.wp-door:active .wp-door__name{color:var(--gold)}',
      '.wp-door:hover .wp-door__name svg{transform:translateX(3px)}',
      '.wp-door:focus-visible,.wp-row a:focus-visible{outline:1px solid var(--gold);outline-offset:4px}',
      // one authored moment: the two frames draw themselves in gold, then the sunglasses darken
      '@keyframes wpDraw{to{stroke-dashoffset:0}}@keyframes wpTint{from{fill-opacity:0}to{fill-opacity:1}}@keyframes wpGlare{from{opacity:0}to{opacity:.55}}',
      '.wp-draw .frame [pathLength]{stroke-dasharray:1;stroke-dashoffset:1;animation:wpDraw 1.4s cubic-bezier(.16,1,.3,1) .3s forwards}',
      '.wp-draw .wp-sun .frame .rim{fill-opacity:0;animation:wpDraw 1.4s cubic-bezier(.16,1,.3,1) .3s forwards,wpTint .8s ease-out 1.2s forwards}',
      '.wp-draw .frame .glare,.wp-draw .frame .glass{opacity:0;animation:wpGlare .7s ease-out 1.4s forwards}',
      '@media (prefers-reduced-motion:reduce){.wp-draw .frame *{animation:none!important;stroke-dashoffset:0!important;fill-opacity:1!important;opacity:revert!important}}',
      '#drawer .wp-dart{display:block;width:54px;margin:0 0 8px}',
      '#drawer .wp-dart .frame{width:100%;height:auto;--glass:rgba(239,233,223,.14)}',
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
    if (home) document.documentElement.classList.add('wp-home');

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
    var GOLD = '#c9a35a';
    var art = function (sun) {
      if (typeof window.hoeFrameSVG !== 'function') return ico(sun);
      var svg = window.hoeFrameSVG(sun ? 'aviator' : 'rect', { c: GOLD, c2: GOLD, lens: sun ? 'rgba(40,30,18,.92)' : 'transparent' });
      return svg.replace(/<(path|rect|circle|ellipse) class="(rim|bridge|bar|brow-line|temple|pad-arm)([^"]*)"/g, '<$1 pathLength="1" class="$2$3"');
    };
    var ARROW = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11.5 5.5 16 10l-4.5 4.5"/></svg>';
    var puerta = function (href, txt, on, sun) {
      return '<a href="' + href + '" class="' + (sun ? 'wp-sun' : 'wp-eye') + (on ? ' on" aria-current="page"' : '"') + '>' + art(sun) + '<span>' + txt + '</span></a>';
    };
    var once = function (k) { try { if (sessionStorage.getItem(k)) return false; sessionStorage.setItem(k, '1'); } catch (e) {} return true; };

    function puertas() {
      if (!home || document.querySelector('.wp-doors')) return;
      var h1 = document.querySelector('.hero-text h1');
      if (!h1) return;
      var n = document.createElement('nav');
      n.className = 'wp-doors wp-draw';
      n.setAttribute('aria-label', 'Shop');
      n.innerHTML =
        '<a class="wp-door wp-eye" href="' + EYE + '"><span class="wp-door__art">' + art(false) + '</span>' +
          '<span class="wp-door__name">Eyeglasses' + ARROW + '</span><span class="wp-door__sub">Frames for your prescription</span></a>' +
        '<a class="wp-door wp-sun" href="' + SUN + '"><span class="wp-door__art">' + art(true) + '</span>' +
          '<span class="wp-door__name">Sunglasses' + ARROW + '</span><span class="wp-door__sub">With or without prescription</span></a>';
      h1.insertAdjacentElement('afterend', n);
    }

    function fila() {
      var bar = document.querySelector('.site-header .header-bar');
      if (bar && !document.querySelector('.wp-row')) {
        var n = document.createElement('nav');
        n.className = 'wp-row' + (once('wp-row-drawn') ? ' wp-draw' : '');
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
            a.insertAdjacentHTML('afterbegin', '<span class="wp-dart' + (txt === 'Sunglasses' ? ' wp-sun' : '') + '">' + art(txt === 'Sunglasses') + '</span>');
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

    function todo() { try { fila(); puertas(); lista(); } catch (e) { /* la prueba nunca rompe la página */ } }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', todo); else todo();
    window.addEventListener('load', todo);
    // the catalog script may repaint its bar: put the row and the tabs back if they go
    var mo = new MutationObserver(function () { if (!document.querySelector('.wp-row') || (list && !document.querySelector('.wp-tabs'))) todo(); });
    var start = function () { mo.observe(document.body, { childList: true, subtree: true }); setTimeout(function () { mo.disconnect(); }, 15000); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  } catch (e) { /* nothing */ }
})();
