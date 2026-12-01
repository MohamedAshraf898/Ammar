/* Product detail page (Raed body class "product-single").
 * Figma: section "PDP" 375:16830 — desktop "Desktop - 5" 353:2416 (top 353:2502, tabs 615:5327 variants,
 * FAQ 372:2511, recommendations 373:1619), "Desktop - 12" 615:10246, "Desktop - 13" 615:10958;
 * mobile 374:7540 / 615:8266 / 615:9123 (accordion 615:7461 variants, reviews 374:16598, related 492:4646).
 *
 * Buying stays 100% Salla: the theme's <form class="product-form"> (hidden id, product options,
 * <salla-quantity-input>, <salla-add-product-button>) is MOVED into our layout and restyled; <salla-comments>
 * is moved into the reviews block. In the local preview (no theme markup) look-alike stubs are rendered.
 */
(function () {
  var BN = window.BN, h = BN.h;
  var A = function (n) { return BN.asset(n); };
  var PREVIEW = !!window.__MOCK_PRODUCTS;

  /* Figma copy. Used as defaults where the store has no equivalent data (see report). Editable. */
  var FIG = {
    name: 'توليما قهوة مختصة', price: 85.45, regular: 78.21, rating: 4.6, count: 562, stock: 5,
    tag: 'حلاوة طبيعية', viewers: 15, crumb: 'لمحاصيل',
    attrs: [{ label: 'درجة الحمضية :', value: 3 }, { label: 'درجة القوام :', value: 4 }],
    attrsMobile: [3, 3],
    flavors: [
      { text: 'لمسة حمضية منعشة', img: 'pdp-flavor-3.png', cls: 'c' },
      { text: 'لمسة زهرية عطرية', img: 'pdp-flavor-2.png', cls: 'b' },
      { text: 'حلاوة فاكهية مشرقة', img: 'pdp-flavor-1.png', cls: 'a' }
    ],
    details: {
      intro: ['استمتع بتجربة قهوة توليما المختصة من كولومبيا، بإيحاءات مميزة من الأناناس والكاكاو والفواكه الحمراء. تمنحك هذه التوليفة تجربة غنية بالنكهات، تجمع بين الحلاوة الفاكهية ولمسات الكاكاو الناعمة في كل كوب.',
        'تتميز قهوة توليما بمعالجتها الطبيعية التي تبرز إيحاءاتها الفاكهية وتمنحها طابعًا مميزًا. اختيار مثالي لعشاق القهوة المختصة الباحثين عن تجربة مختلفة تجمع بين النكهات الاستوائية وحلاوة الكاكاو.'],
      groups: [{ title: 'تفاصيل المنتج:', items: ['5 أظرف قهوة.', '18 جرام من القهوة في كل ظرف.', 'قهوة مطحونة وجاهزة للتحضير.', 'تحضير سهل وسريع في أي وقت.'] }]
    },
    story: {
      propsTitle: 'خصائص القهوة',
      props: [['المنشأ', 'كولومبيا 🇨🇴'], ['تصنيف القهوة', 'قهوة مختصة'], ['المعالجة', 'طبيعية (Natural)'], ['الإيحاءات', 'أناناس، كاكاو، فواكه '], ['الوزن', '250 جم'], ['حالة القهوة', 'مطحونة وجاهزة للتحضير']],
      lead: 'من كولومبيا إلى فنجانك',
      text: 'توليما محصول كولومبي بطابع فاكهي متوازن، يجمع بين إيحاءات الأناناس والكاكاو والفواكه الحمراء، ليقدم فنجانًا حيويًا بنكهة واضحة وحلاوة لطيفة. توليما محصول كولومبي بطابع فاكهي متوازن، يجمع بين إيحاءات الأناناس والكاكاو والفواكه الحمراء، ليقدم فنجانًا حيويًا بنكهة واضحة وحلاوة لطيفة.',
      textMobile: 'توليما محصول كولومبي بطابع فاكهي متوازن، يجمع بين إيحاءات الأناناس والكاكاو والفواكه الحمراء، ليقدم فنجانًا حيويًا بنكهة واضحة وحلاوة لطيفة.'
    },
    brew: [
      { t: 'جهّز الفلتر', d: 'ضع الفلتر الورقي في أداة V60 واشطفه بالماء الساخن.' },
      { t: 'أضف البن', d: 'ضع 15 جرام من بن توليما المطحون داخل الفلتر.' },
      { t: 'بلّل البن', d: 'أضف 30 مل من الماء الساخن واتركه 30–40 ثانية.' },
      { t: 'أكمل الصب', d: 'أضف باقي الماء تدريجيًا بحركة دائرية حتى تصل إلى 210 مل' },
      { t: 'استمتع بفنجانك', d: ' انتظر اكتمال التقطير خلال 2:30–3 دقائق.' }
    ],
    faq: [
      { q: 'ما هي درجة تحميص القهوة؟', a: 'نحمّص كل محصول بدرجة تبرز خصائصه ونكهاته الطبيعية، وتجد تفاصيل المحصول في تبويب «قصة المحصول».' },
      { q: 'ما هي نكهات وملاحظات القهوة؟', a: 'تجد النكهات البارزة والإيحاءات في أعلى الصفحة وفي تبويب «قصة المحصول».' },
      { q: 'ما أنسب طريقة لتحضير هذه القهوة؟', a: 'راجع تبويب «طريقة التحضير» لوصفة مقترحة خطوة بخطوة.' },
      { q: 'هل يتوفر ضمان على المنتجات؟', a: 'نعم، في حال وجود أي مشكلة في طلبك تواصل معنا وسنعمل على حلها بأسرع وقت.' }
    ],
    reviews: { avg: 4.9, count: 38, bars: [[88, 196], [10, 34], [5, 11], [0, 5], [0, 4]],
      item: { when: 'منذ يومين', name: 'Omar A.', title: 'قهوة مميزة للغاية', text: 'من أفضل الأنواع اللي جربتها، طعمها فعلاً مميز. جودة كويسة والتغليف شيك، التجربة عامة مرضية.' } }
  };
  BN.PDP = FIG;

  var DETAIL_ICONS = ['pdp-ic-sachet.svg', 'pdp-ic-scale.svg', 'pdp-ic-ground.svg', 'pdp-ic-cup.svg'];

  /* ---------- helpers ---------- */
  function num(s) {
    if (s == null) return NaN;
    s = String(s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[^\d.]/g, '');
    return parseFloat(s);
  }
  function fmt(n) { n = Number(n || 0); return n % 1 === 0 ? String(n) : n.toFixed(2); }
  function fmtR(n) { n = Number(n || 0); return n % 1 === 0 ? String(n) : n.toFixed(1); }
  function img(name, cls, w, hh) { return h('img', { src: A(name), alt: '', class: cls || '', width: w, height: hh, decoding: 'async' }); }
  /* Figma-cropped image: wrapper clips, inner <img> uses the exact crop percentages */
  function crop(name, cls, c) {
    return h('span', { class: 'bn-pdp-crop ' + (cls || '') },
      h('img', { src: A(name), alt: '', loading: 'lazy', style: { width: c[0] + '%', height: c[1] + '%', left: c[2] + '%', top: c[3] + '%' } }));
  }
  function stars(r, size) {
    var wrap = h('span', { class: 'bn-pdp-stars' });
    r = Number(r) || 0;
    for (var i = 1; i <= 5; i++) {
      var full = r >= i - 0.25;
      wrap.appendChild(img(full ? 'pdp-star-b.svg' : 'pdp-star.svg', '', size, size));
    }
    return wrap;
  }

  /* ---------- data ---------- */
  function readDom() {
    var d = {};
    var t = document.querySelector('[data-testid="store-product-title"], .main-content h1');
    d.name = t && t.textContent.trim();
    d.form = document.querySelector('form.product-form');
    var idIn = d.form && d.form.querySelector('input[name="id"]');
    d.id = (idIn && idIn.value) || (location.pathname.match(/\/p(\d+)/) || [])[1];
    var sl = document.querySelector('salla-slider.details-slider, salla-slider[data-images]');
    try { d.images = JSON.parse(sl.getAttribute('data-images')).map(function (i) { return i.url; }).filter(Boolean); } catch (e) { d.images = []; }
    if (!d.images.length) d.images = Array.prototype.map.call(document.querySelectorAll('.details-slider img, .image-slider img'), function (i) { return i.src; });
    var art = document.querySelector('.product__description article') || document.querySelector('[data-testid="store-product-description"]');
    d.descHtml = art ? art.innerHTML : '';
    d.comments = document.querySelector('salla-comments');
    d.tags = Array.prototype.map.call(document.querySelectorAll('.main-content a[href*="/tag-"]'), function (a) { return a.textContent.replace(/[,،]/g, '').trim(); });
    var pr = document.querySelector('[data-testid="store-product-price"]');
    if (pr) {
      var ps = pr.querySelectorAll('p, span');
      d.domPrice = num((pr.querySelector('.gap-4 p') || ps[0] || pr).textContent);
    }
    return d;
  }

  function getDetails(id) {
    if (!id || !(window.salla && salla.product && salla.product.api && salla.product.api.getDetails)) return Promise.resolve(null);
    var t = new Promise(function (r) { setTimeout(function () { r(null); }, 2500); });
    return Promise.race([salla.product.api.getDetails(id).then(function (r) { return (r && r.data) || r; }).catch(function () { return null; }), t]);
  }

  /* ---------- description → tab sections ---------- */
  function keyFor(txt) {
    if (/قصة|المحصول/.test(txt)) return 'story';
    if (/تحضير/.test(txt)) return 'brew';
    if (/شحن|توصيل/.test(txt)) return 'ship';
    if (/تفاصيل|وصف/.test(txt)) return 'details';
    return null;
  }
  function parseDesc(html) {
    var secs = {};
    if (!html) return secs;
    var div = document.createElement('div');
    div.innerHTML = html;
    var cur = 'details';
    Array.prototype.forEach.call(div.children, function (el) {
      var tag = el.tagName;
      if (/^H[1-4]$/.test(tag)) { cur = keyFor(el.textContent) || cur; return; }
      var list = secs[cur] = secs[cur] || [];
      if (tag === 'UL' || tag === 'OL') {
        list.push({ list: Array.prototype.map.call(el.querySelectorAll('li'), function (li) { return li.textContent.trim(); }).filter(Boolean), ordered: tag === 'OL' });
      } else {
        var txt = el.textContent.replace(/\s+/g, ' ').trim();
        if (!txt) return;
        var strong = el.querySelector('strong, b');
        if (strong && strong.textContent.trim() === txt) list.push({ h: txt });
        else list.push({ p: txt });
      }
    });
    return secs;
  }

  /* ---------- top: gallery ---------- */
  function gallery(st) {
    var main = h('img', { class: 'bn-pdp-gal__img', src: st.images[0], alt: st.name, decoding: 'async', fetchpriority: 'high' });
    var thumbs = h('div', { class: 'bn-pdp-gal__thumbs' });
    st.images.slice(0, 7).forEach(function (src, i) {
      var b = h('button', { type: 'button', class: 'bn-pdp-gal__thumb' + (i === 0 ? ' is-on' : ''), 'aria-label': 'صورة ' + (i + 1),
        onclick: function () { main.src = src; thumbs.querySelectorAll('.is-on').forEach(function (x) { x.classList.remove('is-on'); }); b.classList.add('is-on'); } },
      h('img', { src: src, alt: '', loading: 'lazy' }));
      thumbs.appendChild(b);
    });
    return h('div', { class: 'bn-pdp-gal' },
      thumbs,
      h('div', { class: 'bn-pdp-gal__main' }, main, st.tag ? h('span', { class: 'bn-pdp-gal__tag' }, st.tag) : null));
  }

  function breadcrumb(st) {
    var chev = function () { return h('span', { class: 'bn-pdp-bc__sep' }, img('pdp-chevron.svg', '', 14, 14)); };
    return h('nav', { class: 'bn-pdp-bc', 'aria-label': 'breadcrumb' },
      h('a', { href: '/', class: 'bn-pdp-bc__lnk' }, 'الرئيسيه'), chev(),
      h('a', { href: st.catUrl || '/', class: 'bn-pdp-bc__lnk' }, st.catName), chev(),
      h('span', { class: 'bn-pdp-bc__cur' }, st.name));
  }

  /* ---------- top: buy box ---------- */
  function attrRow(a, mob) {
    var bars = h('span', { class: 'bn-pdp-attr__bars' });
    for (var i = 1; i <= 5; i++) bars.appendChild(h('span', { class: 'bn-pdp-attr__bar' + (i <= a.value ? ' is-on' : '') }));
    return h('div', { class: 'bn-pdp-attr' }, h('span', { class: 'bn-pdp-attr__lbl' }, a.label + '  '), bars, h('span', { class: 'bn-pdp-attr__val' }, a.value + '/5'));
  }
  var FLAVOR_CROP = { a: [232.22, 188.57, -66.3, -46.62], b: [216.58, 207.62, -58.55, -54.97], c: [198.42, 193.82, -49.37, -48.84] };

  function taste(st) {
    return h('div', { class: 'bn-pdp-taste' },
      h('div', { class: 'bn-pdp-taste__attrs' }, st.attrs.map(function (a) { return attrRow(a); })),
      h('div', { class: 'bn-pdp-taste__fl' },
        h('p', { class: 'bn-pdp-taste__title' }, 'النكهات البارزة'),
        h('div', { class: 'bn-pdp-taste__row' }, FIG.flavors.map(function (f) {
          return h('div', { class: 'bn-pdp-flv bn-pdp-flv--' + f.cls }, crop(f.img, 'bn-pdp-flv__ic', FLAVOR_CROP[f.cls]), h('span', { class: 'bn-pdp-flv__txt' }, f.text));
        }))));
  }

  function priceRow(st) {
    var onSale = st.regular && st.regular !== st.price;
    return h('div', { class: 'bn-pdp-price' },
      h('span', { class: 'bn-pdp-price__now' }, h('span', { class: 'bn-pdp-price__num' }, fmt(st.price)), img('pdp-sar.svg', 'bn-pdp-price__sar', 17, 19)),
      onSale ? h('span', { class: 'bn-pdp-price__was' }, h('s', { class: 'bn-pdp-price__old' }, fmt(st.regular)), img('pdp-sar-grey.svg', 'bn-pdp-price__sar2', 14, 16)) : null);
  }

  /* Preview-only look-alikes of the Salla components (same markup/classes so the CSS is shared). */
  function stubForm() {
    var input = h('input', { class: 's-quantity-input-input', name: 'quantity', value: '1', type: 'number', min: '1', 'aria-label': 'الكمية' });
    var step = function (d) { return function () { input.value = Math.max(1, (parseInt(input.value, 10) || 1) + d); }; };
    return h('form', { class: 'form product-form', onsubmit: function (e) { e.preventDefault(); BN.addToCart(FIG.id || 1); } },
      h('salla-quantity-input', {},
        h('div', { class: 's-quantity-input-container' },
          h('button', { type: 'button', class: 's-quantity-input-increase-button s-quantity-input-button', onclick: step(1), 'aria-label': '+' }),
          input,
          h('button', { type: 'button', class: 's-quantity-input-decrease-button s-quantity-input-button', onclick: step(-1), 'aria-label': '-' }))),
      h('salla-add-product-button', {}, h('salla-button', {}, h('button', { type: 'submit', class: 's-button-element s-button-btn' }, 'اضف للسله'))));
  }

  /* Re-home the theme's product form: keep it a <form> (so FormData/options/quantity keep working),
   * hide its theme sections and move quantity + add-to-cart into our action layout inside the form. */
  function adoptForm(st) {
    var form = st.form || stubForm();
    form.classList.add('bn-pdp-form');
    var qty = form.querySelector('salla-quantity-input');
    var add = form.querySelector('salla-add-product-button');
    var opts = form.querySelector('salla-product-options');
    if (opts) { var sec = opts.closest('section') || opts; sec.classList.add('bn-pdp-form__opts'); }

    var buy = h('button', { type: 'button', class: 'bn-pdp-buy' }, img('pdp-wallet.svg', '', 20, 20), h('span', {}, 'اشتري الان'));
    buy.addEventListener('click', function () { buyNow(form, add, buy); });

    var actions = h('div', { class: 'bn-pdp-actions' },
      h('div', { class: 'bn-pdp-qty' }, qty),
      h('div', { class: 'bn-pdp-btns' }, h('div', { class: 'bn-pdp-add' }, add), buy));
    form.appendChild(actions);
    return form;
  }

  /* "اشتري الان": add through Salla's own add-to-cart (validates options), then go to the cart. */
  function buyNow(form, add, btn) {
    btn.classList.add('is-loading');
    var go = function () { location.href = (window.salla && salla.url && salla.url.get) ? salla.url.get('cart') : '/cart'; };
    var done = false;
    try {
      if (window.salla && salla.cart && salla.cart.event && salla.cart.event.onItemAdded) {
        salla.cart.event.onItemAdded(function () { if (!done) { done = true; go(); } });
      } else if (window.salla && salla.event && salla.event.on) {
        salla.event.on('cart::item.added', function () { if (!done) { done = true; go(); } });
      }
    } catch (e) { /* noop */ }
    var inner = add && add.querySelector('button');
    if (inner) inner.click();
    else if (form.requestSubmit) form.requestSubmit();
    setTimeout(function () { btn.classList.remove('is-loading'); }, 2500);
  }

  function buyBox(st) {
    var fav = h('button', { type: 'button', class: 'bn-pdp-ib', 'aria-label': 'أضف للمفضلة',
      onclick: function () { fav.classList.toggle('is-on'); BN.toggleWishlist(st.id, fav); } }, img('pdp-heart.svg', '', 20, 20));
    var share = h('button', { type: 'button', class: 'bn-pdp-ib bn-pdp-ib--share', 'aria-label': 'مشاركة',
      onclick: function () {
        if (navigator.share) navigator.share({ title: st.name, url: location.href }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(location.href);
      } }, img('pdp-share.svg', '', 24, 24));

    var payments = h('div', { class: 'bn-pdp-pay' }, img('pdp-payments.png', 'bn-pdp-pay__img', 695, 24));

    return h('div', { class: 'bn-pdp-info' },
      h('div', { class: 'bn-pdp-viewers' }, img('pdp-eye.svg', '', 20, 20), h('span', {}, 'يشاهد ' + st.viewers + ' شخصًا هذا المنتج الان')),
      h('div', { class: 'bn-pdp-head' },
        h('div', { class: 'bn-pdp-head__top' },
          h('div', { class: 'bn-pdp-head__row' },
            h('h1', { class: 'bn-pdp-title' }, st.name),
            h('div', { class: 'bn-pdp-head__ibs' }, fav, share)),
          st.rating ? h('a', { class: 'bn-pdp-rating', href: '#bn-pdp-reviews', onclick: function (e) { e.preventDefault(); st.showReviews(); } },
            stars(st.rating, 24),
            h('span', { class: 'bn-pdp-rating__txt' }, fmtR(st.rating) + (st.count ? ' ( ' + st.count + ' تقييم )' : ''))) : null,
          h('div', { class: 'bn-pdp-viewers bn-pdp-viewers--m' }, img('pdp-eye.svg', '', 18, 18), h('span', {}, 'يشاهد ' + st.viewers + ' شخصًا هذا المنتج الان'))),
        priceRow(st)),
      h('hr', { class: 'bn-pdp-rule' }),
      taste(st),
      h('div', { class: 'bn-pdp-buybox' },
        st.stock ? h('div', { class: 'bn-pdp-stock' }, img('pdp-fire.svg', '', 20, 20), h('span', {}, 'متبقي ' + st.stock + ' عبوات فقط في المخزون!')) : null,
        adoptForm(st),
        payments));
  }

  /* ---------- tabs / accordion panels ---------- */
  function rich(blocks, iconList) {
    var out = h('div', { class: 'bn-pdp-rich' }), n = 0;
    blocks.forEach(function (b) {
      if (b.h) out.appendChild(h('p', { class: 'bn-pdp-sub' }, b.h));
      else if (b.p) out.appendChild(h('p', { class: 'bn-pdp-para' }, b.p));
      else if (b.list) out.appendChild(h(b.ordered ? 'ol' : 'ul', { class: 'bn-pdp-list' + (iconList ? ' bn-pdp-list--ic' : '') }, b.list.map(function (t) {
        return h('li', {}, iconList ? img(DETAIL_ICONS[(n++) % DETAIL_ICONS.length], 'bn-pdp-list__ic') : null, h('span', {}, t));
      })));
    });
    return out;
  }

  function panelDetails(st, blocks) {
    var intro = [], groups = [];
    if (blocks && blocks.length) {
      var g = null;
      blocks.forEach(function (b) {
        if (b.h) { g = { title: b.h, items: [], paras: [] }; groups.push(g); }
        else if (b.list) { if (!g) { g = { title: '', items: [], paras: [] }; groups.push(g); } g.items = g.items.concat(b.list); }
        else if (b.p) { if (g) g.paras.push(b.p); else intro.push(b.p); }
      });
    } else { intro = FIG.details.intro; groups = FIG.details.groups; }
    var n = 0;
    return h('div', { class: 'bn-pdp-det' },
      h('div', { class: 'bn-pdp-det__intro' },
        h('p', { class: 'bn-pdp-det__name' }, st.name),
        h('div', { class: 'bn-pdp-det__txt' }, intro.map(function (p) { return h('p', {}, p); }))),
      groups.map(function (g) {
        return h('div', { class: 'bn-pdp-det__grp' },
          g.title ? h('p', { class: 'bn-pdp-sub' }, g.title) : null,
          (g.paras || []).map(function (p) { return h('p', { class: 'bn-pdp-para' }, p); }),
          g.items.length ? h('ul', { class: 'bn-pdp-det__list' }, g.items.map(function (t) {
            return h('li', {}, img(DETAIL_ICONS[(n++) % DETAIL_ICONS.length], 'bn-pdp-det__ic'), h('span', {}, t));
          })) : null);
      }));
  }

  function panelStory(st, blocks) {
    var props = [], propsTitle = FIG.story.propsTitle, lead = '', paras = [], rest = [];
    if (blocks && blocks.length) {
      var lastH = null;
      blocks.forEach(function (b) {
        if (b.h) { lastH = b.h; return; }
        if (b.list) {
          var kv = b.list.map(function (t) { var m = t.match(/^([^:：]+)[:：]\s*(.+?)\.?$/); return m ? [m[1].trim(), m[2].trim()] : null; });
          if (kv.every(Boolean)) { props = props.concat(kv); if (lastH) propsTitle = lastH; }
          else rest.push(lastH ? { h: lastH } : null, b);
          lastH = null; return;
        }
        if (b.p) { if (lastH && !lead) { lead = lastH; lastH = null; } paras.push(b.p); }
      });
    } else { props = FIG.story.props; lead = FIG.story.lead; paras = [FIG.story.text]; }
    var tbl = props.length ? h('div', { class: 'bn-pdp-props' },
      h('p', { class: 'bn-pdp-props__title' }, propsTitle),
      h('div', { class: 'bn-pdp-props__rows' }, props.map(function (r) {
        return h('div', { class: 'bn-pdp-props__row' }, h('span', { class: 'bn-pdp-props__k' }, r[0]), h('span', { class: 'bn-pdp-props__v' }, r[1]));
      }))) : null;
    var box = (lead || paras.length) ? h('div', { class: 'bn-pdp-storybox' },
      h('p', { class: 'bn-pdp-storybox__title' }, 'قصة المحصول'),
      h('div', { class: 'bn-pdp-storybox__txt' }, lead ? h('p', { class: 'bn-pdp-storybox__lead' }, lead) : null,
        paras.map(function (p, i) { return h('p', { 'data-m': (!blocks || !blocks.length) && i === 0 ? FIG.story.textMobile : null }, p); }))) : null;
    rest = rest.filter(Boolean);
    return h('div', { class: 'bn-pdp-story' },
      h('div', { class: 'bn-pdp-story__info' }, tbl, box, rest.length ? rich(rest) : null),
      h('div', { class: 'bn-pdp-story__pics' },
        h('img', { class: 'bn-pdp-story__big', src: A('pdp-story-1.jpg'), alt: '', loading: 'lazy' }),
        h('div', { class: 'bn-pdp-story__pair' },
          h('img', { class: 'bn-pdp-story__s3', src: A('pdp-story-3.jpg'), alt: '', loading: 'lazy' }),
          h('img', { class: 'bn-pdp-story__s2', src: A('pdp-story-2.jpg'), alt: '', loading: 'lazy' }),
          h('img', { class: 'bn-pdp-story__s4', src: A('pdp-story-4.jpg'), alt: '', loading: 'lazy' }))));
  }

  var BREW_CROP = [[223.21, 124.07, -67.41, -12.16], [202.43, 117.37, -57.89, -8.92], [233.64, 143.27, -71.72, -21.98], [157.73, 133.69, -41.01, -17.65], [181.16, 147.93, -40.94, -23.96]];
  function panelBrew(st, blocks) {
    if (blocks && blocks.length) return h('div', { class: 'bn-pdp-brew bn-pdp-brew--rich' }, rich(blocks));
    return h('div', { class: 'bn-pdp-brew' }, FIG.brew.map(function (s, i) {
      return h('div', { class: 'bn-pdp-step bn-pdp-step--' + (i + 1) },
        crop('pdp-brew-' + (i + 1) + '.png', 'bn-pdp-step__ic', BREW_CROP[i]),
        h('div', { class: 'bn-pdp-step__txt' }, h('p', { class: 'bn-pdp-step__t' }, s.t), h('p', { class: 'bn-pdp-step__d' }, s.d)));
    }));
  }

  function panelShip(st, blocks) {
    if (blocks && blocks.length) return h('div', { class: 'bn-pdp-ship' }, rich(blocks));
    return h('div', { class: 'bn-pdp-ship' },
      h('div', { class: 'bn-pdp-ship__blk' }, h('p', { class: 'bn-pdp-ship__t bn-pdp-ship__t--din' }, 'الشحن'),
        h('p', { class: 'bn-pdp-ship__d' }, 'تجهيز طلبك بعناية خلال ', h('b', {}, '1–2 يوم عمل'), ' قبل تسليمه لشركة الشحن.')),
      h('div', { class: 'bn-pdp-ship__blk' }, h('p', { class: 'bn-pdp-ship__t' }, 'التوصيل'),
        h('p', { class: 'bn-pdp-ship__d' }, 'يصلك طلبك خلال ', h('b', {}, '2–5 أيام عمل'), ' حسب مدينتك وموقعك.')));
  }

  /* ---------- reviews (Figma 374:16598). Live: rating summary + Salla's <salla-comments>. ---------- */
  function reviews(st) {
    var avg = st.rating || (PREVIEW ? FIG.reviews.avg : 0);
    var cnt = st.count || (PREVIEW ? FIG.reviews.count : 0);
    var bars = PREVIEW ? FIG.reviews.bars : null;
    var wrap = h('section', { class: 'bn-pdp-rev', id: 'bn-pdp-reviews' },
      h('h2', { class: 'bn-pdp-rev__title' }, 'أراء العملاء'),
      avg ? h('div', { class: 'bn-pdp-rev__sum' + (bars ? '' : ' is-compact') },
        h('div', { class: 'bn-pdp-rev__avg' },
          h('span', { class: 'bn-pdp-rev__num' }, fmtR(avg)),
          h('span', { class: 'bn-pdp-rev__st' }, '★★★★★'),
          cnt ? h('span', { class: 'bn-pdp-rev__cnt' }, cnt + ' تقييم') : null),
        bars ? h('div', { class: 'bn-pdp-rev__bars' }, bars.map(function (b) {
          return h('div', { class: 'bn-pdp-rev__bar' }, h('span', { class: 'bn-pdp-rev__n' }, '5'),
            h('span', { class: 'bn-pdp-rev__trk' }, h('span', { class: 'bn-pdp-rev__fill', style: { width: (b[1] / 2.2276) + '%' } })),
            h('span', { class: 'bn-pdp-rev__pct' }, b[0] + '%'));
        })) : null) : null);
    if (st.comments) {
      var box = h('div', { class: 'bn-pdp-rev__salla' }, st.comments);
      var empty = h('p', { class: 'bn-pdp-rev__empty' }, 'لا توجد تقييمات لهذا المنتج بعد.');
      wrap.appendChild(box);
      wrap.appendChild(empty);
      /* <salla-comments> loads its list late and renders an empty grey box when there are no reviews
         (guests don't get the form either) — show a short message instead of the blank box. */
      var sync = function () {
        var has = (st.comments.textContent || '').replace(/\s+/g, '').length > 0;
        box.classList.toggle('is-empty', !has);
        empty.style.display = has ? 'none' : '';
      };
      sync();
      try { new MutationObserver(sync).observe(st.comments, { childList: true, subtree: true, characterData: true }); } catch (e) {}
      setTimeout(sync, 1500); setTimeout(sync, 4000);
    } else if (PREVIEW) {
      var it = FIG.reviews.item;
      wrap.appendChild(h('div', { class: 'bn-pdp-rev__chips' },
        ['كل التقييمات', 'مشتري موثق', 'مرفقة بصور', '5 نجوم'].map(function (t, i) { return h('button', { type: 'button', class: 'bn-pdp-rev__chip' + (i === 0 ? ' is-on' : '') }, t); })));
      var list = h('div', { class: 'bn-pdp-rev__list' });
      for (var i = 0; i < 3; i++) {
        list.appendChild(h('article', { class: 'bn-pdp-rcard' },
          h('div', { class: 'bn-pdp-rcard__top' },
            h('span', { class: 'bn-pdp-rcard__av' }, it.name.charAt(0)),
            h('div', { class: 'bn-pdp-rcard__who' }, h('span', { class: 'bn-pdp-rcard__name' }, it.name), h('span', { class: 'bn-pdp-rcard__ok' }, '✓ مشتري موثق')),
            h('span', { class: 'bn-pdp-rcard__when' }, it.when)),
          stars(4.6, 20),
          h('p', { class: 'bn-pdp-rcard__t' }, it.title),
          h('p', { class: 'bn-pdp-rcard__d' }, it.text)));
      }
      wrap.appendChild(list);
      wrap.appendChild(h('button', { type: 'button', class: 'bn-pdp-rev__add' }, 'أضف تقييمك'));
    }
    return wrap;
  }

  function faq() {
    return h('section', { class: 'bn-pdp-faq bn-container' },
      h('div', { class: 'bn-pdp-faq__intro' },
        h('h2', { class: 'bn-pdp-faq__title' }, 'الأسئلة الشائعة'),
        h('p', { class: 'bn-pdp-faq__desc' }, 'هنا تجد إجابات على أكثر الاستفسارات شيوعًا لمساعدتك على اختيار المنتج الأنسب وتجربة استخدام سلسة.')),
      h('div', { class: 'bn-pdp-faq__list' }, FIG.faq.map(function (f) {
        var item = h('div', { class: 'bn-pdp-faq__item' });
        var q = h('button', { type: 'button', class: 'bn-pdp-faq__q', 'aria-expanded': 'false',
          onclick: function () { var on = item.classList.toggle('is-open'); q.setAttribute('aria-expanded', on ? 'true' : 'false'); } },
        h('span', {}, f.q), img('pdp-chev-down.svg', 'bn-pdp-faq__chev', 24, 24));
        item.appendChild(q);
        item.appendChild(h('div', { class: 'bn-pdp-faq__a' }, h('p', {}, f.a)));
        return item;
      })));
  }

  function related(st) {
    var grid = h('div', { class: 'bn-grid bn-pdp-rel__grid' });
    var sec = h('section', { class: 'bn-pdp-rel' },
      h('h2', { class: 'bn-sec-title bn-pdp-rel__title' }, 'توصيات من اجلك'),
      h('div', { class: 'bn-container bn-pdp-rel__wrap' }, grid));
    var fill = function (ps) {
      ps = (ps || []).filter(function (p) { return String(p.id) !== String(st.id); }).slice(0, 4);
      ps.forEach(function (p) { grid.appendChild(BN.productCard(p)); });
      return ps.length;
    };
    BN.products({ source: 'related', source_value: st.id, limit: 5 }).then(function (ps) {
      if (!fill(ps)) BN.products({ source: 'latest', limit: 5 }).then(function (ps2) { if (!fill(ps2)) sec.remove(); });
    });
    return sec;
  }

  /* ---------- page ---------- */
  BN.page('product-single', function () {
    var dom = readDom();
    getDetails(dom.id).then(function (det) { render(dom, det || {}); });
  });

  function render(dom, det) {
    var usePreview = PREVIEW && !dom.name;
    var st = { id: dom.id || det.id, form: dom.form, comments: dom.comments };
    st.name = dom.name || det.name || (usePreview ? FIG.name : '');
    if (usePreview) {
      st.price = FIG.price; st.regular = FIG.regular; st.rating = FIG.rating; st.count = FIG.count; st.stock = FIG.stock; st.tag = FIG.tag;
      st.images = [1, 2, 3, 4, 5, 6, 7].map(function () { return A('sample-product.png'); });
    } else {
      var onSale = det.is_on_sale && det.sale_price && det.regular_price > det.sale_price;
      st.price = onSale ? det.sale_price : (det.price || dom.domPrice || 0);
      st.regular = onSale ? det.regular_price : null;
      var r = det.rating || {};
      st.rating = Number(r.stars || r.rate || (typeof r === 'number' ? r : 0)) || 0;
      st.count = Number(r.count || r.total || 0) || 0;
      var q = Number(det.quantity);
      st.stock = (det.quantity != null && !det.is_out_of_stock && q > 0 && q <= 10) ? q : 0;
      st.images = dom.images.length ? dom.images : ((det.images || []).map(function (i) { return i.url; }).filter(Boolean));
      if (!st.images.length && det.image) st.images = [det.image.url];
      st.tag = (dom.tags || []).filter(function (t) { return /مجفف|مغسول|عسل|طبيعي|حلاوة|لاهوائ/.test(t); })[0] || '';
    }
    var cat = det.category || (det.categories && det.categories[0]) || {};
    st.catName = cat.name || FIG.crumb; st.catUrl = cat.url;
    st.viewers = FIG.viewers;

    var secs = parseDesc(dom.descHtml || det.description || '');
    st.attrs = FIG.attrs.map(function (a, i) {
      var v = a.value;
      (secs.story || []).concat(secs.details || []).forEach(function (b) {
        (b.list || []).forEach(function (t) {
          var re = i === 0 ? /حموضة|حمضية/ : /قوام/;
          var m = re.test(t) && t.match(/(\d)\s*\/\s*5/);
          if (m) v = +m[1];
        });
      });
      return { label: a.label, value: v };
    });

    var root = BN.takeOver('pdp');
    root.style.setProperty('--bn-pdp-plus', 'url("' + A('pdp-plus.svg') + '")');
    root.style.setProperty('--bn-pdp-minus', 'url("' + A('pdp-minus.svg') + '")');
    root.style.setProperty('--bn-pdp-bag', 'url("' + A('pdp-bag.svg') + '")');

    /* tabs (desktop) + accordion (mobile) share the same panels */
    var TABS = [
      { key: 'details', label: 'وصف المنتج', m: 'تفاصيل المنتج', build: panelDetails },
      { key: 'story', label: 'قصة المحصول', m: 'قصة المحصول', build: panelStory },
      { key: 'brew', label: 'طريقة التحضير', m: 'طريقة التحضير', build: panelBrew },
      { key: 'ship', label: 'تفاصيل الشحن والتوصيل', m: 'تفاصيل الشحن والتوصيل', build: panelShip },
      { key: 'reviews', label: 'التقييمات' }
    ];
    var tabBar = h('div', { class: 'bn-pdp-tabs__bar', role: 'tablist' });
    var panels = h('div', { class: 'bn-pdp-tabs__panels' });
    var revBlock = reviews(st);
    var revPanel = h('div', { class: 'bn-pdp-panel bn-pdp-panel--reviews', 'data-key': 'reviews' });
    var revSlotM = h('div', { class: 'bn-pdp-revslot' });
    var current = 'details';
    function select(key, fromAcc) {
      if (fromAcc && current === key) key = null;
      current = key;
      tabBar.querySelectorAll('.bn-pdp-tab').forEach(function (t) { var on = t.getAttribute('data-key') === (key || 'details'); t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); });
      panels.querySelectorAll('.bn-pdp-panel').forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-key') === key); p.classList.toggle('is-def', !key && p.getAttribute('data-key') === 'details'); });
    }
    TABS.forEach(function (t) {
      tabBar.appendChild(h('button', { type: 'button', role: 'tab', class: 'bn-pdp-tab bn-pdp-tab--' + t.key, 'data-key': t.key, onclick: function () { select(t.key); } }, h('span', {}, t.label)));
      if (!t.build) { panels.appendChild(revPanel); return; }
      panels.appendChild(h('div', { class: 'bn-pdp-panel', 'data-key': t.key },
        h('button', { type: 'button', class: 'bn-pdp-acc', onclick: function () { select(t.key, true); } },
          h('span', { class: 'bn-pdp-acc__t' }, t.m),
          h('span', { class: 'bn-pdp-acc__chev' }, img('pdp-chev-down-grey.svg', 'bn-pdp-acc__dn', 24, 24), img('pdp-chev-up.svg', 'bn-pdp-acc__up', 24, 24))),
        h('div', { class: 'bn-pdp-panel__body' }, t.build(st, secs[t.key]))));
    });
    st.showReviews = function () {
      if (mq.matches) revSlotM.scrollIntoView({ behavior: 'smooth' });
      else { select('reviews'); tabBar.scrollIntoView({ behavior: 'smooth' }); }
    };

    root.appendChild(h('div', { class: 'bn-pdp-top' }, breadcrumb(st),
      h('div', { class: 'bn-pdp-top__row' }, gallery(st), buyBox(st))));
    root.appendChild(h('div', { class: 'bn-pdp-tabs bn-container' }, tabBar, panels));
    root.appendChild(faq());
    root.appendChild(related(st));
    root.appendChild(revSlotM);
    select('details');

    /* reviews live in the "التقييمات" tab on desktop and as their own section on mobile */
    var mq = window.matchMedia('(max-width: 767px)');
    var place = function () { (mq.matches ? revSlotM : revPanel).appendChild(revBlock); };
    place();
    if (mq.addEventListener) mq.addEventListener('change', place); else if (mq.addListener) mq.addListener(place);
  }
})();
