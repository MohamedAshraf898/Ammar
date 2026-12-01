/* Product card — Figma node 33:3706 (desktop 310×479). Used on home, listings, PDP "related", etc.
 * BN.productCard(product, {size: 'lg'|'md'|'sm'})
 */
(function () {
  var BN = window.BN, h = BN.h;

  /* Origin flags shown in the card's origin chip. Keys are matched against name + category. */
  BN.ORIGINS = [
    { key: ['كولومبي', 'كولومبيا'], label: 'قهوة كولومبيا', flag: 'flag-colombia-sm.svg' },
    { key: ['برازيل'], label: 'قهوة البرازيل', flag: 'flag-brazil-sm.svg' },
    { key: ['اثيوبي', 'إثيوبي', 'اثيوبيا', 'إثيوبيا'], label: 'قهوة إثيوبيا', flag: 'flag-ethiopia-sm.svg' },
    { key: ['اوغند', 'أوغند'], label: 'قهوة أوغندا', flag: 'flag-uganda-sm.svg' },
    { key: ['تركي', 'تركيا'], label: 'قهوة تركية', flag: 'flag-turkey-sm.svg' }
  ];

  function detectOrigin(p) {
    var hay = (p.name || '') + ' ' + ((p.category && p.category.name) || '');
    for (var i = 0; i < BN.ORIGINS.length; i++) {
      if (BN.ORIGINS[i].key.some(function (k) { return hay.indexOf(k) !== -1; })) return BN.ORIGINS[i];
    }
    return null;
  }
  function detectWeight(p) {
    var m = (p.name || '').match(/(\d+(?:[.,]\d+)?)\s*(جرام|غرام|جم|g|كيلو|كجم|kg)/i);
    if (!m) return null;
    var kg = /كيلو|كجم|kg/i.test(m[2]);
    return m[1] + (kg ? ' كيلو' : ' جرام');
  }
  function detectProcess(p) {
    var hay = (p.name || '') + ' ' + ((p.tags || []).map(function (t) { return t.name || t; }).join(' '));
    if (/مجفف|طبيعي|natural/i.test(hay)) return 'مجففة';
    if (/مغسول|washed/i.test(hay)) return 'مغسولة';
    if (/عسل|honey/i.test(hay)) return 'عسلية';
    return null;
  }
  BN.productMeta = { origin: detectOrigin, weight: detectWeight, process: detectProcess };

  function chip(text, iconName, iconW, iconH) {
    return h('span', { class: 'bn-chip' },
      h('span', { class: 'bn-chip__txt' }, text),
      iconName ? h('img', { class: 'bn-chip__ic', src: BN.asset(iconName), alt: '', width: iconW, height: iconH || iconW }) : null);
  }

  BN.stars = function (rating) {
    var r = Math.max(0, Math.min(5, Number(rating) || 0));
    var wrap = h('span', { class: 'bn-stars' },
      h('span', { class: 'bn-stars__val' }, '(' + (r ? r.toFixed(1) : '0') + ')'));
    for (var i = 1; i <= 5; i++) {
      var full = r >= i - 0.25;
      var half = !full && r >= i - 0.75;
      wrap.appendChild(h('img', { class: 'bn-stars__s' + (full || half ? '' : ' is-empty'), src: BN.asset(half ? 'ic-star-half.svg' : 'ic-star.svg'), alt: '', width: 16, height: 16 }));
    }
    return wrap;
  };

  BN.productCard = function (p, opts) {
    opts = opts || {};
    var url = BN.productUrl(p);
    var origin = detectOrigin(p), weight = detectWeight(p), process = detectProcess(p);
    var rating = p.rating && (p.rating.stars || p.rating.rate || p.rating);
    var onSale = p.is_on_sale && p.sale_price && p.regular_price > p.sale_price;

    var addBtn = h('button', {
      type: 'button', class: 'bn-btn bn-card__add',
      onclick: function (e) { e.preventDefault(); e.stopPropagation(); BN.addToCart(p.id, addBtn); }
    }, p.is_out_of_stock ? 'نفدت الكمية' : 'أضف للسلة');
    if (p.is_out_of_stock) addBtn.disabled = true;

    var favBtn = h('button', {
      type: 'button', class: 'bn-card__fab', 'aria-label': 'أضف للمفضلة',
      onclick: function (e) { e.preventDefault(); e.stopPropagation(); favBtn.classList.toggle('is-on'); BN.toggleWishlist(p.id, favBtn); }
    }, h('img', { src: BN.asset('ic-heart-sm.svg'), alt: '', width: 20, height: 20 }));

    var quickBtn = h('button', {
      type: 'button', class: 'bn-card__fab', 'aria-label': 'عرض سريع',
      onclick: function (e) { e.preventDefault(); e.stopPropagation(); if (BN.quickView) BN.quickView(p); else location.href = url; }
    }, h('img', { src: BN.asset('ic-eye.svg'), alt: '', width: 20, height: 20 }));

    return h('a', { class: 'bn-card bn-card--' + (opts.size || 'lg'), href: url, 'data-id': p.id },
      h('div', { class: 'bn-card__media' },
        h('img', { class: 'bn-card__img', src: BN.productImage(p), alt: p.name || '', loading: 'lazy', decoding: 'async' })),
      h('div', { class: 'bn-card__fabs' }, favBtn, quickBtn),
      h('div', { class: 'bn-card__body' },
        h('div', { class: 'bn-card__info' },
          h('p', { class: 'bn-card__name' }, p.name),
          (origin || weight || process) ? h('div', { class: 'bn-card__chips' },
            process ? chip(process, 'ic-sun.svg', 15) : null,
            weight ? chip(weight, 'ic-weight.svg', 14) : null,
            origin ? chip(origin.label, origin.flag, 17.45, 12) : null) : null,
          BN.stars(rating),
          h('div', { class: 'bn-card__price' },
            BN.price(onSale ? p.sale_price : p.price),
            onSale ? h('s', { class: 'bn-card__was' }, String(p.regular_price)) : null)),
        addBtn));
  };
})();
