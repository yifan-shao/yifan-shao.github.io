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
      wrap.remove(); lm.remove(); hold(false); window.removeEventListener('resize', lay); clearInterval(follow);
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
    document.body.setAttribute('data-page', page);
    Array.prototype.forEach.call(document.querySelectorAll('header nav a'), function (a) {
      var on = a.getAttribute('data-sec') === (v.getAttribute('data-sec') || ''); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (page === 'home' && window.HomeComponent) { home = DC.mount(window.HomeComponent, { felt: '#d7dddb' }, v); setTimeout(function () { ['research.html', 'systems.html', 'theatre.html', 'purples.html', '2-0-2-1.html', 'about.html'].forEach(function (p) { get(new URL(p, location.href).pathname).catch(function () {}); }); }, 1200); }
    wake();
    if (page === 'home' && FX === 'lights') setTimeout(preOff, first ? 9000 : 800);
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
  /* two transitions on trial, chosen with ?fx=dark or ?fx=focus (?fx=off goes back to the plain dip) */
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
  /* 1. blackout: the case lights go out in three banks, a single light stays on what was chosen, then that goes too */
  function dark(a, url) {
    var n = ++seq; var clean = url.split('#')[0]; busy = true; hold(true);
    var o = target(a); var cx = o.left + o.width / 2, cy = o.top + o.height / 2; var R = Math.max(o.width, o.height) * .62;
    var spot = function (op, r) { return 'radial-gradient(ellipse ' + (r * o.width / Math.max(o.width, o.height)) + 'px ' + (r * o.height / Math.max(o.width, o.height)) + 'px at ' + cx + 'px ' + cy + 'px, rgba(0,0,0,0) 62%, rgba(0,0,0,' + op + ') 100%)'; };
    var k = layer('background:' + spot(0, R * 1.6) + ';');
    var steps = [.38, .62, .86];
    nudge(o, 1.05, 1050, 'cubic-bezier(.3,0,.2,1)');
    var t = 0; steps.forEach(function (op, i) { setTimeout(function () { k.style.background = spot(op, R * (1.6 - i * .2)); }, t += (i ? 140 : 60)); });
    var blk = layer('background:#000;opacity:0;transition:opacity .22s ease-in;');
    Promise.all([get(clean), wait(720)]).then(function (r) { blk.style.opacity = '1'; return wait(240).then(function () { k.remove(); return land(blk, url, r[0], n); }); })
      .catch(function () { delete cache[clean]; location.href = url; });
  }
  /* 2. depth of field: a short push in while everything but the chosen object falls out of focus and darkens */
  function focus(a, url) {
    var n = ++seq; var clean = url.split('#')[0]; busy = true; hold(true);
    var o = target(a); var p = 2, f = 5;
    var W = innerWidth, H = innerHeight, x0 = o.left - p, y0 = o.top - p, x1 = o.right + p, y1 = o.bottom + p;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="' + f / 2 + '"/></filter><path fill="#fff" fill-rule="evenodd" filter="url(#b)" d="M-200 -200H' + (W + 200) + 'V' + (H + 200) + 'H-200Z M' + x0 + ' ' + y0 + 'V' + y1 + 'H' + x1 + 'V' + y0 + 'Z"/></svg>';
    var m = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
    var blur = function (el, px) { el.style.webkitBackdropFilter = el.style.backdropFilter = 'blur(' + px + 'px)'; };
    /* the rest of the case falls out of focus; nothing gets darker */
    var k = layer('-webkit-mask:' + m + ' 0 0/100% 100% no-repeat;mask:' + m + ' 0 0/100% 100% no-repeat;-webkit-backdrop-filter:blur(0px);backdrop-filter:blur(0px);transition:backdrop-filter .4s ease-out,-webkit-backdrop-filter .4s ease-out;');
    /* the sharp area hugs the object and grows with it as the camera moves in */
    k.style.transformOrigin = (o.left + o.width / 2) + 'px ' + (o.top + o.height / 2) + 'px';
    k.style.transition += ',transform 560ms cubic-bezier(.4,0,.2,1)';
    nudge(o, 1.07, 560, 'cubic-bezier(.4,0,.2,1)');
    void k.offsetWidth; blur(k, 12); k.style.transform = 'scale(1.07)';
    /* then the chosen object goes soft too, under a faint haze the colour of the page, and the next page comes into focus */
    var bg = getComputedStyle(document.body).backgroundColor || 'rgb(243,243,243)'; var veil = bg.replace(/^rgba?\(([^,]+,[^,]+,[^,)]+).*$/, 'rgba($1,');
    var z = layer('background:' + veil + '0);-webkit-backdrop-filter:blur(0px);backdrop-filter:blur(0px);transition:backdrop-filter .15s ease-in,-webkit-backdrop-filter .15s ease-in,background .15s ease-in;');
    Promise.all([get(clean), wait(380)]).then(function (r) {
      blur(z, 16); z.style.background = veil + '.55)';
      return wait(160).then(function () {
        if (n !== seq || !swap(r[0], url, true)) { k.remove(); z.remove(); hold(false); busy = false; return; }
        var shell = document.getElementById('shell'); shell.style.transition = 'none'; shell.style.transform = ''; shell.style.transformOrigin = '';
        k.remove(); z.style.pointerEvents = 'none';
        z.style.transition = 'backdrop-filter .42s cubic-bezier(.2,0,.2,1),-webkit-backdrop-filter .42s cubic-bezier(.2,0,.2,1),background .32s ease-out';
        void z.offsetWidth; blur(z, 0); z.style.background = veil + '0)';
        return wait(440).then(function () { z.remove(); hold(false); busy = false; });
      });
    }).catch(function () { delete cache[clean]; location.href = url; });
  }
  /* 3. lights out: the tubes go out quickly one after another, the one that lights the chosen object last; a screen outlives them all.
     Then, in the dark, a light from the front opens onto the next page. */
  var OFFN = {"l": 10, "p": 4};
  function caseBox() { var b = null; Array.prototype.forEach.call(document.querySelectorAll('.case-l,.case-p'), function (c) { if (c.offsetParent !== null) b = c; }); return b; }
  var offPre = {};
  function preOff() {
    var box = caseBox(); if (!box) return; var key = box.classList.contains('case-l') ? 'l' : 'p';
    ['research', 'systems', 'theatre', 'purples', '2-0-2-1', 'about'].forEach(function (slug) { for (var k = 1; k < OFFN[key]; k++) { var u = 'assets/off-' + key + '-' + slug + '-' + (k < 10 ? '0' : '') + k + '.jpg'; if (!offPre[u]) { offPre[u] = new Image(); offPre[u].src = u; } } });
  }
  function lights(a, url) {
    var box = caseBox(); if (!box) { dip(url); return; }
    var n = ++seq; var clean = url.split('#')[0]; busy = true; hold(true);
    var key = box.classList.contains('case-l') ? 'l' : 'p'; var N = OFFN[key];
    var slug = clean.split('/').pop().replace('.html', ''); var glow = slug !== 'about';
    var o = target(a); var stage = box.querySelector('.stage') || box; var S = stage.getBoundingClientRect();
    /* the tubes, as light maps over the real case */
    var lm = document.createElement('div'); lm.className = 'io-lm'; lm.style.background = '#fff'; var maps = [];
    for (var k = 1; k < N; k++) { var im = new Image(); im.alt = ''; im.src = 'assets/off-' + key + '-' + slug + '-' + (k < 10 ? '0' : '') + k + '.jpg'; lm.appendChild(im); maps[k] = im; }
    /* a screen gives its own light: keep its patch untouched by the maps */
    var keep = null;
    if (glow) { keep = document.createElement('div'); keep.style.cssText = 'position:absolute;background:#fff;z-index:2;filter:blur(3px);transition:opacity .16s ease-in;left:' + (o.left - S.left) + 'px;top:' + (o.top - S.top) + 'px;width:' + o.width + 'px;height:' + o.height + 'px'; lm.appendChild(keep); }
    stage.appendChild(lm);
    /* the rest of the page goes dark with the case */
    var R = box.getBoundingClientRect(); var mm = R.width / (key === 'l' ? 53.64 : 23.22) * .78;
    var sur = layer('pointer-events:all;'); sur.style.inset = 'auto'; sur.style.left = (R.left + mm) + 'px'; sur.style.top = (R.top + mm) + 'px'; sur.style.width = (R.width - 2 * mm) + 'px'; sur.style.height = (R.height - 2 * mm) + 'px';
    sur.style.boxShadow = '0 0 0 300vmax rgba(0,0,0,0)'; sur.style.transition = 'box-shadow .32s ease-in'; void sur.offsetWidth; sur.style.boxShadow = '0 0 0 300vmax rgba(0,0,0,1)';
    /* the other screens and projections go off at once */
    var off = [];
    Array.prototype.forEach.call(stage.querySelectorAll('video,.beam'), function (v) { var r = v.getBoundingClientRect(); var cx = r.left + r.width / 2, cy = r.top + r.height / 2; if (glow && cx > o.left && cx < o.right && cy > o.top && cy < o.bottom) return; off.push([v, v.style.transition, v.style.opacity]); v.style.transition = 'opacity .14s linear'; v.style.opacity = '0'; });
    var gap = key === 'l' ? 52 : 95, t = 60;
    var show = function (k) { maps.forEach(function (m, i) { if (m) m.style.opacity = i === k ? '1' : '0'; }); if (!k) lm.style.background = '#000'; };
    for (var i = 1; i < N; i++) (function (k) { setTimeout(function () { show(k); }, t); })(N - i), t += gap;
    t += 220;                                                        /* the last tube holds a moment */
    setTimeout(function () { show(0); }, t);
    if (glow) { t += 260; setTimeout(function () { keep.style.opacity = '0'; }, t); t += 160; }
    t += 170;                                                        /* a breath of full dark */
    var blk = layer('background:#000;opacity:0;');
    Promise.all([get(clean), wait(t)]).then(function (r) {
      blk.style.opacity = '1';
      lm.remove(); sur.remove(); off.forEach(function (x) { x[0].style.transition = x[1]; x[0].style.opacity = x[2]; });
      if (n !== seq || !swap(r[0], url, true)) { blk.remove(); hold(false); busy = false; return; }
      /* a light from the front: it opens where the object was and floods the page */
      var cx = o.left + o.width / 2, cy = o.top + o.height / 2; var far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) * 2;
      var r0 = Math.max(o.width, o.height) * .35, t0 = performance.now(), D = 480;
      return new Promise(function (res) {
        var f = function (now) { var u = Math.min(1, (now - t0) / D); var e = u * u * (3 - 2 * u); var rad = r0 + (far - r0) * Math.pow(e, 1.6);
          blk.style.background = 'radial-gradient(circle at ' + cx + 'px ' + cy + 'px, rgba(0,0,0,0) ' + (rad * .55) + 'px, rgba(0,0,0,' + (1 - e * .2) + ') ' + rad + 'px)';
          if (u < 1) requestAnimationFrame(f); else res(); };
        requestAnimationFrame(f);
      }).then(function () { blk.remove(); hold(false); busy = false; });
    }).catch(function () { delete cache[clean]; location.href = url; });
  }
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
    /* until the new transition is settled, objects in the case lead on through a plain dip to black */
    if (isHome() && a.closest('#case') && a.offsetParent !== null) { var fx = FX === 'dark' ? dark : FX === 'focus' ? focus : FX === 'lights' ? lights : null; if (fx) fx(a, u.pathname + u.search + u.hash); else dip(u.pathname + u.search + u.hash); return; }
    go(u.pathname + u.search + u.hash, true);
  });
  window.addEventListener('popstate', function () { go(location.pathname + location.search, false); });
  document.addEventListener('play', function (e) {
    var v = e.target; if (v && v.tagName === 'VIDEO' && !v.muted && Music.playing) Music.toggle();
  }, true);
  Music.mini(document.getElementById('tt'));
  enter();
})();
