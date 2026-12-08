/* Page changes without a full reload, so the music carries on. Every page is still a real file and opens on its own. */
(function () {
  var home = null, first = true;

  /* Opening of the home page. It doubles as the loading screen: the light keeps passing over the frame until the case has loaded, and always passes at least once. */
  function intro() {
    var root = document.documentElement;
    var box = null; Array.prototype.forEach.call(document.querySelectorAll('.case-l,.case-p'), function (c) { if (c.offsetParent !== null) box = c; });
    if (!box) { root.classList.remove('intro'); return; }
    var land = box.classList.contains('case-l');
    var mk = function (id) { var d = document.createElement('div'); d.id = id; document.body.appendChild(d); return d; };
    var out = mk('intro-out'), inn = mk('intro-in'), band = mk('intro-band'), bloom = mk('intro-bloom');
    var lay = function () {
      var r = box.getBoundingClientRect(); var u = r.width / (land ? 53.64 : 23.22); var a = .74 * u, b = 1.56 * u;
      var set = function (el, m) { el.style.left = (r.left + m) + 'px'; el.style.top = (r.top + m) + 'px'; el.style.width = (r.width - 2 * m) + 'px'; el.style.height = (r.height - 2 * m) + 'px'; };
      set(out, a); set(band, a - 1); set(inn, b); set(bloom, b);
    };
    lay(); window.addEventListener('resize', lay);
    var lock = root.style.overflow; root.style.overflow = 'hidden';
    root.classList.remove('intro');
    var ready = false;
    var img = box.querySelector('img'); var okImg = function () { return !img || (img.complete && img.naturalWidth > 0); };
    var poll = setInterval(function () { lay(); if (okImg() && document.readyState === 'complete') { ready = true; clearInterval(poll); } }, 120);
    setTimeout(function () { ready = true; }, 9000);
    /* the light: a soft slanted band that travels across; only where it falls can the metal be seen */
    var PASS = 2300, t0 = null, passes = 0;
    var paint = function (p, dim) {
      var c = -30 + p * 160; var w = 16;
      var g = 'linear-gradient(105deg,#000 ' + (c - w) + '%,rgba(0,0,0,' + dim + ') ' + (c - w * .45) + '%,rgba(0,0,0,' + (dim * .2) + ') ' + c + '%,rgba(0,0,0,' + dim + ') ' + (c + w * .45) + '%,#000 ' + (c + w) + '%)';
      band.style.webkitMaskImage = g; band.style.maskImage = g;
    };
    var sweep = function (ts) {
      if (t0 === null) t0 = ts; var p = (ts - t0) / PASS;
      if (p >= 1) { passes++; if (ready && passes >= 1) { paint(2, 1); flicker(); return; } t0 = ts; p = 0; }
      var e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      paint(e, .55); requestAnimationFrame(sweep);
    };
    paint(-1, 1); requestAnimationFrame(sweep);
    /* the tubes catch, drop out and catch again before they stay on */
    var flicker = function () {
      band.style.webkitMaskImage = 'none'; band.style.maskImage = 'none';
      var lit = function (v) { inn.style.opacity = String(1 - v); band.style.opacity = String(1 - Math.min(1, v * 1.15)); bloom.style.opacity = String(Math.min(1, v * 1.2)); };
      lit(0);
      var steps = [[260, .5], [55, 0], [150, .22], [40, 0], [330, .75], [70, .1], [45, .6], [35, 0], [240, .35], [60, 0], [420, 1]];
      var i = 0; var next = function () {
        if (i >= steps.length) { finish(); return; }
        var st = steps[i++]; setTimeout(function () { lit(st[1]); next(); }, st[0]);
      };
      next();
    };
    var finish = function () {
      box.style.transition = 'filter .7s ease-out'; box.style.filter = 'brightness(1.28)';
      requestAnimationFrame(function () { box.style.filter = 'brightness(1)'; });
      bloom.style.transition = 'opacity .7s ease-out'; bloom.style.opacity = '0';
      out.style.transition = 'box-shadow .75s ease-out'; out.style.boxShadow = '0 0 0 300vmax rgba(0,0,0,0)'; out.style.pointerEvents = 'none';
      setTimeout(function () { [out, inn, band, bloom].forEach(function (d) { d.remove(); }); box.style.transition = ''; box.style.filter = ''; root.style.overflow = lock; window.removeEventListener('resize', lay); }, 820);
    };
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
    document.body.appendChild(hole); document.documentElement.style.overflow = 'hidden';
    shell.style.transformOrigin = (o.left + o.width / 2 + scrollX) + 'px ' + (o.top + o.height / 2 + scrollY) + 'px';
    shell.style.transition = 'transform .85s cubic-bezier(.6,0,.2,1)';
    var done = function () { var f = document.getElementById('fx'); if (f) f.remove(); var c = document.getElementById('fxc'); if (c) c.remove(); document.documentElement.style.overflow = ''; busy = false; };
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
        return wait(1080).then(function () { var f = document.getElementById('fx'); if (f) f.remove(); document.documentElement.style.overflow = ''; busy = false; });
      });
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
    if (isHome() && a.closest('#case') && a.offsetParent !== null) { push(a, u.pathname + u.search + u.hash); return; }
    go(u.pathname + u.search + u.hash, true);
  });
  window.addEventListener('popstate', function () { go(location.pathname + location.search, false); });
  document.addEventListener('play', function (e) {
    var v = e.target; if (v && v.tagName === 'VIDEO' && !v.muted && Music.playing) Music.toggle();
  }, true);
  Music.mini(document.getElementById('tt'));
  enter();
})();
