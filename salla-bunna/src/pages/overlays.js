/* Global overlays: mini cart drawer, quick view, search panel, mobile menu.
 * Figma: mini cart 377:21743 (desktop) / 375:19478 (mobile); quick view 376:2652 / 375:23423;
 * search 377:2903 / 377:13471; mobile menu 413:4178.
 * Opened from header buttons ([data-bn-open="minicart|search|menu"] → BN.open.*), from the product card
 * (BN.quickView(product)) and automatically after an item is added to the cart (Salla cart events).
 * Cart data/actions go through the Salla SDK (salla.cart.api.details / updateItem / deleteItem / addItem).
 */
(function () {
  var BN = window.BN, h = BN.h;

  BN.FREE_SHIPPING = BN.FREE_SHIPPING || 199;          // SAR threshold used when Salla's cart has no free_shipping_bar
  BN.SEARCH_POPULAR = BN.SEARCH_POPULAR || ['محاصيل اسبريسو', 'دول المحاصيل', 'القهوة التركية', 'محاصيل فلتر'];

  /* ======================= shared helpers (also used by cart.js) ======================= */
  var U = BN.ui = BN.ui || {};

  U.num = function (v) {
    if (v && typeof v === 'object') v = v.amount != null ? v.amount : v.value;
    var n = parseFloat(v);
    return isNaN(n) ? 0 : n;
  };
  U.fmt2 = function (n) { return U.num(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  U.fmt = function (n) { n = U.num(n); return n % 1 === 0 ? String(n) : n.toFixed(2); };
  U.arDigits = function (s) { return String(s).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }).replace(/\./g, '.'); };
  U.sar = function (file, w, hh, cls) { return h('img', { class: 'bn-ovl-sar ' + (cls || ''), src: BN.asset(file || 'ic-sar.svg'), alt: 'ر.س', width: w || 14, height: hh || 16 }); };
  U.img = function (file, w, hh, cls, alt) { return h('img', { class: cls || null, src: BN.asset(file), alt: alt || '', width: w, height: hh, decoding: 'async' }); };

  /* Normalise salla.cart.api.details() into {items, count, sub_total, total, shipping, remaining, percent}. */
  U.cart = function (r) {
    var c = (r && r.data && (r.data.cart || r.data)) || (r && r.cart) || r || {};
    var items = (c.items || c.products || []).map(U.item);
    var count = c.count != null ? +c.count : items.reduce(function (s, it) { return s + it.qty; }, 0);
    var sub = U.num(c.sub_total != null ? c.sub_total : c.subtotal);
    if (!sub) sub = items.reduce(function (s, it) { return s + it.cur * it.qty; }, 0);
    var total = U.num(c.total) || sub;
    var ship = c.real_shipping_cost != null ? c.real_shipping_cost : (c.shipping_cost != null ? c.shipping_cost : c.shipping);
    var fsb = c.free_shipping_bar || null;
    var remaining = fsb && fsb.remaining != null ? U.num(fsb.remaining) : Math.max(0, BN.FREE_SHIPPING - sub);
    var percent = fsb && fsb.percent != null ? U.num(fsb.percent) : Math.min(100, (sub / BN.FREE_SHIPPING) * 100);
    if (fsb && fsb.has_free_shipping) { remaining = 0; percent = 100; }
    return { raw: c, items: items, count: count, sub_total: sub, total: total,
      shipping: ship == null ? null : U.num(ship), remaining: remaining, percent: percent };
  };
  U.item = function (it) {
    var price = U.num(it.price), special = U.num(it.special_price), orig = U.num(it.original_price || it.regular_price);
    var cur = special && special < price ? special : price;
    var was = cur < price ? price : (orig > cur ? orig : 0);
    var prod = it.product || {};
    var cat = (prod.category && prod.category.name) || (prod.categories && prod.categories[0] && prod.categories[0].name) || it.category_name || '';
    return {
      id: it.id, pid: it.product_id || prod.id, name: it.product_name || it.name || prod.name || '',
      img: it.product_image || (it.image && (it.image.url || it.image)) || (prod.image && prod.image.url) || prod.thumbnail || '',
      url: it.url || prod.url || '#', qty: +it.quantity || 1, cur: cur, was: was, cat: cat,
      off: was ? Math.round((1 - cur / was) * 100) : 0
    };
  };
  U.details = function () {
    try { return salla.cart.api.details().then(U.cart); } catch (e) { return Promise.reject(e); }
  };
  U.updateQty = function (id, qty) {
    var api = salla.cart.api;
    if (api.updateItem) return api.updateItem({ id: id, quantity: qty });
    return salla.cart.updateItem({ id: id, quantity: qty });
  };
  U.deleteItem = function (id) {
    var api = salla.cart.api;
    return api.deleteItem ? api.deleteItem(id) : salla.cart.deleteItem(id);
  };
  U.checkout = function () {
    try {
      if (salla.cart.submit) return salla.cart.submit();
      if (salla.cart.api.submit) return salla.cart.api.submit();
    } catch (e) { /* fall through */ }
    location.href = U.cartUrl();
  };
  U.cartUrl = function () { try { return (salla.url && salla.url.get && salla.url.get('cart')) || '/cart'; } catch (e) { return '/cart'; } };

  /* Free-shipping progress (Figma "Bar+Content"). variant: 'cart' | 'mc' */
  U.shipBar = function (cart, variant) {
    var msg = cart.remaining > 0
      ? 'أضف مشتريات بقيمة  ' + U.fmt2(cart.remaining) + ' ريال  للحصول على شحن مجاني '
      : 'مبروك! حصلت على شحن مجاني';
    var icons = variant === 'mc'
      ? [U.img('ovl-shipping-fast.svg', 18, 18, 'bn-ovl-ship__ic bn-ovl-ship__ic--d'), U.img('ovl-free-delivery.svg', 22, 24, 'bn-ovl-ship__ic bn-ovl-ship__ic--m')]
      : [U.img('cart-free-delivery.svg', 30, 32, 'bn-ovl-ship__ic')];
    var pct = Math.max(0, Math.min(100, cart.percent));
    return h('div', { class: 'bn-ovl-ship bn-ovl-ship--' + variant },
      h('div', { class: 'bn-ovl-ship__row' }, icons, h('p', { class: 'bn-ovl-ship__txt' }, msg)),
      h('div', { class: 'bn-ovl-ship__bar' }, h('span', { class: 'bn-ovl-ship__fill', style: { width: pct + '%' } })));
  };

  /* Payment methods strip (Figma 375:17064 / 376:7777). Composite logos are rebuilt from their Figma layers. */
  function L(file, inset, extra) {
    var st = Object.assign({ position: 'absolute', inset: inset || '0' }, extra || {});
    return h('span', { class: 'bn-ovl-pay__l', style: st }, h('img', { src: BN.asset(file), alt: '' }));
  }
  function box(w, hh, cls, kids, style) {
    return h('span', { class: 'bn-ovl-pay__i ' + (cls || ''), style: Object.assign({ width: w + 'px', height: hh + 'px' }, style || {}) }, kids);
  }
  U.tamara = function (w, hh) {
    var k = w / 38;
    return box(w, hh, 'bn-ovl-pay__tamara', [
      h('span', { class: 'bn-ovl-pay__tm', style: {
        position: 'absolute', inset: '4.17% 1.5% 4.11% 1.51%', overflow: 'hidden',
        webkitMaskImage: 'url("' + BN.asset('cart-tamara-mask1.svg') + '")', maskImage: 'url("' + BN.asset('cart-tamara-mask1.svg') + '")',
        webkitMaskSize: (36.485 * k) + 'px ' + (11.592 * k) + 'px', maskSize: (36.485 * k) + 'px ' + (11.592 * k) + 'px',
        webkitMaskPosition: (0.185 * k) + 'px ' + (0.181 * k) + 'px', maskPosition: (0.185 * k) + 'px ' + (0.181 * k) + 'px',
        webkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' } },
        h('img', { src: BN.asset('cart-tamara-fill.jpg'), alt: '', style: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' } })),
      L('cart-tamara-word.svg', '16.32% 18.21% 16.61% 17.77%')
    ], { overflow: 'hidden' });
  };
  U.payStrip = function (cls) {
    var western = box(48, 24, 'bn-ovl-pay__base', [
      h('span', { class: 'bn-ovl-pay__wu' },
        L('cart-x-c7dd3.svg', '0 58.88% -0.02% -0.02%'),
        L('cart-x-8adf9.svg', '0 8.31% 52.73% 45.05%'),
        L('cart-x-4de46.svg', '11.62% 0.01% -0.02% 45.91%'),
        L('cart-x-a2c32.svg', '64.39% 33.62% 0.61% 55.78%'),
        L('cart-x-17f1c.svg', '52.46% 24.31% -0.03% 64.33%'),
        L('cart-x-1e698.svg', '11.43% 13.54% 0.82% 76.46%'),
        h('span', { class: 'bn-ovl-pay__wuo' }, 'o'))
    ]);
    var bank = box(34, 24, 'bn-ovl-pay__base bn-ovl-pay__base--w', [h('img', { class: 'bn-ovl-pay__bank', src: BN.asset('cart-bank.png'), alt: '' })]);
    var paypal = box(38, 24, 'bn-ovl-pay__base', [L('cart-paypal.svg', '24.21% 35.01% 24.21% 35.02%')]);
    var mada = box(41, 17.263, '', [L('cart-pay-384578.svg')]);
    var visa = box(34.32, 22, '', [L('cart-pay-icon-a.svg')]);
    var tabby = box(41, 22, 'bn-ovl-pay__white', [L('cart-pay-366974.svg', '22.16% 6.05%')]);
    var mc = box(35, 22, '', [L('cart-pay-icon-b-base.svg'), L('cart-pay-icon-b-vec.svg', '4.17% 2.63%'), L('cart-pay-vec1.png', '15.43% 4.91% 15.43% 9.98%')], { overflow: 'hidden' });
    var cod = box(35.2, 22, '', [L('cart-pay-icon-c-base.svg'), L('cart-pay-icon-c-vec.svg', '4.16% 2.62% 4.17% 2.64%'),
      h('img', { src: BN.asset('cart-cod.png'), alt: '', class: 'bn-ovl-pay__c', style: { width: '21.491px', height: '14.08px', marginLeft: '0.44px', marginTop: '0.58px' } })], { overflow: 'hidden', borderRadius: '3.52px' });
    var valu = box(37.84, 22, '', [L('cart-pay-icon-d-base.svg'), L('cart-pay-icon-d-vec.svg', '4.16% 2.63% 4.17% 2.64%'),
      h('img', { src: BN.asset('cart-valu.png'), alt: '', class: 'bn-ovl-pay__c', style: { width: '32.041px', height: '7.04px', marginLeft: '1.1px', marginTop: '0.58px' } })], { overflow: 'hidden', borderRadius: '3.52px' });
    var apple = box(44, 22, '', [L('cart-pay-icon-e.svg')]);
    return h('div', { class: 'bn-ovl-pay ' + (cls || '') },
      h('div', { class: 'bn-ovl-pay__row' }, western, bank, paypal, mada, U.tamara(41, 14.072), visa, tabby, mc, cod, valu, apple));
  };

  /* ======================= overlay host ======================= */
  var host, current = null;
  function ensureHost() {
    if (host && host.isConnected) return host;
    host = h('div', { class: 'bn-ovl-host bn-root', dir: 'rtl' });
    document.body.appendChild(host);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    return host;
  }
  function headerBottom() {
    var hd = document.querySelector('header.bn-hd') || document.querySelector('.bn-hd');
    if (!hd) return 0;
    return Math.max(0, Math.round(hd.getBoundingClientRect().bottom));
  }
  function open(name, panel, opts) {
    opts = opts || {};
    close(true);
    ensureHost();
    var top = opts.belowHeader ? headerBottom() : 0;
    var el = h('div', { class: 'bn-ovl bn-ovl--' + name, role: 'dialog', 'aria-modal': 'true', style: { top: top + 'px' } },
      h('div', { class: 'bn-ovl__backdrop', onclick: function () { close(); } }),
      panel);
    host.appendChild(el);
    document.documentElement.classList.add('bn-ovl-lock');
    current = { name: name, el: el };
    requestAnimationFrame(function () { el.classList.add('is-open'); });
    return el;
  }
  function close(instant) {
    if (!current) return;
    var el = current.el;
    current = null;
    document.documentElement.classList.remove('bn-ovl-lock');
    if (instant) { el.remove(); return; }
    el.classList.remove('is-open');
    setTimeout(function () { el.remove(); }, 220);
  }
  BN.closeOverlay = function () { close(); };
  function closeBtn(file, cls, size) {
    return h('button', { type: 'button', class: 'bn-ovl__x ' + (cls || ''), 'aria-label': 'إغلاق', onclick: function () { close(); } },
      U.img(file || 'ovl-close.svg', size || 24, size || 24));
  }

  /* ======================= mini cart ======================= */
  function qtyCtrl(value, onChange, cls) {
    var val = h('span', { class: 'bn-ovl-qty__v' }, String(value));
    var set = function (d) {
      var n = Math.max(1, (+val.textContent || 1) + d);
      if (n === +val.textContent) return;
      val.textContent = n; onChange(n);
    };
    return h('div', { class: 'bn-ovl-qty ' + (cls || '') },
      h('button', { type: 'button', class: 'bn-ovl-qty__b bn-ovl-qty__b--minus', 'aria-label': 'إنقاص', onclick: function () { set(-1); } }, U.img('ovl-minus.svg', 16, 16)),
      val,
      h('button', { type: 'button', class: 'bn-ovl-qty__b bn-ovl-qty__b--plus', 'aria-label': 'زيادة', onclick: function () { set(1); } }, U.img('ovl-plus.svg', 32, 32)));
  }

  function mcItem(it, refresh) {
    var busy = false;
    var row = h('div', { class: 'bn-ovl-mc__item' },
      h('div', { class: 'bn-ovl-mc__info' },
        h('div', { class: 'bn-ovl-mc__txt' },
          it.cat ? h('p', { class: 'bn-ovl-mc__cat' }, it.cat) : null,
          h('a', { class: 'bn-ovl-mc__name', href: it.url }, it.name),
          h('div', { class: 'bn-ovl-mc__prices' },
            h('span', { class: 'bn-ovl-mc__cur' }, h('span', null, U.fmt(it.cur)), U.sar()),
            it.was ? h('span', { class: 'bn-ovl-mc__was' }, h('s', null, U.fmt(it.was)), U.sar('cart-sar-grey.svg')) : null),
          it.off ? h('span', { class: 'bn-ovl-mc__tag' }, 'خصم ' + it.off + '%') : null),
        h('div', { class: 'bn-ovl-mc__ctrls' },
          h('button', { type: 'button', class: 'bn-ovl-mc__del', 'aria-label': 'حذف', onclick: function () {
            if (busy) return; busy = true; row.classList.add('is-busy');
            U.deleteItem(it.id).then(refresh, function () { busy = false; row.classList.remove('is-busy'); });
          } }, U.img('ovl-trash.svg', 20, 20)),
          qtyCtrl(it.qty, function (n) {
            row.classList.add('is-busy');
            U.updateQty(it.id, n).then(refresh, refresh);
          }))),
      h('a', { class: 'bn-ovl-mc__media', href: it.url }, it.img ? h('img', { src: it.img, alt: it.name, loading: 'lazy' }) : null));
    return row;
  }

  function miniCart(added) {
    var body = h('div', { class: 'bn-ovl-mc__body' }, h('div', { class: 'bn-ovl-mc__loading' }));
    var foot = h('div', { class: 'bn-ovl-mc__foot' });
    var panel = h('aside', { class: 'bn-ovl__panel bn-ovl-mc', 'aria-label': 'سلة التسوق' },
      h('div', { class: 'bn-ovl-mc__top' },
        h('div', { class: 'bn-ovl-mc__head' },
          closeBtn('ovl-close.svg', 'bn-ovl-mc__x'),
          h('div', { class: 'bn-ovl-mc__title' },
            added ? U.img('ovl-check.svg', 24, 24) : null,
            h('p', null, added ? 'تمت الاضافه الي السلة' : 'سلة التسوق'))),
        body),
      foot);
    open('minicart', panel);

    function render(cart) {
      body.innerHTML = ''; foot.innerHTML = '';
      if (!cart.items.length) {
        body.appendChild(h('p', { class: 'bn-ovl-mc__empty' }, 'سلتك فارغة'));
        return;
      }
      body.appendChild(U.shipBar(cart, 'mc'));
      body.appendChild(h('div', { class: 'bn-ovl-mc__list' }, cart.items.map(function (it) { return mcItem(it, refresh); })));
      foot.appendChild(h('div', { class: 'bn-ovl-mc__sum' },
        h('div', { class: 'bn-ovl-mc__lbl' },
          h('span', { class: 'bn-ovl-mc__lbl-t' }, 'المجموع'),
          h('span', { class: 'bn-ovl-mc__lbl-c' }, '( ' + cart.count + ' من العناصر في السله)')),
        h('div', { class: 'bn-ovl-mc__total' }, h('span', null, U.fmt2(cart.total)), U.sar())));
      foot.appendChild(h('div', { class: 'bn-ovl-mc__btns' },
        h('button', { type: 'button', class: 'bn-ovl-mc__cta', onclick: function () { U.checkout(); } },
          h('span', { class: 'bn-ovl-mc__cta-d' }, 'صفحه الدفع'), h('span', { class: 'bn-ovl-mc__cta-m' }, 'ادفع الان')),
        h('a', { class: 'bn-ovl-mc__go', href: U.cartUrl() }, 'الذهاب الي السلة')));
    }
    function refresh() {
      return U.details().then(render, function (e) { console.warn('[BN] cart details', e); body.innerHTML = ''; });
    }
    refresh();
  }

  /* ======================= quick view ======================= */
  function stars(r) {
    var out = [];
    for (var i = 1; i <= 5; i++) {
      var full = r >= i - 0.25, half = !full && r >= i - 0.75;
      out.push(h('img', { class: 'bn-ovl-qv__star' + (full || half ? '' : ' is-empty'), src: BN.asset(half ? 'ovl-star-a.svg' : 'ovl-star-b.svg'), alt: '', width: 24, height: 24 }));
    }
    return out;
  }
  var FLAVOR_ICONS = ['ovl-flavor-fruit.png', 'ovl-flavor-floral.png', 'ovl-flavor-citrus.png'];
  function flavorChip(text, i) {
    return h('span', { class: 'bn-ovl-qv__chip' }, h('span', null, text),
      h('span', { class: 'bn-ovl-qv__chip-ic bn-ovl-qv__chip-ic--' + (i % 3) }, h('img', { src: BN.asset(FLAVOR_ICONS[i % 3]), alt: '' })));
  }
  function stripHtml(s) { var d = document.createElement('div'); d.innerHTML = s || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }

  BN.quickView = function (p) {
    if (!p) return;
    var st = { p: p, qty: 1 };
    var panel = h('div', { class: 'bn-ovl__panel bn-ovl-qv' });
    open('quickview', panel);
    render(p);
    if (!p.__dev) try {
      salla.product.api.getDetails(p.id).then(function (r) {
        var d = (r && r.data) || r;
        if (d && d.id && current && current.name === 'quickview') render(Object.assign({}, p, d));
      }).catch(function () {});
    } catch (e) { /* SDK missing */ }

    function add(btn) {
      btn.classList.add('is-loading');
      var api = salla.cart && salla.cart.api;
      var pr = api && api.addItem ? api.addItem({ id: st.p.id, quantity: st.qty }) : BN.addToCart(st.p.id);
      return Promise.resolve(pr).finally(function () { btn.classList.remove('is-loading'); });
    }

    function render(p) {
      st.p = p;
      var imgs = (p.images && p.images.length ? p.images.map(function (im) { return im.url || im.image || im; }) : [BN.productImage(p)]).filter(Boolean);
      var idx = 0;
      var rating = U.num(p.rating && (p.rating.stars || p.rating.rate || p.rating));
      var count = p.rating && (p.rating.count || p.rating.total);
      var onSale = p.is_on_sale && p.sale_price && U.num(p.regular_price) > U.num(p.sale_price);
      var desc = p.subtitle || p.short_description || stripHtml(p.description).split(/[.،\n]/)[0] || '';
      var tags = (p.tags || []).map(function (t) { return t.name || t; }).filter(Boolean).slice(0, 3);
      var stock = p.quantity != null && p.quantity > 0 && p.quantity <= 10 ? p.quantity : null;

      var main = h('img', { class: 'bn-ovl-qv__main-img', src: imgs[0] || '', alt: p.name || '' });
      var thumbs = h('div', { class: 'bn-ovl-qv__thumbs' }, imgs.slice(0, 4).map(function (src, i) {
        return h('button', { type: 'button', class: 'bn-ovl-qv__thumb' + (i === 0 ? ' is-on' : ''), onclick: function () { go(i); } }, h('img', { src: src, alt: '' }));
      }));
      function go(i) {
        idx = (i + imgs.length) % imgs.length; main.src = imgs[idx];
        Array.prototype.forEach.call(thumbs.children, function (t, j) { t.classList.toggle('is-on', j === idx); });
      }
      var strip = h('div', { class: 'bn-ovl-qv__strip' }, imgs.concat(imgs.length < 3 ? imgs : []).slice(0, Math.max(3, imgs.length)).map(function (src) {
        return h('div', { class: 'bn-ovl-qv__strip-i' }, h('img', { src: src, alt: '' }));
      }));
      var thumbBar = h('span', { class: 'bn-ovl-qv__sb-thumb' });
      strip.addEventListener('scroll', function () {
        var max = strip.scrollWidth - strip.clientWidth; if (max <= 0) return;
        thumbBar.style.transform = 'translateX(' + (-(Math.abs(strip.scrollLeft) / max) * 130) + 'px)';
      });

      var qtyVal = h('span', { class: 'bn-ovl-qv__qv' }, String(st.qty));
      var setQty = function (d) { st.qty = Math.max(1, st.qty + d); qtyVal.textContent = st.qty; };
      var qty = h('div', { class: 'bn-ovl-qv__qty' },
        h('button', { type: 'button', class: 'bn-ovl-qv__qb', 'aria-label': 'إنقاص', onclick: function () { setQty(-1); } }, U.img('ovl-qv-minus.svg', 16, 16)),
        qtyVal,
        h('button', { type: 'button', class: 'bn-ovl-qv__qb', 'aria-label': 'زيادة', onclick: function () { setQty(1); } }, U.img('ovl-qv-plus.svg', 11.5, 11.5)));

      var addBtn = h('button', { type: 'button', class: 'bn-ovl-qv__cta', onclick: function () {
        add(addBtn).then(function () { if (!matchMedia('(max-width: 767px)').matches) U.checkout(); });
      } },
        h('span', { class: 'bn-ovl-qv__d' }, 'ادفع الان'),
        h('span', { class: 'bn-ovl-qv__m' }, 'اضف للسله'), U.img('ovl-bag.svg', 18, 18, 'bn-ovl-qv__m'));
      var buyBtn = h('button', { type: 'button', class: 'bn-ovl-qv__out', onclick: function () {
        add(buyBtn).then(function () { location.href = U.cartUrl(); });
      } },
        h('span', { class: 'bn-ovl-qv__d' }, 'الذهاب الي السلة'),
        h('span', { class: 'bn-ovl-qv__m' }, 'اشتري الان'), U.img('ovl-wallet.svg', 20, 20, 'bn-ovl-qv__m'));

      var info = h('div', { class: 'bn-ovl-qv__info' },
        h('div', { class: 'bn-ovl-qv__head' },
          h('a', { class: 'bn-ovl-qv__name', href: BN.productUrl(p) }, p.name),
          h('div', { class: 'bn-ovl-qv__rate' },
            h('span', { class: 'bn-ovl-qv__stars' }, stars(rating)),
            h('span', { class: 'bn-ovl-qv__rv' }, (rating ? rating.toFixed(1) : '0') + ' ( ' + (count || 0) + ' تقييم )')),
          h('div', { class: 'bn-ovl-qv__price' },
            onSale ? h('s', { class: 'bn-ovl-qv__was' }, U.fmt(p.regular_price)) : null,
            h('span', { class: 'bn-ovl-qv__now' }, U.fmt(onSale ? p.sale_price : p.price)), U.sar())),
        desc ? h('p', { class: 'bn-ovl-qv__desc' }, desc) : null,
        tags.length ? h('div', { class: 'bn-ovl-qv__chips' }, tags.map(flavorChip)) : null,
        stock ? h('p', { class: 'bn-ovl-qv__stock' }, h('span', null, 'متبقي ' + stock + ' عبوات فقط في المخزون!'), U.img('ovl-fire.svg', 20, 20)) : null,
        qty,
        h('div', { class: 'bn-ovl-qv__btns' }, addBtn, buyBtn),
        U.payStrip('bn-ovl-pay--qv'));

      var gallery = h('div', { class: 'bn-ovl-qv__gallery' },
        thumbs,
        h('div', { class: 'bn-ovl-qv__main' }, main,
          imgs.length > 1 ? h('div', { class: 'bn-ovl-qv__arrows' },
            h('button', { type: 'button', class: 'bn-ovl-qv__arrow', 'aria-label': 'السابق', onclick: function () { go(idx - 1); } }, U.img('ovl-chev-right.svg', 24, 24)),
            h('button', { type: 'button', class: 'bn-ovl-qv__arrow', 'aria-label': 'التالي', onclick: function () { go(idx + 1); } }, U.img('ovl-chev-left.svg', 24, 24))) : null));

      panel.innerHTML = '';
      panel.appendChild(closeBtn('ovl-xmark.svg', 'bn-ovl-qv__x'));
      panel.appendChild(gallery);
      panel.appendChild(h('div', { class: 'bn-ovl-qv__mstrip' }, strip, h('span', { class: 'bn-ovl-qv__sb' }, thumbBar)));
      panel.appendChild(info);
      panel.appendChild(h('span', { class: 'bn-ovl-qv__handle' }));
    }
  };

  /* ======================= search ======================= */
  var RECENT_KEY = 'bn-recent-searches';
  function recent() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch (e) { return []; }
  }
  function remember(q) {
    try {
      var list = recent().filter(function (x) { return x !== q; });
      list.unshift(q); localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 4)));
    } catch (e) { /* storage blocked */ }
  }
  function searchUrl(q) { return '/search?q=' + encodeURIComponent(q); }
  function termLink(q, iconFile, size) {
    var cat = (BN.MENU || []).filter(function (m) { return m.t === q; })[0];
    return h('a', { class: 'bn-ovl-srch__term', href: cat ? cat.u : searchUrl(q), onclick: function () { remember(q); } },
      h('span', null, q), U.img(iconFile, size, size));
  }

  function searchPanel() {
    var input = h('input', { class: 'bn-ovl-srch__input', type: 'search', name: 'q', placeholder: 'ابحث عن', autocomplete: 'off', 'aria-label': 'ابحث عن' });
    var form = h('form', { class: 'bn-ovl-srch__field', action: '/search', method: 'get', onsubmit: function (e) {
      var q = input.value.trim();
      e.preventDefault();
      if (!q) return input.focus();
      remember(q); location.href = searchUrl(q);
    } },
      h('button', { type: 'submit', class: 'bn-ovl-srch__go', 'aria-label': 'بحث' },
        U.img('ovl-search.svg', 18, 18, 'bn-ovl-srch__ic--d'), U.img('ovl-search-m.svg', 18, 18, 'bn-ovl-srch__ic--m')),
      input,
      h('a', { class: 'bn-ovl-srch__inspire', href: (BN.MENU && BN.MENU[0] && BN.MENU[0].u) || '/', onclick: function (e) {
        var m = (BN.MENU || []).filter(function (x) { return x.u; });
        if (m.length) { e.preventDefault(); location.href = m[Math.floor(Math.random() * m.length)].u; }
      } }, U.img('ovl-wand.svg', 24, 24), h('span', null, 'الهمني')));

    var rec = recent();
    var deskList = (rec.length ? rec : BN.SEARCH_POPULAR).slice(0, 4);
    var panel = h('div', { class: 'bn-ovl__panel bn-ovl-srch' },
      h('div', { class: 'bn-ovl-srch__bar' },
        form,
        h('span', { class: 'bn-ovl-srch__sep' }),
        closeBtn('ovl-xmark-search.svg', 'bn-ovl-srch__x')),
      h('div', { class: 'bn-ovl-srch__lists' },
        h('div', { class: 'bn-ovl-srch__col bn-ovl-srch__col--d' },
          h('p', { class: 'bn-ovl-srch__h' }, rec.length ? 'عمليات البحث السابقة' : 'عمليات البحث الشائعة'),
          h('div', { class: 'bn-ovl-srch__terms' }, deskList.map(function (q) { return termLink(q, 'ovl-history.svg', 20); }))),
        h('div', { class: 'bn-ovl-srch__col bn-ovl-srch__col--m' },
          h('p', { class: 'bn-ovl-srch__h' }, 'عمليات البحث الشائعة'),
          h('div', { class: 'bn-ovl-srch__grid' }, BN.SEARCH_POPULAR.slice(0, 4).map(function (q) { return termLink(q, 'ovl-history-m.svg', 16); })))));
    open('search', panel, { belowHeader: true });
    setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) { /* noop */ } }, 50);
  }

  /* ======================= mobile menu ======================= */
  function menuPanel() {
    var items = BN.MENU || [];
    var list = h('nav', { class: 'bn-ovl-menu__list', 'aria-label': 'القائمة' });
    items.forEach(function (it, i) {
      if (i) list.appendChild(h('span', { class: 'bn-ovl-menu__sep' }));
      if (!it.sub || !it.sub.length) {
        list.appendChild(h('a', { class: 'bn-ovl-menu__link', href: it.u }, it.t));
        return;
      }
      var grp = h('div', { class: 'bn-ovl-menu__grp' + (i === firstSub(items) ? ' is-open' : '') });
      grp.appendChild(h('button', { type: 'button', class: 'bn-ovl-menu__toggle', 'aria-expanded': String(i === firstSub(items)), onclick: function () {
        var on = grp.classList.toggle('is-open'); this.setAttribute('aria-expanded', String(on));
      } }, h('span', { class: 'bn-ovl-menu__link bn-ovl-menu__link--t' }, it.t), h('span', { class: 'bn-ovl-menu__pm' }, U.img('ovl-dash.svg', 24, 24))));
      grp.appendChild(h('div', { class: 'bn-ovl-menu__sub' }, it.sub.filter(function (s) { return !/عرض الكل/.test(s.t); }).map(function (s) {
        return h('a', { class: 'bn-ovl-menu__sublink', href: s.u }, s.t);
      })));
      list.appendChild(grp);
    });
    list.appendChild(h('span', { class: 'bn-ovl-menu__sep' }));
    var panel = h('aside', { class: 'bn-ovl__panel bn-ovl-menu', 'aria-label': 'القائمة' },
      h('div', { class: 'bn-ovl-menu__head' }, closeBtn('ovl-menu-close.svg', 'bn-ovl-menu__x', 32)),
      list);
    open('menu', panel);
  }
  function firstSub(items) { for (var i = 0; i < items.length; i++) if (items[i].sub && items[i].sub.length) return i; return -1; }

  /* ======================= wiring ======================= */
  BN.open = BN.open || {};
  BN.open.minicart = function (added) { miniCart(added === true); };
  BN.open.search = searchPanel;
  BN.open.menu = menuPanel;
  BN.open.quickview = BN.quickView;

  BN.global(function () {
    // Header buttons that are not wired through BN.open by chrome.js still work via delegation.
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-bn-open]');
      if (!t || e.defaultPrevented) return;
      var fn = BN.open[t.getAttribute('data-bn-open')];
      if (fn) { e.preventDefault(); fn(); }
    });
    // Open the mini cart after an item is added (not on the cart page itself).
    var onAdded = function () { if (!BN.isPage('cart')) BN.open.minicart(true); };
    try {
      if (window.salla && salla.cart && salla.cart.event && salla.cart.event.onItemAdded) salla.cart.event.onItemAdded(onAdded);
      else if (window.salla && salla.event && salla.event.on) salla.event.on('cart::item.added', onAdded);
    } catch (e) { console.warn('[BN] cart events', e); }
  });

  /* ======================= dev page (never matches on Salla) ======================= */
  BN.page('bn-dev-ovl', function () {
    BN.devMockCart && BN.devMockCart();
    var root = BN.takeOver('dev-ovl');
    var which = new URLSearchParams(location.search).get('open');
    root.appendChild(h('div', { class: 'bn-container', style: { padding: '24px', display: 'flex', gap: '8px', flexWrap: 'wrap' } },
      ['minicart', 'quickview', 'search', 'menu'].map(function (k) {
        return h('button', { type: 'button', class: 'bn-btn', onclick: function () { run(k); } }, k);
      })));
    function run(k) {
      if (k === 'quickview') BN.quickView(Object.assign({}, window.__MOCK_PRODUCTS[2], { __dev: true,
        name: 'توليما قهوة مختصة', price: 126.72, sale_price: 0, is_on_sale: false, rating: { stars: 4.6, count: 562 },
        subtitle: 'استمتع بتجربة قهوة توليما المختصة من كولومبيا،', quantity: 5,
        tags: ['حلاوة فاكهية مشرقة', 'لمسة زهرية عطرية', 'لمسة حمضية منعشة'],
        images: [1, 2, 3, 4].map(function () { return { url: BN.asset('sample-product.png') }; })
      }));
      else if (k === 'minicart') BN.open.minicart(true);
      else BN.open[k]();
    }
    if (which) setTimeout(function () { run(which); }, 50);
  });

  /* Dev-only cart mock (used by bn-dev-* pages; the preview SDK has no cart details). */
  BN.devMockCart = function () {
    var api = salla.cart.api;
    if (api.__bnMock) return;
    var img = BN.asset('sample-product.png');
    var items = [
      { id: 11, product_id: 1, product_name: 'بوكس مزاج', product_image: img, url: '#', quantity: 1, price: 120.2, special_price: 85.45, product: { category: { name: 'اظرف قهوة' } } },
      { id: 12, product_id: 2, product_name: 'بوكس مزاج', product_image: img, url: '#', quantity: 1, price: 120.2, special_price: 85.45, product: { category: { name: 'اظرف قهوة' } } },
      { id: 13, product_id: 3, product_name: 'بوكس مزاج', product_image: img, url: '#', quantity: 1, price: 120.2, special_price: 85.45, product: { category: { name: 'اظرف قهوة' } } }
    ];
    var q = new URLSearchParams(location.search);
    if (q.get('items')) items = items.slice(0, +q.get('items'));
    if (q.get('variant') === 'm') items.forEach(function (it) { it.product_name = 'توليما قهوة مختصة'; it.price = 75.25; it.special_price = 65; });
    var cart = function () {
      var sub = items.reduce(function (s, it) { return s + it.special_price * it.quantity; }, 0);
      return { data: { cart: { items: items, count: items.length, sub_total: 1288, total: 515.2, real_shipping_cost: 288,
        free_shipping_bar: { remaining: 57, percent: 68 }, _sub: sub } } };
    };
    api.__bnMock = true;
    api.details = function () { return Promise.resolve(cart()); };
    api.updateItem = function (d) { items.forEach(function (it) { if (it.id === d.id) it.quantity = d.quantity; }); return Promise.resolve(cart()); };
    api.deleteItem = function (id) { items = items.filter(function (it) { return it.id !== id; }); return Promise.resolve(cart()); };
    api.addItem = function () { return Promise.resolve(cart()); };
  };
})();
