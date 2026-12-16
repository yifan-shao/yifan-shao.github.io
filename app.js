/* Page changes without a full reload, so the music carries on. Every page is still a real file and opens on its own. */
(function () {
  var home = null, first = true;
  var stopScroll = function (e) { if (e.type === 'keydown') { if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].indexOf(e.key) < 0) return; } e.preventDefault(); };
  function hold(on) { ['wheel', 'touchmove', 'keydown'].forEach(function (t) { if (on) window.addEventListener(t, stopScroll, { passive: false }); else window.removeEventListener(t, stopScroll, { passive: false }); }); }

  /* Opening of the home page, all of it rendered light. In the dark a low light travels round the case and catches one edge of the frame;
     then the tubes come on one at a time, each lighting only what it really reaches. It doubles as the loading screen: the travelling
     light passes again until everything has arrived, and always passes at least once. */
  function intro() {
    var root = document.documentElement;
    var box = null; Array.prototype.forEach.call(document.querySelectorAll('.case-l,.case-p'), function (c) { if (c.offsetParent !== null) box = c; });
    if (!box) { root.classList.remove('intro'); return; }
    var land = box.classList.contains('case-l'); var key = land ? 'l' : 'p'; var N = (window.INTRO || {})[key];
    if (!N) { root.classList.remove('intro'); return; }
    var wrap = document.createElement('div'); wrap.id = 'intro';
    var dark = document.createElement('div'); dark.className = 'intro-dark'; wrap.appendChild(dark);
    var stage = document.createElement('div'); stage.className = 'intro-stage'; wrap.appendChild(stage);
    root.classList.add('io-tv', 'io-scr', 'io-pj', 'io-beam');
    var vid = document.createElement('video'); vid.muted = true; vid.defaultMuted = true; vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.setAttribute('muted', ''); vid.preload = 'auto'; vid.src = 'assets/intro-' + key + '.mp4'; stage.appendChild(vid);
    /* the light maps go over the real page, inside the case: everything in it, lettering and record included, is lit as its surroundings are */
    var real = box.querySelector('.stage') || box; var lm = document.createElement('div'); lm.className = 'io-lm';
    var st = []; var left = N - 1;
    for (var k = 1; k < N; k++) { var im = new Image(); im.alt = ''; im.onload = im.onerror = function () { left--; }; im.src = 'assets/intro-' + key + '-' + (k < 10 ? '0' : '') + k + '.jpg'; lm.appendChild(im); st.push(im); }
    real.appendChild(lm);
    var lay = function () { var r = box.getBoundingClientRect(); stage.style.left = r.left + 'px'; stage.style.top = r.top + 'px'; stage.style.width = r.width + 'px'; stage.style.height = r.height + 'px';
      var m = r.width / (land ? 53.64 : 23.22) * .78; dark.style.left = (r.left + m) + 'px'; dark.style.top = (r.top + m) + 'px'; dark.style.width = (r.width - 2 * m) + 'px'; dark.style.height = (r.height - 2 * m) + 'px'; };
    document.body.appendChild(wrap); lay(); window.addEventListener('resize', lay);
    /* the case moves as fonts and pictures arrive, so keep following it for as long as the opening lasts */
    var follow = setInterval(lay, 60); if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
    hold(true); root.classList.remove('intro');
    var img = box.querySelector('img'); var loaded = function () { return left <= 0 && (!img || (img.complete && img.naturalWidth > 0)) && document.readyState === 'complete'; };
    var t0 = performance.now(); var rounds = 0, gone = false;
    var noClick = function (e) { if (e.target.closest && e.target.closest('#case')) { e.preventDefault(); e.stopPropagation(); } };
    var tubes = function () {
      if (gone) return; gone = true; lay();
      try { vid.pause(); } catch (e) {} stage.style.display = 'none';
      /* rhythm: the tube over the painting catches first, stutters, holds a good while; then round the case faster and faster */
      var gaps = land ? [300, 700, 340, 250, 185, 140, 105, 85, 70, 60] : [300, 700, 340, 230];
      var show = function (k) { if (k >= N) { lm.remove(); return; } st[k - 1].style.opacity = '1'; if (k > 1) st[k - 2].style.opacity = '0'; };
      var k = 0; var step = function () {
        if (k >= N) { setTimeout(screens, 400); return; }
        setTimeout(function () {
          if (k === 0) { var f = st[0].style; f.opacity = '1'; setTimeout(function () { f.opacity = '0'; }, 70); setTimeout(function () { f.opacity = '.6'; }, 170); setTimeout(function () { f.opacity = '0'; }, 215); setTimeout(function () { f.opacity = '1'; k = 1; step(); }, 330); return; }
          show(k + 1); k++; step();
        }, gaps[k]);
      };
      step();
    };
    /* the case is lit: hand over to the real page inside the frame, then the screens come on in turn and the projections last, slowly */
    var screens = function () {
      lm.remove();
      /* every light is on: the page may scroll from here. The dark round the case is pinned to the page so it scrolls with it,
         and the objects in the case wait to be clicked until the opening is over */
      clearInterval(follow); window.removeEventListener('resize', lay);
      var r = box.getBoundingClientRect(), m = r.width / (land ? 53.64 : 23.22) * .78;
      dark.style.position = 'absolute'; dark.style.zIndex = '200'; dark.style.pointerEvents = 'none';
      dark.style.left = (r.left + scrollX + m) + 'px'; dark.style.top = (r.top + scrollY + m) + 'px';
      document.body.appendChild(dark); wrap.style.pointerEvents = 'none';
      window.addEventListener('click', noClick, true); hold(false);
      root.classList.add('io-tvon'); root.classList.remove('io-tv');
      setTimeout(function () { root.classList.add('io-scron'); root.classList.remove('io-scr'); }, 380);
      setTimeout(function () {
        /* the projector comes on first: its beam falls, and only then do the pictures rise in it */
        root.classList.add('io-fade'); void box.offsetWidth; root.classList.remove('io-beam');
        setTimeout(function () {
          root.classList.remove('io-pj');
          dark.style.transition = 'box-shadow 1.4s ease-in-out'; dark.style.boxShadow = '0 0 0 300vmax rgba(0,0,0,0)'; wrap.style.pointerEvents = 'none';
          setTimeout(finish, 1800);
        }, 600);
      }, 850);
    };
    var finish = function () {
      wrap.remove(); dark.remove(); lm.remove(); hold(false); window.removeEventListener('resize', lay); clearInterval(follow); window.removeEventListener('click', noClick, true);
      root.classList.remove('io-fade', 'io-tvon', 'io-scron', 'io-tv', 'io-scr', 'io-pj', 'io-beam');
    };
    /* the clip is two passes of light, one over the left and top, one over the right and bottom; once everything has arrived the tubes come on as soon as the pass under way ends */
    var ends = [1.5, 3.3], last = 0;
    var watch = function () { if (gone) return; var t = vid.currentTime; for (var i = 0; i < ends.length; i++) if (last < ends[i] && t >= ends[i] && (loaded() || performance.now() - t0 > 12000)) { try { vid.pause(); } catch (e) {} tubes(); return; } last = t; requestAnimationFrame(watch); };
    requestAnimationFrame(watch);
    vid.addEventListener('ended', function () { rounds++; if (loaded() || performance.now() - t0 > 12000) tubes(); else { last = 0; vid.currentTime = 0; var p = vid.play(); if (p && p.catch) p.catch(tubes); } });
    vid.addEventListener('error', function () { setTimeout(tubes, 300); });
    var p = vid.play(); if (p && p.catch) p.catch(function () { setTimeout(tubes, 300); });
    setTimeout(function () { if (!gone && rounds === 0 && vid.currentTime === 0) tubes(); }, 5000);
  }
  function isHome() { var v = document.getElementById('view'); return v && v.getAttribute('data-page') === 'home'; }
  function wake() {
    Array.prototype.forEach.call(document.querySelectorAll('#view video[autoplay]'), function (v) {
      v.muted = true; v.defaultMuted = true; v.playsInline = true; var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  }
  function enter() {
    var v = document.getElementById('view'); var page = v.getAttribute('data-page') || '';
    document.body.setAttribute('data-page', page); document.body.setAttribute('data-sec', v.getAttribute('data-sec') || '');
    Array.prototype.forEach.call(document.querySelectorAll('header nav a'), function (a) {
      var on = a.getAttribute('data-sec') === (v.getAttribute('data-sec') || ''); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (page === 'home' && window.HomeComponent) { home = DC.mount(window.HomeComponent, { felt: '#d7dddb' }, v); setTimeout(function () { ['research.html', 'systems.html', 'theatre.html', 'purples.html', '2-0-2-1.html', 'about.html'].forEach(function (p) { get(new URL(p, location.href).pathname).catch(function () {}); }); }, 1200); }
    wake();
    if (page === 'home' && first) intro();
    first = false;
    document.documentElement.classList.remove('intro-wait');
  }
  function leave() {
    if (home) { try { home.unmount(); } catch (e) {} home = null; }
    Array.prototype.forEach.call(document.querySelectorAll('#view video'), function (m) { try { m.pause(); m.removeAttribute('src'); m.load(); } catch (e) {} });
  }
  var cache = {}, seq = 0;
  function get(url) {
    return cache[url] || (cache[url] = fetch(url, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }));
  }
  function swap(txt, url, push) {
    var doc = new DOMParser().parseFromString(txt, 'text/html'); var nv = doc.getElementById('view');
    if (!nv) { location.href = url; return false; }
    leave();
    var v = document.getElementById('view');
    v.innerHTML = nv.innerHTML;
    ['data-page', 'data-sec'].forEach(function (k) { var x = nv.getAttribute(k); if (x == null) v.removeAttribute(k); else v.setAttribute(k, x); });
    document.title = doc.title;
    if (push) history.pushState({}, '', url);
    window.scrollTo(0, 0);
    enter();
    /* pages change without a full load, so tell the visit counter about each one (it counts the first load itself) */
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: location.pathname + location.search }); } catch (e) {}
    return true;
  }
  function go(url, push) {
    var n = ++seq; var clean = url.split('#')[0];
    get(clean).then(function (txt) { if (n === seq) swap(txt, url, push); }).catch(function () { delete cache[clean]; location.href = url; });
  }

  /* From an object in the case: the camera pushes in on it, the rest goes dark, and the light comes back on the page it leads to. */
  var busy = false;
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  /* lay the next page out, unseen, to learn exactly where its opening picture will sit */
  function heroRect(txt) {
    try {
      var doc = new DOMParser().parseFromString(txt, 'text/html'); var nv = doc.getElementById('view'); if (!nv) return null;
      var g = document.createElement('div'); var v = document.getElementById('view');
      g.style.cssText = 'position:absolute;left:0;right:0;top:' + v.offsetTop + 'px;visibility:hidden;pointer-events:none;display:flex;flex-direction:column';
      g.innerHTML = nv.innerHTML;
      Array.prototype.forEach.call(g.querySelectorAll('video,img,iframe,source'), function (m) { m.removeAttribute('src'); m.removeAttribute('poster'); m.removeAttribute('autoplay'); });
      document.body.setAttribute('data-ghost', nv.getAttribute('data-page') || '');
      document.getElementById('shell').appendChild(g);
      var h = g.querySelector('[data-hero] .pic') || g.querySelector('.fr-in'); var r = null;
      if (h) { var b = h.getBoundingClientRect(); r = { left: b.left + scrollX, top: b.top + scrollY, width: b.width, height: b.height }; }
      g.remove(); document.body.removeAttribute('data-ghost');
      return r && r.width > 0 ? r : null;
    } catch (e) { return null; }
  }
  function push(a, url) {
    var n = ++seq; var clean = url.split('#')[0]; busy = true;
    get(clean).then(function (txt) { if (n !== seq) { busy = false; return; } push2(a, url, txt, n); }).catch(function () { delete cache[clean]; location.href = url; });
  }
  function push2(a, url, txt, n) {
    var clean = url.split('#')[0];
    var el = a; if (a.classList.contains('phit')) { for (var q = a.previousElementSibling; q; q = q.previousElementSibling) { if (q.classList.contains('proj')) { el = q; break; } } }
    var o = el.getBoundingClientRect(); var vw = innerWidth, vh = innerHeight;
    var tg = heroRect(txt);
    var s, dx, dy;
    if (tg) { s = Math.max(tg.width / o.width, tg.height / o.height); dx = tg.left + tg.width / 2 - (o.left + o.width / 2); dy = tg.top + tg.height / 2 - (o.top + o.height / 2); }
    else { var tw = Math.min(vw * .88, 1080 - vw * .12, (vh * .78) * o.width / o.height); s = tw / o.width; dx = vw / 2 - (o.left + o.width / 2); dy = vh / 2 - (o.top + o.height / 2); }
    var src = null; Array.prototype.forEach.call(document.querySelectorAll('#view video'), function (v) {
      if (v.offsetParent === null || v.paused || v.style.visibility === 'hidden') return; var r = v.getBoundingClientRect(); var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (cx > o.left && cx < o.right && cy > o.top && cy < o.bottom && !v.classList.contains('under')) src = v;
    });
    var shell = document.getElementById('shell'); var hole = document.createElement('div'); hole.id = 'fx';
    hole.style.cssText = 'position:fixed;z-index:90;pointer-events:all;left:' + o.left + 'px;top:' + o.top + 'px;width:' + o.width + 'px;height:' + o.height + 'px;box-shadow:0 0 0 300vmax rgba(0,0,0,0);transition:transform .85s cubic-bezier(.6,0,.2,1),box-shadow .85s cubic-bezier(.5,0,.4,1)';
    document.body.appendChild(hole); hold(true);
    shell.style.transformOrigin = (o.left + o.width / 2 + scrollX) + 'px ' + (o.top + o.height / 2 + scrollY) + 'px';
    shell.style.transition = 'transform .85s cubic-bezier(.6,0,.2,1)';
    var done = function () { var f = document.getElementById('fx'); if (f) f.remove(); var c = document.getElementById('fxc'); if (c) c.remove(); hold(false); busy = false; };
    new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(function () {
      var tf = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
      shell.style.transform = tf; hole.style.transform = tf; hole.style.boxShadow = '0 0 0 300vmax rgba(0,0,0,1)';
      r();
    }); }); }).then(function () { return wait(870); }).then(function () {
      if (n !== seq) { shell.style.transition = 'none'; shell.style.transform = ''; done(); return; }
      /* the picture itself never goes dark: lift it out of the case and keep it playing while the page changes underneath */
      var end = tg || (function () { var b = hole.getBoundingClientRect(); return { left: b.left, top: b.top, width: b.width, height: b.height }; })();
      var car = null;
      var place = 'position:fixed;z-index:95;margin:0;left:' + end.left + 'px;top:' + end.top + 'px;width:' + end.width + 'px;height:' + end.height + 'px;object-fit:cover;background:#000;opacity:0;transition:opacity .18s linear;pointer-events:none';
      if (src) { car = src; car.removeAttribute('class'); car.removeAttribute('style'); document.body.appendChild(car); var pp = car.play(); if (pp && pp.catch) pp.catch(function () {}); }
      else { var d0 = new DOMParser().parseFromString(txt, 'text/html'); var hi = d0.querySelector('#view [data-hero] img'); if (hi) { car = document.createElement('img'); car.src = hi.getAttribute('src'); car.alt = ''; document.body.appendChild(car); } }
      if (car) { car.id = 'fxc'; car.style.cssText = place; void car.offsetWidth; car.style.opacity = '1'; }
      return wait(car ? 200 : 0).then(function () {
        shell.style.transition = 'none'; shell.style.transform = ''; shell.style.transformOrigin = '';
        if (!swap(txt, url, true)) { done(); return; }
        var hero = document.querySelector('#view [data-hero] .pic') || document.querySelector('#view .fr-in');
        var h = hero ? hero.getBoundingClientRect() : end;
        if (car) { car.style.left = h.left + 'px'; car.style.top = h.top + 'px'; car.style.width = h.width + 'px'; car.style.height = h.height + 'px'; }
        /* hand over to the page's own picture once it shows the same moment */
        var release = function () { if (!car) return; var c = car; car = null; c.style.transition = 'opacity .22s linear'; c.style.opacity = '0'; setTimeout(function () { if (c.tagName === 'VIDEO') { try { c.pause(); c.removeAttribute('src'); c.load(); } catch (e) {} } c.remove(); }, 260); };
        var hv = hero && hero.querySelector('video[data-sync]'); var him = hero && hero.querySelector('img');
        if (hv && car && car.tagName === 'VIDEO') {
          hv.muted = true; hv.preload = 'auto';
          var seek = function () { try { var d = hv.duration; var t = car ? car.currentTime + .12 : 0; if (d && isFinite(d)) t = t % d; hv.currentTime = t; } catch (e) {} var p = hv.play(); if (p && p.catch) p.catch(function () {}); };
          var shown = function () { requestAnimationFrame(function () { requestAnimationFrame(release); }); };
          if (hv.readyState >= 1) seek(); else hv.addEventListener('loadedmetadata', seek, { once: true });
          var ok = false; var onplay = function () { if (ok) return; if (hv.seeking || hv.readyState < 3) return; ok = true; shown(); };
          hv.addEventListener('playing', onplay); hv.addEventListener('seeked', onplay); hv.addEventListener('timeupdate', onplay);
          setTimeout(function () { if (!ok) { ok = true; release(); } }, 6000);
        } else if (him && car) { if (him.complete) setTimeout(release, 350); else { him.addEventListener('load', function () { setTimeout(release, 120); }, { once: true }); setTimeout(release, 4000); } }
        else setTimeout(release, 500);
        /* the dark draws back from the picture outwards */
        hole.style.transition = 'none'; hole.style.transform = ''; hole.style.left = h.left + 'px'; hole.style.top = h.top + 'px'; hole.style.width = h.width + 'px'; hole.style.height = h.height + 'px';
        hole.style.boxShadow = '0 0 0 300vmax rgba(0,0,0,1)'; hole.style.pointerEvents = 'none'; void hole.offsetWidth;
        var grow = Math.max(vw, vh) * 2.6 / Math.max(60, Math.min(h.width, h.height));
        hole.style.transition = 'transform 1.05s cubic-bezier(.5,0,.7,.4),box-shadow 1.05s ease-in';
        hole.style.transform = 'scale(' + grow + ')'; hole.style.boxShadow = '0 0 ' + Math.round(60 / grow * 6) + 'px 300vmax rgba(0,0,0,1)';
        return wait(1080).then(function () { var f = document.getElementById('fx'); if (f) f.remove(); hold(false); busy = false; });
      });
    }).catch(function () { delete cache[clean]; location.href = url; });
  }
  /* ?fx=off falls back to a plain dip to black, for comparison */
  var FX = (function () { try { sessionStorage.removeItem('fx'); return new URLSearchParams(location.search).get('fx') || ''; } catch (e) { return ''; } })();
  function target(a) { var el = a; if (a.classList.contains('phit')) { for (var q = a.previousElementSibling; q; q = q.previousElementSibling) { if (q.classList.contains('proj')) { el = q; break; } } } return el.getBoundingClientRect(); }
  function land(k, url, txt, n) {
    if (n !== seq || !swap(txt, url, true)) { k.remove(); hold(false); busy = false; return; }
    var shell = document.getElementById('shell'); shell.style.transition = 'none'; shell.style.transform = ''; shell.style.transformOrigin = '';
    Array.prototype.forEach.call(document.querySelectorAll('.fx-layer'), function (x) { if (x !== k) x.remove(); });
    k.style.transition = 'opacity .4s ease-out'; k.style.pointerEvents = 'none'; void k.offsetWidth; k.style.opacity = '0';
    return wait(420).then(function () { k.remove(); hold(false); busy = false; });
  }
  function nudge(o, sc, ms, ease) {
    var shell = document.getElementById('shell');
    shell.style.transformOrigin = (o.left + o.width / 2 + scrollX) + 'px ' + (o.top + o.height / 2 + scrollY) + 'px';
    shell.style.transition = 'transform ' + ms + 'ms ' + ease; void shell.offsetWidth; shell.style.transform = 'scale(' + sc + ')';
  }
  function layer(css) { var d = document.createElement('div'); d.className = 'fx-layer'; d.style.cssText = 'position:fixed;inset:0;z-index:90;pointer-events:all;' + css; document.body.appendChild(d); return d; }
  /* 2. depth of field: a short push in while everything but the chosen object falls out of focus and darkens */
  function focus(a, url) {
    var n = ++seq; var clean = url.split('#')[0]; busy = true; hold(true);
    var o = target(a); var p = 2, f = 5;
    var W = innerWidth, H = innerHeight, x0 = o.left - p, y0 = o.top - p, x1 = o.right + p, y1 = o.bottom + p;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="' + f / 2 + '"/></filter><path fill="#fff" fill-rule="evenodd" filter="url(#b)" d="M-200 -200H' + (W + 200) + 'V' + (H + 200) + 'H-200Z M' + x0 + ' ' + y0 + 'V' + y1 + 'H' + x1 + 'V' + y0 + 'Z"/></svg>';
    var m = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
    var cx = o.left + o.width / 2, cy = o.top + o.height / 2;
    var blur = function (el, px) { el.style.webkitBackdropFilter = el.style.backdropFilter = 'blur(' + px.toFixed(2) + 'px)'; };
    /* one timeline drives everything at an even rate: focus goes soft and comes back, the camera keeps moving forward */
    var ring = layer('-webkit-mask:' + m + ' 0 0/100% 100% no-repeat;mask:' + m + ' 0 0/100% 100% no-repeat;transform-origin:' + cx + 'px ' + cy + 'px;');
    var bg = getComputedStyle(document.body).backgroundColor || 'rgb(243,243,243)'; var veil = bg.replace(/^rgba?\(([^,]+,[^,]+,[^,)]+).*$/, 'rgba($1,');
    var all = layer('');
    var shell = document.getElementById('shell');
    shell.style.transition = 'none'; shell.style.transformOrigin = (cx + scrollX) + 'px ' + (cy + scrollY) + 'px';
    var T = 1100, HALF = T / 2, B = 32, Z = 1.04, Z0 = .985, VE = .12, C0 = .25 * T, C1 = .75 * T;
    /* blur is seen roughly on a log scale, so it grows exponentially in pixels to look even to the eye */
    var KP = 4.2, seen = function (x) { x = Math.max(0, Math.min(1, x)); return (Math.pow(2, KP * x) - 1) / (Math.pow(2, KP) - 1); };
    /* rounded at the top: part even, part eased, so the softest moment is not a sharp turn */
    var arc = function (x) { x = Math.max(0, Math.min(1, x)); return .4 * x + .6 * Math.sin(x * Math.PI / 2); };
    var tri = function (t) { return t < HALF ? t / HALF : Math.max(0, 1 - (t - HALF) / HALF); };
    var txt = null, swapped = false, ghost = null, tt = null, ttWas = '', t0 = performance.now(), paused = 0, pauseAt = 0;
    get(clean).then(function (r) { txt = r; }, function () { delete cache[clean]; location.href = url; });
    var done = function () { ring.remove(); all.remove(); if (ghost) ghost.remove(); if (tt) tt.style.opacity = ttWas; shell.style.transform = ''; shell.style.transformOrigin = ''; hold(false); busy = false; };
    /* a still copy of the page being left, laid exactly over it, so the two can dissolve into each other */
    var still = function () {
      var w = document.createElement('div'); w.className = 'fx-ghost';
      w.style.cssText = 'position:fixed;inset:0;z-index:80;overflow:hidden;pointer-events:none;background:' + bg;
      var c = shell.cloneNode(true);   /* ids stay: the layout hangs on them */
      c.style.position = 'absolute'; c.style.left = shell.offsetLeft - scrollX + 'px'; c.style.top = shell.offsetTop - scrollY + 'px'; c.style.width = shell.offsetWidth + 'px'; c.style.margin = '0';
      /* the header is styled by which page is showing; freeze it as it looks now */
      var hs = shell.querySelector('header'), hc = c.querySelector('header');
      if (hs && hc) { var A_ = [hs].concat([].slice.call(hs.querySelectorAll('*'))), B_ = [hc].concat([].slice.call(hc.querySelectorAll('*')));
        A_.forEach(function (e, i) { var cs = getComputedStyle(e), t = ''; for (var j = 0; j < cs.length; j++) t += cs[j] + ':' + cs.getPropertyValue(cs[j]) + ';'; if (B_[i]) B_[i].style.cssText = t; }); }
      var src = shell.querySelectorAll('video'), dst = c.querySelectorAll('video');
      Array.prototype.forEach.call(dst, function (v, i) {
        var o_ = src[i], cv = document.createElement('canvas');
        try { cv.width = o_.videoWidth || 2; cv.height = o_.videoHeight || 2; cv.getContext('2d').drawImage(o_, 0, 0, cv.width, cv.height); } catch (e) {}
        cv.className = v.className; var st = v.getAttribute('style'); if (st) cv.setAttribute('style', st);
        cv.style.objectFit = getComputedStyle(o_).objectFit; v.parentNode.replaceChild(cv, v);
      });
      w.appendChild(c); document.body.appendChild(w); return w;
    };
    var frame = function (now) {
      if (n !== seq) { done(); return; }
      var t = now - t0 - paused;
      if (!swapped && t >= C0) {
        if (txt === null) { if (!pauseAt) pauseAt = now; requestAnimationFrame(frame); return; }   /* wait, soft, for the next page */
        if (pauseAt) { paused += now - pauseAt; pauseAt = 0; t = C0; }
        ghost = still(); var gs = ghost.firstChild; tt = document.querySelector('.tt'); if (tt) { ttWas = tt.style.opacity; tt.style.opacity = '0'; }
        swapped = true;
        if (!swap(txt, url, true)) { done(); return; }
        shell = document.getElementById('shell'); shell.style.transition = 'none'; shell.style.transformOrigin = '50% ' + (scrollY + innerHeight / 2) + 'px';
        ghost.gs = gs;
      }
      var u = Math.min(t, HALF) / HALF, v = Math.max(0, Math.min(1, (t - HALF) / HALF));
      /* the surroundings soften from the start; the object follows and meets them at the middle; then everything clears */
      if (t < HALF) {
        var bo = B * seen(arc((u - .25) / .75)), bs = B * seen(arc(u));          /* blurs stack like squares, so the ring only adds what is missing */
        blur(all, bo); blur(ring, Math.sqrt(Math.max(0, bs * bs - bo * bo)));
      }
      else { if (ring.parentNode) ring.remove(); blur(all, B * seen(arc(1 - v))); }
      var zOld = 1 + (Z - 1) * (t / C1);                          /* the camera keeps moving in, through the change */
      if (!swapped) shell.style.transform = ring.style.transform = 'scale(' + zOld + ')';
      else {
        ghost.gs.style.transform = 'scale(' + zOld + ')'; ring.style.transform = 'scale(' + zOld + ')';
        var x = Math.min(1, (t - C0) / (C1 - C0)); ghost.style.opacity = (1 - x).toFixed(3); if (tt) tt.style.opacity = x.toFixed(3);
        shell.style.transform = 'scale(' + (Z0 + (1 - Z0) * Math.max(0, (t - C0) / (T - C0))) + ')';
        if (x >= 1 && ghost.parentNode) ghost.remove();
      }
      all.style.background = veil + (VE * Math.max(0, (tri(Math.min(t, T)) - .5) / .5)).toFixed(3) + ')';
      if (t < T) requestAnimationFrame(frame); else done();
    };
    requestAnimationFrame(frame);
  }
  /* Phones in power-saving mode refuse to start videos on their own. If the Polaroid (which should always be playing) is still paused when
     the visitor first touches the page, start the looping, silent videos in the case once. Videos that are already playing, the television
     (which runs its own sequence) and any video with controls are left alone. */
  function nudgeVideos() {
    if (!isHome()) return false;
    var box = null; Array.prototype.forEach.call(document.querySelectorAll('.case-l,.case-p'), function (c) { if (c.offsetParent !== null) box = c; });
    if (!box || document.getElementById('intro')) return false;
    var pol = box.querySelector('.polv video'); if (!pol || !pol.paused) return true;
    Array.prototype.forEach.call(box.querySelectorAll('video'), function (v) {
      if (!v.loop || !v.muted || v.controls || !v.paused || !(v.currentSrc || v.getAttribute('src'))) return;
      if (v.closest('.tv-in')) return;   /* the television runs its own sequence */
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
    return true;
  }
  var nudgeOnce = function () { if (nudgeVideos()) { document.removeEventListener('touchend', nudgeOnce, true); document.removeEventListener('click', nudgeOnce, true); } };
  document.addEventListener('touchend', nudgeOnce, true); document.addEventListener('click', nudgeOnce, true);
  function dip(url) {
    var n = ++seq; var clean = url.split('#')[0]; busy = true;
    var k = document.createElement('div'); k.id = 'fx';
    k.style.cssText = 'position:fixed;inset:0;z-index:90;background:#000;opacity:0;transition:opacity .35s ease-in;pointer-events:all';
    document.body.appendChild(k); hold(true); void k.offsetWidth; k.style.opacity = '1';
    Promise.all([get(clean), wait(360)]).then(function (r) {
      if (n !== seq || !swap(r[0], url, true)) { k.remove(); hold(false); busy = false; return; }
      k.style.transition = 'opacity .5s ease-out'; k.style.pointerEvents = 'none'; k.style.opacity = '0';
      return wait(520).then(function () { k.remove(); hold(false); busy = false; });
    }).catch(function () { delete cache[clean]; location.href = url; });
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin) return;
    if (!/(\/|\.html)$/.test(u.pathname)) return;
    if (u.pathname === location.pathname && u.hash) return;
    e.preventDefault();
    if (u.pathname === location.pathname) { window.scrollTo(0, 0); return; }
    if (busy) return;
    /* objects in the case lead on by a pull of focus */
    if (isHome() && a.closest('#case') && a.offsetParent !== null) { var fx = FX === 'off' ? null : focus; if (fx) fx(a, u.pathname + u.search + u.hash); else dip(u.pathname + u.search + u.hash); return; }
    go(u.pathname + u.search + u.hash, true);
  });
  window.addEventListener('popstate', function () { go(location.pathname + location.search, false); });
  document.addEventListener('play', function (e) {
    var v = e.target; if (v && v.tagName === 'VIDEO' && !v.muted && Music.playing) Music.toggle();
  }, true);
  Music.mini(document.getElementById('tt'));
  enter();
})();
