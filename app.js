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
    if (page === 'home' && window.HomeComponent) { home = DC.mount(window.HomeComponent, { felt: '#d7dddb' }, v); }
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
  function go(url, push) {
    var n = ++seq; var clean = url.split('#')[0];
    get(clean).then(function (txt) {
      if (n !== seq) return;
      var doc = new DOMParser().parseFromString(txt, 'text/html'); var nv = doc.getElementById('view');
      if (!nv) { location.href = url; return; }
      leave();
      var v = document.getElementById('view');
      v.innerHTML = nv.innerHTML;
      ['data-page', 'data-sec'].forEach(function (k) { var x = nv.getAttribute(k); if (x == null) v.removeAttribute(k); else v.setAttribute(k, x); });
      document.title = doc.title;
      if (push) history.pushState({}, '', url);
      window.scrollTo(0, 0);
      enter();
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
    go(u.pathname + u.search + u.hash, true);
  });
  window.addEventListener('popstate', function () { go(location.pathname + location.search, false); });
  document.addEventListener('play', function (e) {
    var v = e.target; if (v && v.tagName === 'VIDEO' && !v.muted && Music.playing) Music.toggle();
  }, true);
  Music.mini(document.getElementById('tt'));
  enter();
})();
