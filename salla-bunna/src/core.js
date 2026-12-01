/* Bunna × Salla (Raed theme) — core runtime.
 * Loaded first. Every other file registers itself on window.BN.
 */
(function () {
  if (window.BN && window.BN.__core) return;

  var BN = (window.BN = window.BN || {});
  BN.__core = true;

  /* Where static Figma assets are served from. Overridden by the preview harness. */
  /* Live: BN.ASSET_MAP (prepended by tools/build.js) maps each file to its Salla CDN URL or an inline SVG.
     Preview: the harness sets BN.ASSET_BASE to the local assets folder. */
  BN.ASSET_BASE = BN.ASSET_BASE || '';
  BN.asset = function (name) { return (BN.ASSET_MAP && BN.ASSET_MAP[name]) || BN.ASSET_BASE + name; };

  /* ---------- tiny DOM helper ----------
   * BN.h('div', {class: 'x', onclick: fn, html: '<b>raw</b>'}, child, 'text', [more])
   */
  BN.h = function (tag, attrs) {
    var el = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  };
  function append(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) return c.forEach(function (x) { append(el, x); });
    el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }

  BN.icon = function (name, size, cls) {
    return BN.h('img', { src: BN.asset(name), alt: '', width: size, height: size, class: 'bn-ic ' + (cls || ''), loading: 'lazy', decoding: 'async' });
  };

  /* ---------- money ---------- */
  BN.price = function (amount) {
    var n = Number(amount || 0);
    var txt = n % 1 === 0 ? String(n) : n.toFixed(2);
    return BN.h('span', { class: 'bn-price' },
      BN.h('span', { class: 'bn-price__num' }, txt),
      BN.h('img', { class: 'bn-price__sar', src: BN.asset('ic-sar.svg'), alt: 'ر.س', width: 14, height: 16 }));
  };

  /* ---------- data (Salla Twilight SDK; mocked in preview) ---------- */
  BN.ready = function (fn) {
    var run = function () { try { fn(); } catch (e) { console.error('[BN]', e); } };
    if (window.salla && salla.onReady) salla.onReady(run);
    else if (document.readyState !== 'loading') run();
    else document.addEventListener('DOMContentLoaded', run);
  };

  /* opts: {source: 'latest'|'categories'|'selected'|'search'..., source_value, limit} */
  BN.products = function (opts) {
    return salla.product.api.fetch(Object.assign({ source: 'latest', limit: 8 }, opts || {}))
      .then(function (r) { return (r && r.data) || []; })
      .catch(function (e) { console.warn('[BN] products', e); return []; });
  };

  BN.addToCart = function (id, btn) {
    if (btn) btn.classList.add('is-loading');
    return salla.cart.api.quickAdd(id)
      .catch(function () { location.href = BN.productUrl({ id: id }); })
      .finally(function () { if (btn) btn.classList.remove('is-loading'); });
  };

  BN.toggleWishlist = function (id, btn) {
    try {
      return salla.wishlist.api.toggle ? salla.wishlist.api.toggle(id) : salla.wishlist.toggle(id);
    } catch (e) { console.warn('[BN] wishlist', e); }
  };

  BN.productUrl = function (p) { return p.url || ('/p' + p.id); };
  BN.productImage = function (p) { return (p.image && p.image.url) || (p.thumbnail) || ''; };

  /* ---------- page router ----------
   * Raed puts the template name on <body>: index, product-index (listing), product-single,
   * cart, page-single, brands-index, ... Pages register with BN.page('index', fn).
   */
  BN.pages = {};
  BN.page = function (name, fn) { BN.pages[name] = fn; };
  BN.isPage = function (name) { return document.body.classList.contains(name); };

  BN.mainEl = function () { return document.querySelector('main') || document.querySelector('.app-inner') || document.body; };

  /* Hide the theme's own blocks inside <main> and return a fresh root to render into. */
  BN.takeOver = function (pageName) {
    var main = BN.mainEl();
    document.documentElement.classList.add('bn-on', 'bn-' + pageName);
    var root = main.querySelector(':scope > .bn-root');
    if (!root) {
      root = BN.h('div', { class: 'bn-root bn-page-' + pageName, dir: 'rtl' });
      main.prepend(root);
    }
    root.innerHTML = '';
    return root;
  };

  BN.start = function () {
    document.documentElement.classList.add('bn-ready');
    Object.keys(BN.pages).forEach(function (name) {
      if (BN.isPage(name)) {
        try { BN.pages[name](); } catch (e) { console.error('[BN] page ' + name, e); }
      }
    });
    (BN.globals || []).forEach(function (fn) { try { fn(); } catch (e) { console.error('[BN] global', e); } });
  };
  BN.globals = [];
  BN.global = function (fn) { BN.globals.push(fn); };
})();
