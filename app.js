/* Page changes without a full reload, so the music carries on. Every page is still a real file and opens on its own. */
(function () {
  var home = null;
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
      var h = g.querySelector('[data-hero] .fr-in') || g.querySelector('.fr-in'); var r = null;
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
    var t0 = src ? src.currentTime : 0;
    var shell = document.getElementById('shell'); var hole = document.createElement('div'); hole.id = 'fx';
    hole.style.cssText = 'position:fixed;z-index:90;pointer-events:all;left:' + o.left + 'px;top:' + o.top + 'px;width:' + o.width + 'px;height:' + o.height + 'px;box-shadow:0 0 0 300vmax rgba(0,0,0,0);background:rgba(0,0,0,0);transition:transform .85s cubic-bezier(.6,0,.2,1),box-shadow .85s cubic-bezier(.5,0,.4,1),background-color .16s linear';
    document.body.appendChild(hole); document.documentElement.style.overflow = 'hidden';
    shell.style.transformOrigin = (o.left + o.width / 2 + scrollX) + 'px ' + (o.top + o.height / 2 + scrollY) + 'px';
    shell.style.transition = 'transform .85s cubic-bezier(.6,0,.2,1)';
    var page = Promise.resolve(txt); var t1 = performance.now();
    new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(function () {
      var tf = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
      shell.style.transform = tf; hole.style.transform = tf; hole.style.boxShadow = '0 0 0 300vmax rgba(0,0,0,1)';
      r();
    }); }); }).then(function () { return wait(880); }).then(function () { hole.style.backgroundColor = 'rgba(0,0,0,1)'; return wait(180); }).then(function () { return page; }).then(function (txt) {
      shell.style.transition = 'none'; shell.style.transform = ''; shell.style.transformOrigin = '';
      if (n !== seq || !swap(txt, url, true)) { hole.remove(); document.documentElement.style.overflow = ''; busy = false; return; }
      var hero = document.querySelector('#view [data-hero] .fr-in') || document.querySelector('#view .fr-in');
      var hv = hero && hero.querySelector('video[data-sync]');
      if (hv && src) {
        var dt = (performance.now() - t1) / 1000; var seek = function () { try { var d = hv.duration; var t = t0 + dt; if (d && isFinite(d)) t = t % d; hv.currentTime = t; } catch (e) {} };
        hv.muted = true; if (hv.readyState >= 1) seek(); else hv.addEventListener('loadedmetadata', seek, { once: true });
        var p = hv.play(); if (p && p.catch) p.catch(function () {});
      }
      var h = hero ? hero.getBoundingClientRect() : { left: vw / 2, top: vh / 2, width: 0, height: 0 };
      hole.style.transition = 'none'; hole.style.transform = '';
      hole.style.left = h.left + 'px'; hole.style.top = h.top + 'px'; hole.style.width = h.width + 'px'; hole.style.height = h.height + 'px';
      void hole.offsetWidth;
      hole.style.transition = 'background-color .22s linear,box-shadow .45s ease-out'; hole.style.pointerEvents = 'none';
      hole.style.backgroundColor = 'rgba(0,0,0,0)';
      return wait(200).then(function () { hole.style.boxShadow = '0 0 0 300vmax rgba(0,0,0,0)'; return wait(470); }).then(function () { hole.remove(); document.documentElement.style.overflow = ''; busy = false; });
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
