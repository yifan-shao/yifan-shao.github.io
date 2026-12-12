/* One record player for the whole site. The audio lives here, so it keeps playing while the pages change. */
(function () {
  var T = [
['assets/39529ec92bc3.mp4?v=c52952b8', 15, 'Endless', 'Frank Ocean', 'assets/c894c5b82026.jpg?v=d2b339e5'],
['assets/59b077730667.mp4?v=bedc4c76', 15, 'Endless', 'Frank Ocean', 'assets/c894c5b82026.jpg?v=d2b339e5'],
['assets/ecdd06b0df9e.mp4?v=d7f263b2', 15, 'Endless', 'Frank Ocean', 'assets/c894c5b82026.jpg?v=d2b339e5'],
['assets/2326cbf8801f.mp4?v=35b51eaa', 15, 'Endless', 'Frank Ocean', 'assets/c894c5b82026.jpg?v=d2b339e5'],
['assets/09f35580a132.mp4?v=02ba2b8b', 15, 'Endless', 'Frank Ocean', 'assets/c894c5b82026.jpg?v=d2b339e5'],
['assets/dc3f4913ca2b.mp4?v=1a355b1e', 10, 'Sensitive', 'Mr Twin Sister', 'assets/035b88f03d33.jpg?v=dcb106e2'],
['assets/b10d8a5f5be2.mp4?v=812fb564', 8, 'Africa', 'D\'Angelo', 'assets/127c4f628758.jpg?v=36ceaf27'],
['assets/a93e69f21631.mp4?v=2bd49bd9', 7, 'Futura Free', 'Frank Ocean', 'assets/175a9b288fef.jpg?v=5e93b9ed']
];
  var subs = [];
  var M = window.Music = { tracks: T, cur: null, playing: false, audio: null };
  function draw() {
    var list = T.filter(function (t) { return t[0] !== M.cur || T.length < 2; });
    var tot = 0; list.forEach(function (t) { tot += t[1]; }); var r = Math.random() * tot;
    for (var i = 0; i < list.length; i++) { r -= list[i][1]; if (r < 0) return list[i][0]; }
    return list[0][0];
  }
  function tell() { subs.slice().forEach(function (f) { try { f(M); } catch (e) {} }); }
  M.info = function () { for (var i = 0; i < T.length; i++) if (T[i][0] === M.cur) return { name: T[i][2], artist: T[i][3], cover: T[i][4] }; return { name: '', artist: '', cover: '' }; };
  M.on = function (f) { subs.push(f); }; M.off = function (f) { subs = subs.filter(function (g) { return g !== f; }); };
  M.label = function () { var i = M.info(); var n = i.name + ' · ' + i.artist; var out = ''; while (out.length < 22) out += n + ' · '; return out; };
  function ensure() {
    if (M.audio) return;
    M.audio = new Audio(M.cur);
    M.audio.addEventListener('ended', function () { M.cur = draw(); M.audio.src = M.cur; tell(); var p = M.audio.play(); if (p && p.catch) p.catch(function () {}); });
  }
  M.toggle = function () {
    ensure();
    if (!M.playing) { M.playing = true; var p = M.audio.play(); if (p && p.catch) p.catch(function () { M.playing = false; tell(); }); }
    else { M.playing = false; M.audio.pause(); }
    tell();
  };
  M.cur = draw();

  /* the small record player in the corner of every page but the home page */
  function ring(el, text, d) {
    if (el._t === text) return; el._t = text;
    while (el.firstChild) el.removeChild(el.firstChild);
    for (var i = 0; i < text.length; i++) {
      var c = document.createElement('i'); c.textContent = text[i];
      c.style.fontSize = (d * 0.0873).toFixed(2) + 'px';
      c.style.transform = 'translate(-50%,-50%) rotate(' + (i * 360 / text.length).toFixed(2) + 'deg) translateY(-' + (d * 0.38).toFixed(2) + 'px)';
      el.appendChild(c);
    }
  }
  M.mini = function (root) {
    if (!root) return;
    var disc = root.querySelector('.tt-disc'), cover = root.querySelector('.tt-cover'), rg = root.querySelector('.tt-ring'), led = root.querySelector('.tt-led');
    function paint() {
      var i = M.info();
      if (cover.getAttribute('src') !== i.cover) cover.setAttribute('src', i.cover);
      var d = disc.getBoundingClientRect().width; if (!d) return; ring(rg, M.label(), d);
      disc.style.animationPlayState = M.playing ? 'running' : 'paused';
      led.classList.toggle('on', M.playing);
      root.setAttribute('aria-pressed', M.playing ? 'true' : 'false');
      root.title = (M.playing ? 'Pause' : 'Play') + ': ' + i.name + ' · ' + i.artist;
    }
    root.addEventListener('click', function () { M.toggle(); });
    M.on(paint); paint();
    /* the letters are sized from the disc, so lay them out again whenever the disc changes size */
    var relay = function () { rg._t = null; paint(); };
    if (window.ResizeObserver) new ResizeObserver(relay).observe(disc);
    window.addEventListener('load', relay); if (document.fonts && document.fonts.ready) document.fonts.ready.then(relay);
  };
})();
