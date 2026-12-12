/* Minimal page runtime: fills {{holes}} in the page template from the component's renderVals(). */
(function () {
  var HOLE = /\{\{\s*([\w$]+)\s*\}\}/g;
  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (p) {
    if (!this.state) this.state = {};
    for (var k in p) this.state[k] = p[k];
    if (this.__render) this.__render();
  };
  window.DCLogic = DCLogic;
  window.DC = {
    mount: function (C, props, host) {
      var inst = new C(props); if (!inst.props) inst.props = props || {}; if (!inst.state) inst.state = {};
      var tpl = (host || document).querySelector('template#dc') || document.getElementById('dc'); var frag = tpl.content.cloneNode(true);
      var kids = Array.prototype.slice.call(frag.childNodes);
      /* the page carries a wide and a narrow case; only the one on screen fetches its pictures, the other waits until the window changes */
      var narrow = window.matchMedia ? window.matchMedia('(max-width:760px)') : null;
      var idle = frag.querySelector(narrow && narrow.matches ? '.case-l' : '.case-p');
      if (idle && narrow) {
        var lazy = [];
        Array.prototype.forEach.call(idle.querySelectorAll('img[src],video[poster],video[src]'), function (e) { (e.tagName === 'IMG' ? ['src'] : ['src', 'poster']).forEach(function (a) { var v = e.getAttribute(a); if (!v || v.indexOf('{{') >= 0) return; e.setAttribute('data-lz-' + a, v); e.removeAttribute(a); }); lazy.push(e); });
        var wake_ = function () { lazy.forEach(function (e) { ['src', 'poster'].forEach(function (a) { var v = e.getAttribute('data-lz-' + a); if (v) { e.setAttribute(a, v); e.removeAttribute('data-lz-' + a); } }); }); lazy = []; if (narrow.removeEventListener) narrow.removeEventListener('change', wake_); };
        if (narrow.addEventListener) narrow.addEventListener('change', wake_);
      }
      var binds = [], refs = [];
      var walker = document.createTreeWalker(frag, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      var n;
      while ((n = walker.nextNode())) {
        if (n.nodeType === 3) { if (n.nodeValue.indexOf('{{') >= 0) binds.push({ node: n, tpl: n.nodeValue }); continue; }
        var at = Array.prototype.slice.call(n.attributes);
        for (var i = 0; i < at.length; i++) {
          var a = at[i]; if (a.value.indexOf('{{') < 0) continue;
          if (a.name === 'ref') { var m = /\{\{\s*([\w$]+)\s*\}\}/.exec(a.value); refs.push({ el: n, key: m && m[1] }); n.removeAttribute('ref'); }
          else binds.push({ el: n, name: a.name, tpl: a.value });
        }
      }
      var busy = false, again = false, mounted = false;
      function fill(vals) {
        binds.forEach(function (b) {
          var v = b.tpl.replace(HOLE, function (_, k) { var x = vals[k]; return x == null ? '' : String(x); });
          if (b.last === v) return; b.last = v;
          if (b.node) b.node.nodeValue = v; else b.el.setAttribute(b.name, v);
        });
      }
      function render() {
        if (busy) { again = true; return; }
        busy = true;
        try {
          do {
            again = false;
            var vals = inst.renderVals ? inst.renderVals() : {};
            fill(vals);
            if (mounted) refs.forEach(function (r) { var f = vals[r.key]; if (typeof f === 'function') f(r.el); });
          } while (again);
        } finally { busy = false; }
      }
      inst.__render = render;
      render();
      (host || document.body).appendChild(frag);
      mounted = true;
      render();
      if (inst.componentDidMount) inst.componentDidMount();
      inst.unmount = function () { if (inst.componentWillUnmount) inst.componentWillUnmount(); inst.__render = null; kids.forEach(function (k) { if (k.parentNode) k.parentNode.removeChild(k); }); };
      return inst;
    }
  };
})();
