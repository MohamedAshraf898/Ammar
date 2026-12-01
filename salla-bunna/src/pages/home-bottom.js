/* Home page — bottom half (Figma desktop 135:649 body 259:4500, mobile 592:12356 body 592:12367).
 * Sections, in page order (each pushed onto BN.homeBottom; home.js appends them after the Story section):
 *   1. Snake bar marquee            266:14498  / 592:15480
 *   2. Brewing methods              266:14609  / 592:15481
 *   3. Gift-box banner + box row    268:15291  / 592:15516
 *   4. Shop by origin               259:4866   / 592:12715
 *   5. Reviews slider               268:16116  / 592:15650
 *   6. Gallery                      268:16216  / 592:15714
 * Desktop-only / mobile-only fragments carry .bn-homeb-d / .bn-homeb-m.
 */
(function () {
  var BN = window.BN, h = BN.h;
  BN.homeBottom = BN.homeBottom || [];

  var URL = {
    filter: '/-/c1050022601',     // محاصيل فلتر
    espresso: '/-/c523501020',    // محاصيل اسبريسو
    origins: '/-/c446869270',     // دول المحاصيل (جميع المحاصيل)
    brazil: '/-/c163604764',
    ethiopia: '/-/c1462077294',
    colombia: '/-/c1045144904',
    uganda: '/-/c201795501',
    boxes: '/search?q=' + encodeURIComponent('بوكس')
  };

  function img(name, w, hgt, cls, alt) {
    return h('img', { src: BN.asset(name), alt: alt || '', width: w, height: hgt, class: cls || '', loading: 'lazy', decoding: 'async' });
  }
  /* Figma "crop" fill: a w×h box with the image scaled/offset by percentages. */
  function crop(name, box, c, cls) {
    return h('span', { class: 'bn-homeb-crop ' + (cls || ''), style: { width: box[0] + 'px', height: box[1] + 'px', left: (box[2] || 0) + 'px', top: (box[3] || 0) + 'px' } },
      h('img', { src: BN.asset(name), alt: '', loading: 'lazy', decoding: 'async',
        style: { width: c[0] + '%', height: c[1] + '%', left: c[2] + '%', top: c[3] + '%' } }));
  }
  function dm(d, m) { return [h('span', { class: 'bn-homeb-d' }, d), h('span', { class: 'bn-homeb-m' }, m)]; }

  /* Horizontal slider: drag-to-scroll on mouse + optional progress indicator (RTL aware). */
  function slider(track, bar) {
    var thumb = bar && bar.firstChild;
    function update() {
      if (!thumb) return;
      var max = track.scrollWidth - track.clientWidth;
      var w = 0.465;                    /* Figma thumb: 186 of 400 */
      bar.style.visibility = max > 1 ? '' : 'hidden';
      var p = max > 0 ? Math.min(1, Math.abs(track.scrollLeft) / max) : 0;
      thumb.style.transform = 'translateX(' + (-p * (1 - w) / w * 100) + '%)';
    }
    var down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 4) { moved = true; track.classList.add('is-drag'); }
      if (moved) track.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return; down = false;
      setTimeout(function () { track.classList.remove('is-drag'); }, 0);
    });
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
    if (bar) {
      bar.addEventListener('click', function (e) {
        var r = bar.getBoundingClientRect(), p = (r.right - e.clientX) / r.width;
        track.scrollTo({ left: -p * (track.scrollWidth - track.clientWidth), behavior: 'smooth' });
      });
    }
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    setTimeout(update, 0);
    return update;
  }
  function progressBar() {
    return h('div', { class: 'bn-homeb-bar', role: 'presentation' }, h('span', { class: 'bn-homeb-bar__thumb' }));
  }

  /* ---------- 1. Snake bar (marquee) ---------- */
  var SNAKE_D = [
    ['محاصيل من مصادر موثوقة', ['homeb-beans.svg', 24, 24]],
    ['تجربة تتجاوز القهوة', ['homeb-teacup.svg', 24, 24]],
    ['تحميص يبرز النكهة', 'bean'],
    ['قهوة مختارة بعناية', ['homeb-bag.svg', 17.608, 24]]
  ];
  var SNAKE_M = [
    ['تحميص مظبوط', ['homeb-roast.svg', 19.523, 17.983], 'sm'],
    ['تغليف مميز', ['homeb-teacup-m.svg', 24, 24], 'sm'],
    ['تحميص يبرز النكهة', 'bean'],
    ['قهوة مختارة بعناية', ['homeb-bag.svg', 17.608, 24]]
  ];
  function snakeTrack(items, divider, cls) {
    var unit = [];
    items.forEach(function (it) {
      unit.push(h('span', { class: 'bn-homeb-snake__div' }, img(divider[0], divider[1], divider[2])));
      var ic = it[1] === 'bean'
        ? h('span', { class: 'bn-homeb-snake__bean' }, img('homeb-bean.svg', 16.5052, 16.5052))
        : h('span', { class: 'bn-homeb-snake__ic' }, img(it[1][0], it[1][1], it[1][2]));
      unit.push(h('span', { class: 'bn-homeb-snake__item' + (it[2] ? ' is-' + it[2] : '') },
        h('span', { class: 'bn-homeb-snake__txt', dir: 'rtl' }, it[0]), ic));
    });
    var track = h('div', { class: 'bn-homeb-snake__track ' + cls, 'aria-hidden': 'true' });
    for (var i = 0; i < 4; i++) track.appendChild(h('div', { class: 'bn-homeb-snake__unit' }, unit.map(function (n) { return n.cloneNode(true); })));
    return track;
  }
  BN.homeBottom.push(function () {
    var label = SNAKE_D.map(function (x) { return x[0]; }).join(' • ');
    return h('section', { class: 'bn-homeb-snake', 'aria-label': label },
      h('div', { class: 'bn-homeb-snake__strip' },
        snakeTrack(SNAKE_D, ['homeb-divider.svg', 21, 2], 'bn-homeb-d'),
        snakeTrack(SNAKE_M, ['homeb-divider-m.svg', 11, 1], 'bn-homeb-m')));
  });

  /* ---------- 2. Brewing methods ---------- */
  function brewV60() {
    return h('span', { class: 'bn-homeb-brew__art', style: { width: '209.52px' } },
      crop('homeb-brew-v60.webp', [116.723, 173, 0, 0], [248.86, 168.35, -16.42, -34.68]),
      crop('homeb-brew-v60.webp', [106, 143, 103.52, 29.9], [227.48, 168.35, -107.71, -35.52]));
  }
  function brewPress() {
    return h('span', { class: 'bn-homeb-brew__art', style: { width: '200.145px' } },
      crop('homeb-brew-press.webp', [105.929, 173, 0, 0], [251.26, 153.85, -25.63, -32]),
      crop('homeb-brew-press.webp', [102.735, 127.222, 97.41, 45.78], [251.26, 203.25, -125.79, -74.42]));
  }
  function brewChemex() {
    return h('span', { class: 'bn-homeb-brew__art', style: { width: '202px' } },
      crop('homeb-brew-chemex.webp', [202, 173, 0, 0], [138.12, 160.77, -22.65, -38.91]));
  }
  var BREW = [
    { href: URL.filter, tag: 'لعشاق تفاصيل النكهة', art: brewV60, cls: 'is-v60',
      title: ['لكل رشفة حكاية', 'V60'], desc: ['استمتع بتفاصيل النكهات مع محاصيل قهوة الفلتر.', 'فنجان صافي بنكهات واضحة، يناسب هامبيلا وتوليما.'] },
    { href: URL.espresso, tag: 'نكهة قوية ومميزة', art: brewChemex,
      title: ['إسبريسو على مزاجك'], desc: ['اكتشف محاصيل تمنحك تجربة إسبريسو', 'اكتشف محاصيل تمنحك تجربة إسبريسو تناسب ذوقك'] },
    { href: URL.filter, tag: 'مذاق غني في كل رشفة', art: brewPress,
      title: ['قهوة غنية بطريقتك'], desc: ['اكتشف محاصيل تناسب تجربة الفرنش برس.'] },
    { href: URL.filter, tag: 'لعشاق تفاصيل النكهة', art: brewV60, cls: 'is-v60 bn-homeb-d',
      title: ['لكل رشفة حكاية'], desc: ['استمتع بتفاصيل النكهات مع محاصيل قهوة الفلتر.'] }
  ];
  function txt(a) { return a.length > 1 ? dm(a[0], a[1]) : a[0]; }
  BN.homeBottom.push(function () {
    var row = h('div', { class: 'bn-homeb-brew__row' }, BREW.map(function (b) {
      return h('a', { class: 'bn-homeb-brew__card ' + (b.cls || ''), href: b.href },
        h('span', { class: 'bn-homeb-brew__in' },
          h('span', { class: 'bn-homeb-brew__tag' }, b.tag),
          h('span', { class: 'bn-homeb-brew__body' },
            b.art(),
            h('span', { class: 'bn-homeb-brew__txt' },
              h('span', { class: 'bn-homeb-brew__title' }, txt(b.title)),
              h('span', { class: 'bn-homeb-brew__desc' }, txt(b.desc))))));
    }));
    slider(row);
    return h('section', { class: 'bn-homeb-brew' },
      h('h2', { class: 'bn-homeb-brew__h' }, dm('حضّر قهوتك بطريقتك مع بونّا.', 'حضّرها على طريقتك')),
      row);
  });

  /* ---------- 3. Gift-box banner + "بوكس لكل مزاج" products ---------- */
  BN.homeBottom.push(function () {
    var track = h('div', { class: 'bn-homeb-box__track' });
    var bar = progressBar();
    var update = slider(track, bar);
    function fill(list) {
      list.forEach(function (p) { track.appendChild(BN.productCard(p)); });
      update();
    }
    BN.products({ source: 'search', source_value: 'بوكس', limit: 8 }).then(function (ps) {
      if (ps.length >= 4) return fill(ps);
      return BN.products({ source: 'latest', limit: 8 }).then(function (more) {
        var seen = {}; ps.concat(more).forEach(function (p) { seen[p.id] = seen[p.id] || p; });
        fill(Object.keys(seen).map(function (k) { return seen[k]; }).slice(0, 8));
      });
    });
    return h('section', { class: 'bn-homeb-box' },
      h('a', { class: 'bn-homeb-box__banner', href: URL.boxes },
        h('picture', { class: 'bn-homeb-box__pic' },
          h('source', { media: '(max-width: 767px)', srcset: BN.asset('homeb-giftbox-m.jpg') }),
          img('homeb-giftbox.jpg', 1440, 565, 'bn-homeb-box__img', 'بوكسات بونّا')),
        h('span', { class: 'bn-homeb-box__copy' },
          h('span', { class: 'bn-homeb-box__title' }, 'محاصيل متنوعة وتجربة قهوة متكاملة في بوكس واحد.'),
          h('span', { class: 'bn-homeb-box__cta' },
            h('span', { class: 'bn-homeb-box__hl' }),
            h('span', { class: 'bn-homeb-box__ctatxt' }, 'اكتشف البوكسات')))),
      h('div', { class: 'bn-homeb-box__products' },
        h('h2', { class: 'bn-homeb-box__h' }, 'من بونّا.. بوكس لكل مزاج'),
        h('div', { class: 'bn-homeb-box__rows' }, track, bar)));
  });

  /* ---------- 4. Shop by origin ---------- */
  var ORIGINS = [
    { label: ['محاصيل برازيلية'], img: 'homeb-flag-brazil.webp', w: 196, href: URL.brazil },
    { label: ['محاصيل اثيوبية'], img: 'homeb-flag-ethiopia.png', w: 197.82, href: URL.ethiopia },
    { label: ['محاصيل تركية'], img: 'homeb-flag-turkey.webp', w: 196, href: URL.origins },
    { label: ['محاصيل اوغندية'], img: 'homeb-flag-uganda.webp', w: 196, href: URL.uganda },
    { label: ['محاصيل كولومبية', 'محاصيل كولمبيا'], img: 'homeb-flag-colombia.webp', w: 198, href: URL.colombia, mh: 99 },
    { label: ['محاصيل اثيوبية'], img: 'homeb-flag-ethiopia.png', w: 197.82, href: URL.ethiopia, cls: 'bn-homeb-d', mh: 99.08 }
  ];
  BN.homeBottom.push(function () {
    var track = h('div', { class: 'bn-homeb-origin__track' }, ORIGINS.map(function (o) {
      return h('a', { class: 'bn-homeb-origin__item ' + (o.cls || ''), href: o.href, style: { '--w': o.w + 'px', '--mh': (o.mh || 100) + 'px' } },
        img(o.img, o.w, 196, 'bn-homeb-origin__flag', ''),
        h('span', { class: 'bn-homeb-origin__lbl' }, txt(o.label)));
    }));
    slider(track);
    return h('section', { class: 'bn-homeb-origin' },
      h('div', { class: 'bn-homeb-origin__head bn-homeb-d' },
        h('h2', { class: 'bn-homeb-origin__h' }, 'تسوّق حسب المنشأ'),
        h('a', { class: 'bn-homeb-origin__all', href: URL.origins },
          h('span', null, 'مشاهدة الكل'),
          h('span', { class: 'bn-homeb-origin__arrow' }, img('homeb-arrow.svg', 15, 21)))),
      h('div', { class: 'bn-homeb-origin__mhead bn-homeb-m' },
        h('h2', { class: 'bn-homeb-origin__mh' }, 'من العالم إلى فنجانك'),
        h('p', { class: 'bn-homeb-origin__msub' }, 'اكتشف محاصيل بونّا من مناشئ مختلفة،')),
      track);
  });

  /* ---------- 5. Reviews ---------- */
  var Q1 = '"من أجمل تجارب القهوة اللي جربتها! النكهة متوازنة وواضحة، وكل كوب له طابع مميز. بونا صارت من اختياراتي المفضلة للقهوة. جبني جودة التحميص"';
  var Q2 = '"القهوة فاقت توقعاتي! الطعم غني والنكهات واضحة من أول رشفة، وأكثر شيء عجبني جودة التحميص وتوازن النكهة. تجربة تستاهل التكرار!"';
  var REV_D = [['ندي الحسيني', 'N', Q1], ['احمد محمد الحساني', 'N', Q1], ['ندي الحسيني', 'N', Q1], ['ندي الحسيني', 'N', Q1]];
  var REV_M = [['ندي الحسيني', 'N', Q1], ['احمد محمد الحساني', 'A', Q2], ['احمد محمد الحساني', 'A', Q2]];
  function review(r) {
    var stars = [];
    for (var i = 0; i < 5; i++) stars.push(img('homeb-star.svg', 18, 18));
    return h('figure', { class: 'bn-homeb-rev__card' },
      h('span', { class: 'bn-homeb-rev__q' }, img('homeb-quote.png', 24, 19, 'bn-homeb-d'), img('homeb-quote-m.png', 24, 19, 'bn-homeb-m')),
      h('blockquote', { class: 'bn-homeb-rev__txt' }, r[2]),
      h('figcaption', { class: 'bn-homeb-rev__who' },
        h('span', { class: 'bn-homeb-rev__av' }, r[1]),
        h('span', { class: 'bn-homeb-rev__meta' },
          h('span', { class: 'bn-homeb-rev__name' }, r[0]),
          h('span', { class: 'bn-homeb-rev__stars', role: 'img', 'aria-label': '5 من 5' }, stars))));
  }
  BN.homeBottom.push(function () {
    var td = h('div', { class: 'bn-homeb-rev__track bn-homeb-d' }, REV_D.map(review));
    var tm = h('div', { class: 'bn-homeb-rev__track bn-homeb-rev__track--m bn-homeb-m' }, REV_M.map(review));
    var bar = progressBar();
    slider(td, bar); slider(tm);
    return h('section', { class: 'bn-homeb-rev' },
      h('h2', { class: 'bn-homeb-rev__h' }, 'من قلب تجارب عملائنا'),
      h('div', { class: 'bn-homeb-rev__body' }, td, tm, h('div', { class: 'bn-homeb-rev__barwrap bn-homeb-d' }, bar)));
  });

  /* ---------- 6. Gallery ---------- */
  var GAL_D = [
    ['homeb-gal-1.webp', 276.057, 359.379, 360.075],
    ['homeb-gal-2.webp', 267.88, 372.536, 373],
    ['homeb-gal-3.webp', 331.454, 372.539, 372.539],
    ['homeb-gal-4.webp', 268, 372.662, 373],
    ['homeb-gal-5.webp', 276.057, 359.422, 360.075]
  ];
  BN.homeBottom.push(function () {
    var mrow = h('div', { class: 'bn-homeb-gal__mrow bn-homeb-m' },
      [6, 5, 4, 3, 2, 1].map(function (i) { return img('homeb-galm-' + i + '.jpg', 160, 200, 'bn-homeb-gal__mimg', 'لحظات من عالم بونّا'); }));
    slider(mrow);
    return h('section', { class: 'bn-homeb-gal' },
      h('div', { class: 'bn-homeb-gal__head' },
        h('h2', { class: 'bn-homeb-gal__h' }, 'لحظات من عالم بونّا'),
        h('p', { class: 'bn-homeb-gal__sub' }, 'من التحضير إلى أول رشفة… اكتشف التجربة عن قرب')),
      h('div', { class: 'bn-homeb-gal__row bn-homeb-d' }, GAL_D.map(function (g) {
        return h('span', { class: 'bn-homeb-gal__cell', style: { width: g[1] + 'px', height: g[3] + 'px' } },
          img(g[0], g[1], g[2], 'bn-homeb-gal__img', 'لحظات من عالم بونّا'));
      })),
      mrow);
  });

  /* ---------- dev-only page (body class never occurs on Salla) ---------- */
  BN.page('bn-dev-homeb', function () {
    var root = BN.takeOver('homeb');
    root.classList.add('bn-page-home');
    BN.homeBottom.forEach(function (render) { var el = render(); if (el) root.appendChild(el); });
  });
})();
