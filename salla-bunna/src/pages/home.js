/* Home page (body.index) — top half.
 * Figma desktop "Home Page" 135:649, mobile 592:12356.
 * Sections: hero 595:26829 / 678:5191, categories 259:2577 / 592:12368, best sellers 259:3998 / 592:12400,
 * features 259:4450 / 592:12533, 250g|1kg picks 259:4501 / 592:12552, new arrivals 483:4347 / 592:12686,
 * story 268:15448 / 592:15642. Bottom-half sections are appended from BN.homeBottom (another file).
 */
(function () {
  var BN = window.BN, h = BN.h;

  var URL = {
    all: 'https://bunnasignature.sa/-/c446869270',          /* جميع المحاصيل / دول المحاصيل */
    espresso: 'https://bunnasignature.sa/محاصيل-اسبريسو/c523501020',
    g250: 'https://bunnasignature.sa/category/OYDOjm',      /* محاصيل 250g (cat 459645932) */
    kg: 'https://bunnasignature.sa/category/gEdWmN',        /* محاصيل 1kg (cat 1194320366) */
    about: '#'                                            /* no About page found in the store HTML */
  };
  var CAT = { g250: 459645932, kg: 1194320366 };

  /* Figma-style crop: wrapper clips, img is absolutely placed with % box (w, h, left, top). */
  function crop(src, cls, box) {
    box = box || [100, 100, 0, 0];
    return h('div', { class: 'bn-home-crop ' + (cls || '') },
      h('img', {
        src: BN.asset(src), alt: '', loading: 'lazy', decoding: 'async',
        style: { width: box[0] + '%', height: box[1] + '%', left: box[2] + '%', top: box[3] + '%' }
      }));
  }

  /* Horizontal slider: scroll track + optional progress bar + optional prev/next buttons. */
  function slider(track, bar, prev, next) {
    var thumb = bar && bar.firstChild;
    function max() { return Math.max(0, track.scrollWidth - track.clientWidth); }
    function update() {
      if (!thumb || !bar.clientWidth) return;
      var m = max(), bw = bar.clientWidth;
      var tw = m ? Math.max(40, bw * track.clientWidth / track.scrollWidth) : bw;
      var p = m ? Math.min(1, Math.abs(track.scrollLeft) / m) : 0;
      thumb.style.width = tw + 'px';
      thumb.style.right = (p * (bw - tw)) + 'px';
    }
    function step(dir) {
      var card = track.firstElementChild;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      var w = card ? card.getBoundingClientRect().width + gap : track.clientWidth;
      /* RTL: "next" moves visually left = negative scrollLeft */
      track.scrollBy({ left: -dir * w, behavior: 'smooth' });
    }
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    if (bar) bar.addEventListener('click', function (e) {
      var r = bar.getBoundingClientRect();
      var p = (r.right - e.clientX) / r.width;
      track.scrollTo({ left: -p * max(), behavior: 'smooth' });
    });
    /* mouse drag (touch scrolls natively) */
    var down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('mousedown', function (e) { down = true; moved = false; sx = e.pageX; sl = track.scrollLeft; });
    window.addEventListener('mousemove', function (e) {
      if (!down) return;
      var dx = e.pageX - sx;
      if (Math.abs(dx) > 5) { moved = true; track.classList.add('is-dragging'); }
      if (moved) { track.scrollLeft = sl - dx; e.preventDefault(); }
    });
    window.addEventListener('mouseup', function () { down = false; setTimeout(function () { track.classList.remove('is-dragging'); }, 0); });
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
    track.__bnUpdate = update;
    setTimeout(update, 0);
    return update;
  }

  function progressBar() {
    return h('div', { class: 'bn-home-bar', role: 'presentation' }, h('span', { class: 'bn-home-bar__thumb' }));
  }

  function fillTrack(track, opts) {
    track.innerHTML = '';
    return BN.products(opts).then(function (ps) {
      track.innerHTML = '';
      ps.forEach(function (p) {
        var c = BN.productCard(p);
        c.classList.add('bn-home-card');
        track.appendChild(c);
      });
      if (track.__bnUpdate) track.__bnUpdate();
    });
  }

  /* ---------- 1. Hero ---------- */
  function hero() {
    return h('section', { class: 'bn-home-hero' },
      crop('home-hero.jpg', 'bn-home-hero__bg bn-home-d'),
      crop('home-hero-m.jpg', 'bn-home-hero__bg bn-home-m'),
      h('div', { class: 'bn-home-hero__inner' },
        h('div', { class: 'bn-home-hero__content' },
          h('div', { class: 'bn-home-hero__text' },
            h('h1', { class: 'bn-home-hero__title' }, 'قهوتك، بتوقيعك'),
            h('p', { class: 'bn-home-hero__sub' }, 'محاصيل مختصة من كولومبيا وإثيوبيا والبرازيل وأوغندا، مختارة بعناية عشان كل فنجان يكون تجربة تستاهل.')),
          h('a', { class: 'bn-home-hero__btn', href: URL.all }, h('span', {}, 'تسوّق المحاصيل')))));
  }

  /* ---------- 2. Category tiles ---------- */
  function categories() {
    var tiles = [
      { label: 'محاصيل حسب طريقة التحضير', url: URL.espresso, d: 'home-cat-brew.jpg', m: 'home-cat-brew-m.jpg' },
      { label: 'دول المحاصيل', url: URL.all, d: 'home-cat-origins.jpg', m: 'home-cat-origins-m.jpg' },
      { label: 'محاصيل حسب الوزن', url: URL.g250, d: 'home-cat-weight.jpg', m: 'home-cat-weight-m.jpg', mbox: [122.89, 123.46, -11.34, -23.46] },
      { label: 'البوكسات', url: URL.all, d: 'home-cat-boxes.jpg', m: 'home-cat-boxes-m.jpg' }
    ];
    return h('section', { class: 'bn-home-cats' },
      h('div', { class: 'bn-home-cats__head' },
        h('h2', { class: 'bn-home-cats__title' },
          h('span', { class: 'bn-home-d' }, 'اكتشف قهوتك بطريقتك'),
          h('span', { class: 'bn-home-m' }, 'تسوّق حسب طريقة تحضيرك')),
        h('a', { class: 'bn-home-cats__all', href: URL.all },
          h('span', {}, 'مشاهدة الكل'),
          h('span', { class: 'bn-home-cats__arrow' }, h('img', { src: BN.asset('home-arrow.svg'), alt: '', width: 15, height: 21 })))),
      h('div', { class: 'bn-home-cats__grid' }, tiles.map(function (t) {
        return h('a', { class: 'bn-home-tile', href: t.url },
          crop(t.d, 'bn-home-tile__img bn-home-d', [107.5, 107.5, -3.75, -3.75]),
          crop(t.m, 'bn-home-tile__img bn-home-m', t.mbox),
          h('span', { class: 'bn-home-tile__label' }, h('span', {}, t.label)));
      })));
  }

  /* ---------- 3. Best sellers ---------- */
  function bestSellers() {
    var track = h('div', { class: 'bn-home-track' });
    var bar = progressBar();
    var sec = h('section', { class: 'bn-home-best' },
      h('div', { class: 'bn-home-best__head' }, h('h2', { class: 'bn-home-best__title' }, 'اختيارات بونّا سجنتيشر')),
      h('div', { class: 'bn-home-rows' }, track, bar));
    slider(track, bar);
    fillTrack(track, { source: 'latest', limit: 8 });
    return sec;
  }

  /* ---------- 4. Features ---------- */
  function features() {
    var items = [
      { t: 'قهوة لكل لحظة', d: 'نكهات متنوعة تناسب ذوقك ومزاجك.', img: 'home-feat-moment.png', iw: 292, w: 104, mw: 64, box: [147.93, 147.06, -22.19, -24.12] },
      { t: 'نكهة لكل ذوق', d: 'من الياسمين والفواكه للشوكولاتة والكراميل.', img: 'home-feat-flavor.png', iw: 303, w: 96, mw: 59, box: [141.28, 151.69, -18.04, -29.49] },
      { t: 'محاصيل مختارة من أصلها', d: 'من هويلا في كولومبيا لهامبيلا في إثيوبيا.', img: 'home-feat-origin.png', iw: 292, w: 100, mw: 61, box: [164.47, 156.25, -26.97, -32.5] },
      { t: 'طحنة على أداتك', d: 'إسبريسو، فرنش برس، أو حبوب كاملة.', img: 'home-feat-grind.png', iw: 304, w: 103, mw: 63, box: [136.61, 133.69, -16.39, -19.52] }
    ];
    return h('section', { class: 'bn-home-feat' }, items.map(function (it) {
      var ic = crop(it.img, 'bn-home-feat__ic', it.box);
      ic.style.setProperty('--w', it.w + 'px');
      ic.style.setProperty('--mw', it.mw + 'px');
      var item = h('div', { class: 'bn-home-feat__item' }, ic,
        h('h3', { class: 'bn-home-feat__t' }, it.t),
        h('p', { class: 'bn-home-feat__d' }, it.d));
      item.style.setProperty('--iw', it.iw + 'px');
      return item;
    }));
  }

  /* ---------- 5. 250g / 1kg picks (tabs) ---------- */
  function picks() {
    var track = h('div', { class: 'bn-home-track' });
    var bar = progressBar();
    var tabs = [
      { label: 'اختيارات الكيلو', cat: CAT.kg },
      { label: 'اختيارات 250 جم', cat: CAT.g250 }
    ];
    var btns = tabs.map(function (t, i) {
      var b = h('button', { type: 'button', class: 'bn-home-tab' + (i === 0 ? ' is-active' : ''), role: 'tab', 'aria-selected': i === 0 ? 'true' : 'false' },
        h('span', { class: 'bn-home-tab__txt' }, t.label), h('span', { class: 'bn-home-tab__line' }));
      b.addEventListener('click', function () {
        if (b.classList.contains('is-active')) return;
        btns.forEach(function (x) { x.classList.remove('is-active'); x.setAttribute('aria-selected', 'false'); });
        b.classList.add('is-active'); b.setAttribute('aria-selected', 'true');
        track.scrollLeft = 0;
        load(t.cat);
      });
      return b;
    });
    function load(cat) { fillTrack(track, { source: 'categories', source_value: [cat], limit: 8 }); }
    var sec = h('section', { class: 'bn-home-picks' },
      h('div', { class: 'bn-home-picks__head' },
        h('div', { class: 'bn-home-tabs', role: 'tablist' }, btns),
        h('p', { class: 'bn-home-picks__sub' }, 'محاصيل مميزة تستحق التجربة… اكتشف قهوتك المفضلة.')),
      h('div', { class: 'bn-home-rows' }, track, bar));
    slider(track, bar);
    load(tabs[0].cat);
    return sec;
  }

  /* ---------- 6. New arrivals ---------- */
  function newArrivals() {
    var items = [
      { t: 'الإيحاء الفاكهي', d: 'لمحبي النكهات الفاكهية الواضحة', img: 'home-new-fruity.jpg', box: [108.2, 116.09, -3.69, -16.09], mbox: [108.2, 100, -3.69, 0], tall: true },
      { t: 'القهوة الباردة', d: 'خيار منعش وخفيف، مثالي للأيام الدافئة', img: 'home-new-cold.jpg', box: [108.22, 120.64, -3.65, -10.19], mbox: [108.22, 100, -3.65, 0] },
      { t: 'القهوة الكلاسكية', mt: 'القهوة اليومية', d: 'كوب متوازن ومريح، مناسب لكل يوم', img: 'home-new-classic.jpg', box: [108.2, 120.64, 0, 0], mbox: [108.2, 100, 0, 0] }
    ];
    var track = h('div', { class: 'bn-home-new__track' }, items.map(function (it) {
      return h('a', { class: 'bn-home-new__item' + (it.tall ? ' is-tall' : ''), href: URL.all },
        crop(it.img, 'bn-home-new__img bn-home-d', it.box),
        crop(it.img, 'bn-home-new__img bn-home-m', it.mbox),
        h('div', { class: 'bn-home-new__txt' },
          h('h3', { class: 'bn-home-new__t' },
            it.mt ? [h('span', { class: 'bn-home-d' }, it.t), h('span', { class: 'bn-home-m' }, it.mt)] : it.t),
          h('p', { class: 'bn-home-new__d' }, it.d)));
    }));
    var prev = h('button', { type: 'button', class: 'bn-home-new__nav', 'aria-label': 'السابق' }, h('img', { src: BN.asset('home-chevron-right.svg'), alt: '', width: 24, height: 24 }));
    var next = h('button', { type: 'button', class: 'bn-home-new__nav', 'aria-label': 'التالي' }, h('img', { src: BN.asset('home-chevron-left.svg'), alt: '', width: 24, height: 24 }));
    var sec = h('section', { class: 'bn-home-new' },
      h('div', { class: 'bn-home-new__head' },
        h('h2', { class: 'bn-home-new__title' }, 'وصل جديد'),
        h('div', { class: 'bn-home-new__subrow' },
          prev,
          h('p', { class: 'bn-home-new__sub' }, 'إصدارات جديدة انضمت للمجموعة، بمعالجات ونكهات تستاهل تجربها.'),
          next)),
      track);
    slider(track, null, prev, next);
    return sec;
  }

  /* ---------- 7. Story ---------- */
  function story() {
    return h('section', { class: 'bn-home-story' },
      crop('home-story.jpg', 'bn-home-story__img bn-home-d', [118.65, 193.33, -10.3, -27.03]),
      h('div', { class: 'bn-home-story__body' },
        h('div', { class: 'bn-home-story__txt' },
          h('h2', { class: 'bn-home-story__title' }, 'عن قهوة بونّا سجنتيشر'),
          h('p', { class: 'bn-home-story__lead' }, 'قهوة سعودية برؤية مختلفة'),
          h('p', { class: 'bn-home-story__p' }, '«بونّا» هي الكلمة الإثيوبية للقهوة، أصل الحكاية كلها. ومن هنا بدأنا: نختار محاصيل مختصة من مناشئ مختلفة، ونقدمها بروح سعودية عصرية، عشان فنجانك اليومي يصير تجربة تشبهك، في البيت أو المكتب أو مع ناسك.')),
        (BN.ABOUT_URL || URL.about) !== '#' ? h('a', { class: 'bn-home-story__btn', href: BN.ABOUT_URL || URL.about }, 'اعرف قصتنا') : null),
      crop('home-story.jpg', 'bn-home-story__img bn-home-m', [100.03, 193.33, -0.02, -27.08]));
  }

  BN.page('index', function () {
    var root = BN.takeOver('home');
    [hero, categories, bestSellers, features, picks, newArrivals, story].forEach(function (fn) {
      try { root.appendChild(fn()); } catch (e) { console.error('[BN] home ' + fn.name, e); }
    });
    (BN.homeBottom || []).forEach(function (render) { var el = render(); if (el) root.appendChild(el); });
  });
})();
