window.HomeComponent = class extends DCLogic {
componentDidMount() {
var self = this;
/* velvet colour: picked once per visit; the number after each colour is its chance out of 100 */
var FELTS = [['#fffefb', 30], ['#F2FBFF', 20], ['#D7DDDB', 9], ['#212121', 5], ['#cdc3dd', 5], ['#FAEFF7', 5], ['#cae773', 5], ['#74E6F1', 5], ['#1E412D', 5], ['#D2ECE6', 5], ['#E5EBD0', 5], ['#1FFF00', 1]];
var tot = 0; FELTS.forEach(function (f) { tot += f[1]; });
var roll = Math.random() * tot; var pick = FELTS[0][0];
for (var i = 0; i < FELTS.length; i++) { roll -= FELTS[i][1]; if (roll < 0) { pick = FELTS[i][0]; break; } }
try { var kept = sessionStorage.getItem('felt'); if (kept && FELTS.some(function (f) { return f[0] === kept; })) pick = kept; else sessionStorage.setItem('felt', pick); } catch (e) {}
this._pickFelt = pick;
/* MUSIC: put the track's address here once the file is supplied */
/* each entry: address, chance. One is drawn per visit; when it ends another is drawn */
this._tracks = Music.tracks;
this._label = function () {
var n = ''; self._tracks.forEach(function (t) { if (t[0] === self._cur) n = t[2] + ' \u00b7 ' + t[3]; });
var out = ''; while (out.length < 22) out += n + ' \u00b7 ';
return out;
};
this._paint = function () {
var t = self._label(); var list = (self._h && self._h.lbls) || [];
list.forEach(function (el) {
if (el._t === t) return; el._t = t;
var d = parseFloat(el.getAttribute('data-d')) || 71;
while (el.firstChild) el.removeChild(el.firstChild);
for (var i = 0; i < t.length; i++) { var c = document.createElement('i'); c.textContent = t[i]; c.style.fontSize = (d * 0.0873).toFixed(2) + 'px'; c.style.transform = 'translate(-50%,-50%) rotate(' + (i * 360 / t.length).toFixed(2) + 'deg) translateY(-' + (d * 0.38).toFixed(2) + 'px)'; el.appendChild(c); }
});
};
this._cover = function () { var c = ''; self._tracks.forEach(function (t) { if (t[0] === self._cur) c = t[4]; }); return c; };
this._draw = function () { return Music.cur; };
this._toggle = function () { Music.toggle(); };
this._sync = function () { self._cur = Music.cur; self._paint(); self.setState({ playing: Music.playing, cover: self._cover() }); };
Music.on(this._sync);
/* music stays off until the record player is clicked */
this._fit = function () {
if (self._h) self._h.wake();
/* captions and the centre link follow their projection, wherever it has been moved to */
Array.prototype.forEach.call(document.querySelectorAll('.case-l a.proj'), function (p) {
for (var n = p.nextElementSibling; n && !(n.classList.contains('proj')); n = n.nextElementSibling) {
if (n.classList.contains('ptip')) { n.style.left = p.offsetLeft + 'px'; n.style.top = p.offsetTop + 'px'; n.style.width = p.offsetWidth + 'px'; n.style.height = p.offsetHeight + 'px'; }
else if (n.classList.contains('phit')) { n.style.left = (p.offsetLeft + p.offsetWidth * .16) + 'px'; n.style.top = (p.offsetTop + p.offsetHeight * .14) + 'px'; n.style.width = (p.offsetWidth * .68) + 'px'; n.style.height = (p.offsetHeight * .72) + 'px'; }
else break;
}
});
var cur = self.state || {}; var next = {}; var changed = false;
[['l', 1320], ['p', 460]].forEach(function (c) {
var el = self['_' + c[0]] || document.querySelector('.case-' + c[0]);
if (el && el.clientWidth > 0) { var k = Math.round(el.clientWidth / c[1] * 10000) / 10000; if (cur['k' + c[0]] !== k) { next['k' + c[0]] = k; changed = true; } }
});
if (changed) self.setState(next);
};
this._cur = Music.cur;
this.setState({ felt: this._pickFelt, cover: this._cover(), playing: Music.playing });
this._paint();
this._fit();
window.addEventListener('resize', this._fit);
if (window.ResizeObserver) {
this._ro = new ResizeObserver(this._fit);
['l', 'p'].forEach(function (n) { var el = self['_' + n] || document.querySelector('.case-' + n); if (el) self._ro.observe(el); });
}
}
componentWillUnmount() {
window.removeEventListener('resize', this._fit);
Music.off(this._sync);
document.removeEventListener('pointerdown', this._first, true); document.removeEventListener('keydown', this._first, true);
if (this._ro) this._ro.disconnect();
if (this._h && this._h.esc) document.removeEventListener('keydown', this._h.esc);
}
renderVals() {
var s = this.state || {}; var self = this;
var felt = s.felt ?? this.props.felt ?? '#1c1c1c';
var hx = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(felt)); var lum = 0.5;
if (hx) { var h = hx[1]; if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; lum = (0.2126 * parseInt(h.slice(0, 2), 16) + 0.7152 * parseInt(h.slice(2, 4), 16) + 0.0722 * parseInt(h.slice(4, 6), 16)) / 255; }
var under = Math.max(0, Math.min(0.92, (lum - 0.15) * 1.4));
/* two layouts share the page (wide and tall); only the one on screen loads and plays its videos */
var H = self._h;
if (!H) {
H = self._h = { vids: [], lbls: [], refs: {} };
H.wake = function () {
/* projections: start the silent loops of the layout on screen, and keep each one's underlay in step with it */
Array.prototype.forEach.call(document.querySelectorAll('video.pv'), function (v) {
if (v.offsetParent === null) return;
v.muted = true; v.defaultMuted = true; v.playsInline = true;
if (!v.getAttribute('src')) { v.src = v.getAttribute('data-src'); if (v.getAttribute('data-lead')) v.addEventListener('loadedmetadata', function () { try { if (v.duration && isFinite(v.duration)) v.currentTime = Math.random() * v.duration; } catch (e) {} }, { once: true }); }
if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
if (v.getAttribute('data-lead') && !v._sync) {
v._sync = true;
v.addEventListener('timeupdate', function () {
var st = v.closest('.stage'); var u = st && st.querySelector('video.under[data-k="' + v.getAttribute('data-k') + '"]');
if (u && Math.abs(u.currentTime - v.currentTime) > 0.25) { try { u.currentTime = v.currentTime; } catch (e) {} }
});
}
});
H.vids.forEach(function (o) {
var el = o.el; if (!el || el.offsetParent === null) return;
if (!el.getAttribute('src')) { el.src = el.getAttribute('data-src'); if (o.kind === 'full') { el.preload = 'auto'; try { el.load(); } catch (e) {} } }
if (o.kind !== 'full' && !o.done && el.paused) { var p = el.play(); if (p && p.catch) p.catch(function () {}); }
});
};
/* the short opening clip plays first; when it ends, hand over to the whole film if enough of it has loaded, otherwise play the opening again */
H.hand = function (o) {
var el = o.el; var b = self['_' + o.key.replace('va', 'vb')]; var ready = false;
if (b && b.readyState >= 3) { try { var r = b.buffered; for (var i = 0; i < r.length; i++) { if (r.start(i) <= 17 && r.end(i) >= 24) ready = true; } } catch (e) {} if (b.readyState === 4) ready = true; }
if (!ready) { el.currentTime = 0; var q = el.play(); if (q && q.catch) q.catch(function () {}); return; }
o.done = true;
b.addEventListener('playing', function () { el.style.visibility = 'hidden'; }, { once: true });
try { b.currentTime = el.duration || 16.7; } catch (e) {}
var p = b.play(); if (p && p.catch) p.catch(function () { o.done = false; el.style.visibility = ''; el.currentTime = 0; el.play(); });
};
}
var R = function (key, kind) { return H.refs[key] || (H.refs[key] = function (el) { if (!el || self['_' + key] === el) return; self['_' + key] = el; el.muted = true; el.defaultMuted = true; el.playsInline = true; var o = { el: el, kind: kind, key: key }; H.vids.push(o); if (kind === 'intro') el.addEventListener('ended', function () { H.hand(o); }); H.wake(); }); };
var RL = function (key) { return H.refs[key] || (H.refs[key] = function (el) { if (!el || H.lbls.indexOf(el) >= 0) return; H.lbls.push(el); if (self._paint && self._cur) self._paint(); }); };
var RT = function (key) { return H.refs[key] || (H.refs[key] = function (el) { if (!el || self['_' + key] === el) return; self['_' + key] = el; el.addEventListener('click', function () { if (self._toggle) self._toggle(); }); }); };
var RK = function (key, open) { return H.refs[key] || (H.refs[key] = function (el) { if (!el || self['_' + key] === el) return; self['_' + key] = el; el.addEventListener('click', function () { self.setState({ art: open }); }); }); };
if (!H.esc) { H.esc = function (e) { if (e.key === 'Escape' && self.state && self.state.art) self.setState({ art: false }); }; document.addEventListener('keydown', H.esc); }
return {
felt: felt,
under: under,
kl: s.kl ?? 1,
kp: s.kp ?? 1,
refL: function (el) { self._l = el; },
refP: function (el) { self._p = el; },
spin: s.playing === true ? 'running' : 'paused',
led: s.playing === true ? '#39d98a' : '#4a4a4a',
ledGlow: s.playing === true ? '0 0 4px 1px rgba(57,217,138,.8)' : 'none',
pressed: s.playing === true ? 'true' : 'false',
artShow: s.art === true ? 'flex' : 'none',
refArt: RK('a1', true), refArtp: RK('a2', true), refArtView: RK('a3', false), refArtX: RK('a4', false),
cover: s.cover ?? 'assets/c894c5b82026.jpg?v=d2b339e5',
refV: R('va', 'intro'), refV2: R('vb', 'full'), refA: R('aa', 'loop'),
refVp: R('vap', 'intro'), refV2p: R('vbp', 'full'), refAp: R('aap', 'loop'),
refLbl: RL('l1'), refLblp: RL('l2'), refT: RT('t1'), refTp: RT('t2')
};
}
};
