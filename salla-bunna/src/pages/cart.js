/* Cart page — Figma 375:17009 (desktop, content 375:17011) / 375:18243 (mobile).
 * Raed's live cart stays in charge: each item <form onchange="salla.form.onChange('cart.updateItem')">,
 * its <salla-quantity-input>, the delete <salla-button> and the checkout button (#cart-submit) are MOVED
 * into our layout, never re-implemented. salla.cart.api.details() only feeds display-only bits
 * (category, prices, discount, totals, free-shipping progress).
 */
(function () {
  var BN = window.BN, h = BN.h;

  function U() { return BN.ui; }

  function text(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }

  function findCheckout(main) {
    return main.querySelector('#cart-submit, #s-cart-summary-card-submit') ||
      main.querySelector('salla-button[onclick*="submit"], button[onclick*="submit"]') ||
      main.querySelector('.cart-summary salla-button:not(.btn--delete), .cart-summary button[type="submit"]');
  }

  function itemForms(main) {
    var forms = Array.prototype.slice.call(main.querySelectorAll('form[id^="item-"]'));
    if (!forms.length) {
      Array.prototype.forEach.call(main.querySelectorAll('section.cart-item'), function (sec) {
        var f = sec.closest('form'); if (f && forms.indexOf(f) < 0) forms.push(f);
      });
    }
    return forms;
  }

  function itemIdOf(form) {
    var inp = form.querySelector('input[name="id"]');
    if (inp && inp.value) return String(inp.value);
    var m = /item-(\d+)/.exec(form.id || ''); return m ? m[1] : '';
  }

  /* Price block: current (red on desktop / black on mobile) → was → discount badge, right to left. */
  function priceBlock(d) {
    var ui = U();
    var off = d && d.off ? d.off : 0;
    return h('div', { class: 'bn-cart-prices' },
      h('span', { class: 'bn-cart-cur' }, h('span', { class: 'bn-cart-cur__n' }, d ? ui.fmt(d.cur) : ''),
        ui.sar('cart-sar-red.svg', 14, 16, 'bn-cart-sar--d'), ui.sar('ic-sar.svg', 14, 16, 'bn-cart-sar--m')),
      d && d.was ? h('span', { class: 'bn-cart-was' }, h('s', null, ui.fmt(d.was)), ui.sar('cart-sar-was.svg', 11, 12, 'bn-cart-sar--d'), ui.sar('cart-sar-grey.svg', 14, 16, 'bn-cart-sar--m')) : null,
      off ? h('span', { class: 'bn-cart-off' }, h('span', { class: 'bn-cart-off--d' }, off + '% خصم'), h('span', { class: 'bn-cart-off--m' }, '( ' + off + '%خصم)')) : null);
  }

  function buildRow(form, data) {
    var id = itemIdOf(form);
    var sec = form.querySelector('section.cart-item') || form.firstElementChild;
    var img = form.querySelector('img');
    var link = form.querySelector('h1 a, h2 a, h3 a, a.text-base') ||
      Array.prototype.filter.call(form.querySelectorAll('.cart-item a[href], a[href]'), function (a) { return !a.querySelector('img') && text(a); })[0];
    var qty = form.querySelector('salla-quantity-input');
    var del = form.querySelector('.btn--delete, salla-button[onclick*="delete"], [onclick*="deleteItem"]');
    var d = data || null;

    var name = d && d.name ? d.name : text(link);
    var href = (link && link.getAttribute('href')) || (d && d.url) || '#';
    var src = (img && (img.currentSrc || img.getAttribute('src') || img.getAttribute('data-src'))) || (d && d.img) || '';

    var trash = h('button', { type: 'button', class: 'bn-cart-del', 'aria-label': 'حذف المنتج', onclick: function (e) {
      e.preventDefault();
      row.classList.add('is-busy');
      if (del && del.click) { del.click(); return; }
      U().deleteItem(id).then(function () { form.remove(); BN.cartRefresh && BN.cartRefresh(); }, function () { row.classList.remove('is-busy'); });
    } }, BN.ui.img('cart-trash.svg', 20, 20, 'bn-cart-del--d'), BN.ui.img('cart-m-trash.svg', 20, 20, 'bn-cart-del--m'));

    var qtyBox = h('div', { class: 'bn-cart-qty' });
    if (qty) qtyBox.appendChild(qty);

    var row = h('div', { class: 'bn-cart-row', 'data-item': id },
      h('a', { class: 'bn-cart-media', href: href }, src ? h('img', { src: src, alt: name, loading: 'lazy' }) : null),
      h('div', { class: 'bn-cart-info' },
        h('div', { class: 'bn-cart-txt' },
          h('div', { class: 'bn-cart-names' },
            h('p', { class: 'bn-cart-cat' }, d && d.cat ? d.cat : ''),
            h('a', { class: 'bn-cart-name', href: href }, name)),
          priceBlock(d)),
        h('div', { class: 'bn-cart-ctrls' }, trash, qtyBox)));

    if (sec && sec !== row) sec.classList.add('bn-cart-raed');
    if (del) del.classList.add('bn-cart-raed-del');
    form.classList.add('bn-cart-form');
    form.appendChild(row);
    return row;
  }

  function updateRow(row, d) {
    if (!row || !d) return;
    var cat = row.querySelector('.bn-cart-cat'); if (cat) cat.textContent = d.cat || '';
    var pr = row.querySelector('.bn-cart-prices'); if (pr) pr.replaceWith(priceBlock(d));
    row.classList.remove('is-busy');
  }

  function installments(total) {
    var q = BN.ui.arDigits((total / 4).toFixed(2)).replace('.', '.');
    var msg = '٤ أقساط بدون فوائد تبدأ من ' + q + ' ريال سعودي شهرياً. متوافق مع الشريعة الإسلامية.';
    return h('div', { class: 'bn-cart-inst' },
      h('div', { class: 'bn-cart-inst__box' }, h('span', { class: 'bn-cart-inst__logo bn-cart-inst__logo--tamara' }, BN.ui.tamara(75, 26)), h('p', null, msg)),
      h('div', { class: 'bn-cart-inst__box' }, h('span', { class: 'bn-cart-inst__logo' }, BN.ui.img('cart-tabby.svg', 61, 26)), h('p', null, msg)));
  }

  function qualityIcon() {
    function piece(file, w, hh, x, y, inset) {
      return h('span', { class: 'bn-cart-q__p', style: { left: (x + 4) + 'px', top: (y + 3) + 'px', width: w + 'px', height: hh + 'px' } },
        h('img', { src: BN.asset(file), alt: '', style: { position: 'absolute', inset: inset, width: 'auto', height: 'auto' } }));
    }
    return h('span', { class: 'bn-cart-trust__ic bn-cart-q' },
      piece('cart-x-e4d10.svg', 10.155, 11.342, 16.14, 0, '-4.41% -4.92%'),
      piece('cart-x-24e6d.svg', 22.684, 22.684, 1.81, 7.32, '-2.2%'),
      piece('cart-x-1ea0c.svg', 8.718, 6.486, 8.79, 15, '-7.71% -5.74%'),
      piece('cart-x-a9c69.svg', 15.247, 15.247, 5.52, 11.03, '-3.28%'),
      piece('cart-x-c6fad.svg', 10.155, 11.342, 0, 0, '-4.41% -4.92%'));
  }

  function trust() {
    return h('div', { class: 'bn-cart-trust' },
      h('div', { class: 'bn-cart-trust__c' },
        h('span', { class: 'bn-cart-trust__ic bn-cart-call' }, h('img', { src: BN.asset('cart-call.svg'), alt: '' })),
        h('p', null, 'خدمة عملاء سريعة وموثوقة')),
      h('div', { class: 'bn-cart-trust__c' }, qualityIcon(), h('p', { style: { maxWidth: '108px' } }, 'جودة منتجات مضمونة')),
      h('div', { class: 'bn-cart-trust__c' },
        h('span', { class: 'bn-cart-trust__ic bn-cart-secure' }, h('img', { src: BN.asset('cart-secure.svg'), alt: '' })),
        h('p', null, 'شحن مجاني وآمن 100%')));
  }

  BN.page('cart', function () {
    var main = BN.mainEl();
    var forms = itemForms(main);
    if (!forms.length || main.querySelector(':scope > .bn-page-cart')) return; // empty cart → keep Raed's empty state
    var ui = BN.ui;
    document.documentElement.classList.add('bn-cart');

    var countEl = h('span', { class: 'bn-cart-count' }, '( ' + forms.length + ' منتجات )');
    var list = h('div', { class: 'bn-cart-items' });
    var shipD = h('div', { class: 'bn-cart-shipwrap bn-cart-shipwrap--d' });
    var shipM = h('div', { class: 'bn-cart-shipwrap bn-cart-shipwrap--m' });
    var subLbl = h('span', { class: 'bn-cart-sumrow__c' }, '');
    var subVal = h('span', { class: 'bn-cart-sumrow__n' }, '');
    var shipVal = h('span', { class: 'bn-cart-sumrow__n' }, '');
    var totVal = h('span', { class: 'bn-cart-total__n' }, '');
    var btnVal = h('span', { class: 'bn-cart-go__n' }, '');
    var instWrap = h('div', { class: 'bn-cart-instwrap' });

    var goBtn = h('div', { class: 'bn-cart-go', role: 'presentation' },
      h('span', { class: 'bn-cart-go__t' }, 'أكمل طلبك'), btnVal, ui.sar('ic-sar.svg', 14, 16));
    var raedBtn = findCheckout(main);
    if (raedBtn) { raedBtn.classList.add('bn-cart-go__raed'); goBtn.appendChild(raedBtn); }
    else {
      goBtn = h('button', { type: 'button', class: 'bn-cart-go', onclick: function () { ui.checkout(); } }, goBtn.childNodes[0], btnVal, ui.sar('ic-sar.svg', 14, 16));
    }

    var summary = h('aside', { class: 'bn-cart-summary' },
      shipD,
      h('div', { class: 'bn-cart-sum' },
        h('p', { class: 'bn-cart-sum__h' }, 'ملخص الطلب'),
        h('div', { class: 'bn-cart-sum__rows' },
          h('div', { class: 'bn-cart-sumrow' }, h('span', { class: 'bn-cart-sumrow__l' }, h('span', null, 'المجموع الفرعي'), subLbl), h('span', { class: 'bn-cart-sumrow__v' }, subVal, ui.sar('cart-sar-grey.svg', 14, 16))),
          h('div', { class: 'bn-cart-sumrow' }, h('span', { class: 'bn-cart-sumrow__l' }, 'رسوم الشحن'), h('span', { class: 'bn-cart-sumrow__v bn-cart-shipv' }, shipVal, ui.sar('cart-sar-grey.svg', 14, 16)))),
        h('div', { class: 'bn-cart-total' }, h('span', null, 'المجموع الاجمالي'), h('span', { class: 'bn-cart-total__v' }, totVal, ui.sar('ic-sar.svg', 14, 16)))),
      h('div', { class: 'bn-cart-pay' }, goBtn, ui.payStrip('bn-cart-paystrip')),
      instWrap,
      trust());

    var root = h('div', { class: 'bn-root bn-page-cart', dir: 'rtl' },
      h('div', { class: 'bn-cart-head' }, h('h1', { class: 'bn-cart-title' }, 'عربه التسوق'), countEl),
      h('div', { class: 'bn-cart-grid' },
        h('div', { class: 'bn-cart-main' }, shipM, list),
        summary));
    main.prepend(root);
    [['plus', 'cart-plus.svg'], ['minus', 'cart-minus.svg'], ['m-plus', 'cart-m-plus.svg'], ['m-minus', 'cart-m-minus.svg']].forEach(function (v) {
      root.style.setProperty('--bn-cart-' + v[0], 'url("' + BN.asset(v[1]) + '")');
    });

    var rows = {};
    forms.forEach(function (f) { var r = buildRow(f, null); rows[r.getAttribute('data-item')] = r; list.appendChild(f); });

    function render(cart) {
      var byId = {};
      cart.items.forEach(function (it) { byId[String(it.id)] = it; });
      Object.keys(rows).forEach(function (id) {
        if (!rows[id].isConnected) { delete rows[id]; return; }
        if (byId[id]) updateRow(rows[id], byId[id]);
      });
      if (!cart.items.length && !Object.keys(rows).length) { location.reload(); return; }
      var n = cart.count || cart.items.length;
      countEl.textContent = '( ' + n + ' منتجات )';
      subLbl.textContent = '(' + n + ' منتجات)';
      subVal.textContent = ui.fmt2(cart.sub_total);
      var shipRow = shipVal.parentNode;
      if (cart.shipping != null) { shipVal.textContent = ui.fmt2(cart.shipping); shipRow.classList.remove('is-text'); }
      else { shipVal.textContent = 'تحسب عند الدفع'; shipRow.classList.add('is-text'); }
      totVal.textContent = ui.fmt2(cart.total);
      btnVal.textContent = ui.fmt2(cart.total);
      shipD.innerHTML = ''; shipM.innerHTML = '';
      shipD.appendChild(ui.shipBar(cart, 'cart')); shipM.appendChild(ui.shipBar(cart, 'cart'));
      instWrap.innerHTML = ''; instWrap.appendChild(installments(cart.total));
    }
    var pending = 0;
    BN.cartRefresh = function () {
      var my = ++pending;
      return ui.details().then(function (c) { if (my === pending) render(c); }, function (e) { console.warn('[BN] cart details', e); });
    };
    BN.cartRefresh();

    try {
      var ev = salla.cart && salla.cart.event;
      if (ev && ev.onUpdated) ev.onUpdated(function () { BN.cartRefresh(); });
      if (ev && ev.onItemDeleted) ev.onItemDeleted(function () { setTimeout(BN.cartRefresh, 50); });
      if (!ev && salla.event && salla.event.on) {
        salla.event.on('cart::updated', BN.cartRefresh);
        salla.event.on('cart::item.deleted', BN.cartRefresh);
      }
    } catch (e) { /* events unavailable */ }
  });

  /* Dev page: a Raed-shaped filled cart (Raed's captured cart.html is empty) + mocked cart API. */
  BN.page('bn-dev-cart', function () {
    BN.devMockCart();
    document.body.classList.add('cart');
    var main = BN.mainEl();
    var q = new URLSearchParams(location.search);
    var mobile = q.get('variant') === 'm';
    salla.cart.api.details().then(function (r) {
      var items = r.data.cart.items;
      var wrap = h('div', { class: 'container' }, h('div', { class: 'main-content' }, items.map(function (it) {
        return h('form', { id: 'item-' + it.id, onchange: function () {} },
          h('input', { type: 'hidden', name: 'id', value: it.id }),
          h('section', { class: 'cart-item' },
            h('img', { src: it.product_image, alt: '' }),
            h('h1', null, h('a', { href: it.url }, it.product_name)),
            h('salla-quantity-input', { name: 'quantity', value: it.quantity },
              h('div', { class: 's-quantity-input' }, h('div', { class: 's-quantity-input-container' },
                h('button', { type: 'button', class: 's-quantity-input-increase-button s-quantity-input-button' }, h('i', { class: 'sicon-add' })),
                h('input', { class: 's-quantity-input-input', name: 'quantity', value: it.quantity }),
                h('button', { type: 'button', class: 's-quantity-input-decrease-button s-quantity-input-button' }, h('i', { class: 'sicon-minus' }))))),
            h('salla-button', { class: 'btn--delete' }, 'x')));
      })), h('div', { class: 'cart-summary' }, h('salla-button', { id: 'cart-submit' }, h('button', { type: 'button', onclick: function () { console.log('[mock] checkout'); } }, 'إتمام الطلب'))));
      if (mobile) wrap.querySelectorAll('h1 a').forEach(function (a) { a.textContent = 'توليما قهوة مختصة'; });
      main.appendChild(wrap);
      BN.pages.cart();
    });
  });
})();
