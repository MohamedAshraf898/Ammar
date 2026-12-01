/* About Us — Figma 438:4979 (desktop: hero 438:5060, body 438:5124) / 428:6046 (mobile: hero 428:6164, body 428:6169).
 * Raed renders static pages with <body class="page-single">; we only take over when the page is the About page.
 * Override the match with BN.ABOUT_MATCH (RegExp tested against the page <h1> and document.title).
 */
(function () {
  var BN = window.BN, h = BN.h;

  BN.ABOUT_MATCH = BN.ABOUT_MATCH || /من نحن|(^|\s)عن(\s|$)|about/i;

  var FEATURES = [ // visual order right → left (desktop)
    { ic: 'cup', t: 'قهوة لكل لحظة', d: 'نكهات متنوعة تناسب ذوقك ومزاجك.' },
    { ic: 'box', t: 'تجارب قهوة متنوعة', d: 'محاصيل مختلفة تجمعها تجربة واحدة.' },
    { ic: 'beans', t: 'محاصيل مختارة', d: 'اكتشف محاصيل من مناشئ مختلفة.' },
    { ic: 'cup', t: 'قهوتك بطريقتك', d: 'اختر محاصيلك حسب طريقة تحضيرك.' }
  ];
  var PEOPLE = [ // right → left
    { img: 'about-p4.jpg', pos: '23.5%', t: 'عاشق التفاصيل', d: 'يستمتع باكتشاف النكهات ويهتم بكل تفصيلة في تحضير قهوته.' },
    { img: 'about-p3.jpg', pos: '60.9%', t: 'راعي اللمّة', d: 'أحلى لحظاته مع أصحابه، والقهوة دايمًا حاضرة في جمعتهم.' },
    { img: 'about-p2.jpg', pos: '47.9%', t: 'محب المغامرة', d: 'ياخذ قهوته وين ما يروح، ويحب يكتشف أماكن وتجارب جديدة.' },
    { img: 'about-p1.jpg', pos: '46.1%', t: 'صاحب الروتين', d: 'قهوته جزء من يومه، يبدأ معها صباحه ويكمل بها إنجازاته.' }
  ];
  var R_D = '“من أجمل تجارب القهوة اللي جربتها! النكهة متوازنة وواضحة، وكل كوب له طابع مميز. بونا صارت من اختياراتي المفضلة للقهوة. جبني جودة التحميص”';
  var R_M = 'القهوة فاقت توقعاتي! الطعم غني والنكهات واضحة من أول رشفة، وأكثر شيء عجبني جودة التحميص وتوازن النكهة. تجربة تستاهل التكرار!';
  var REVIEWS = [
    { n: 'ندي الحسيني', a: 'N', t: R_D, m: R_D, mn: 'ندي الحسيني', ma: 'N' },
    { n: 'احمد محمد الحساني', a: 'N', t: R_D, m: R_M, mn: 'احمد محمد الحساني', ma: 'A' },
    { n: 'ندي الحسيني', a: 'N', t: R_D, m: R_M, mn: 'احمد محمد الحساني', ma: 'A' },
    { n: 'ندي الحسيني', a: 'N', t: R_D, m: R_D, mn: 'ندي الحسيني', ma: 'N' }
  ];

  function img(file, cls, alt, style) { return h('img', { class: cls, src: BN.asset(file), alt: alt || '', loading: 'lazy', decoding: 'async', style: style || null }); }

  function scrollbar(track, cls) {
    var thumb = h('span', { class: 'bn-about-sb__t' });
    var bar = h('div', { class: 'bn-about-sb ' + (cls || '') }, thumb);
    function upd() {
      var max = track.scrollWidth - track.clientWidth;
      bar.style.visibility = max > 2 ? 'visible' : 'hidden';
      if (max <= 0) return;
      var free = bar.clientWidth - thumb.clientWidth;
      thumb.style.transform = 'translateX(' + (-(Math.abs(track.scrollLeft) / max) * free) + 'px)';
    }
    track.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    setTimeout(upd, 100);
    return bar;
  }

  function render(root) {
    var hero = h('section', { class: 'bn-about-hero' },
      h('picture', null,
        h('source', { media: '(max-width: 767px)', srcset: BN.asset('about-hero-m.jpg') }),
        img('about-hero.jpg', 'bn-about-hero__img', 'بونا')),
      h('div', { class: 'bn-about-hero__txt' },
        h('h1', { class: 'bn-about-hero__t' }, 'أكثر من قهوة… هذا بونا'),
        h('p', { class: 'bn-about-hero__s' }, 'في بونا، كل كوب بداية لحكاية، وكل رشفة لحظة تستاهل تعيشها.')));

    var intro = h('section', { class: 'bn-about-intro' },
      h('p', { class: 'bn-about-intro__p' }, 'بونا علامة سعودية متخصصة في القهوة المختصة، نسعى لتقديم تجربة قهوة مميزة تبدأ من اختيار المحاصيل بعناية..'),
      h('div', { class: 'bn-about-media' },
        h('div', { class: 'bn-about-media__row' },
          h('div', { class: 'bn-about-video' }, img('about-video.jpg', 'bn-about-video__img'),
            img('about-play.svg', 'bn-about-video__play', 'تشغيل')),
          h('div', { class: 'bn-about-pour' }, img('about-pour.jpg', 'bn-about-pour__img'))),
        img('about-badge.svg', 'bn-about-badge')));

    var feats = h('section', { class: 'bn-about-feats' }, FEATURES.map(function (f, i) {
      return h('div', { class: 'bn-about-feat bn-about-feat--' + i },
        h('span', { class: 'bn-about-feat__ic bn-about-feat__ic--' + f.ic }, img('about-ic-' + f.ic + '.png')),
        h('div', { class: 'bn-about-feat__txt' }, h('p', { class: 'bn-about-feat__t' }, f.t), h('p', { class: 'bn-about-feat__d' }, f.d)));
    }));

    var story = h('section', { class: 'bn-about-story' },
      h('div', { class: 'bn-about-story__txt' },
        h('div', { class: 'bn-about-story__head' },
          h('p', { class: 'bn-about-story__lbl' }, 'حكايتنا | OUR STORY'),
          h('h2', { class: 'bn-about-story__t' }, 'من شغف القهوة بدأت حكايتنا')),
        h('p', { class: 'bn-about-story__p bn-about-m' }, 'بدأت حكاية بونا من شغف بالقهوة المختصة واكتشاف نكهاتها المختلفة. علامة سعودية تسعى لتقديم تجربة قهوة مميزة، '),
        h('p', { class: 'bn-about-story__p bn-about-d' }, 'بدأت حكاية بونا من شغف بالقهوة المختصة واكتشاف نكهاتها المختلفة. علامة سعودية تسعى لتقديم تجربة قهوة مميزة، من اختيار المحاصيل بعناية إلى تنوّع النكهات وطرق التحضير، لنكون جزءًا من لحظاتك اليومية، من أول كوب في الصباح إلى جمعة الأحباب وسوالف السهرة.')),
      h('div', { class: 'bn-about-story__media' }, img('about-story.jpg', 'bn-about-story__img')));

    var peopleRow = h('div', { class: 'bn-about-people__row' }, PEOPLE.map(function (p) {
      return h('div', { class: 'bn-about-person' },
        h('div', { class: 'bn-about-person__media' }, img(p.img, 'bn-about-person__img', p.t, { objectPosition: '50% ' + p.pos })),
        h('p', { class: 'bn-about-person__txt' }, h('span', { class: 'bn-about-person__t' }, p.t + ' : '), p.d));
    }));
    var people = h('section', { class: 'bn-about-people' },
      h('div', { class: 'bn-about-people__head' },
        h('h2', { class: 'bn-about-people__t' }, 'القهوة و الناس'),
        h('p', { class: 'bn-about-people__s' }, 'لكل شخص طريقته في الاستمتاع بالقهوة… اكتشف شخصيتك مع بونا.')),
      peopleRow);

    function stars() {
      var s = h('span', { class: 'bn-about-rev__stars' });
      for (var i = 0; i < 5; i++) s.appendChild(img('about-star.svg', 'bn-about-rev__star', ''));
      return s;
    }
    var revRow = h('div', { class: 'bn-about-revs__row' }, REVIEWS.map(function (r) {
      return h('div', { class: 'bn-about-rev' },
        img('about-quote.png', 'bn-about-rev__q bn-about-d', ''),
        img('about-quote2.png', 'bn-about-rev__q bn-about-m', ''),
        h('p', { class: 'bn-about-rev__t bn-about-d' }, r.t),
        h('p', { class: 'bn-about-rev__t bn-about-m' }, r.m),
        h('div', { class: 'bn-about-rev__foot' },
          h('span', { class: 'bn-about-rev__av' }, h('span', { class: 'bn-about-d' }, r.a), h('span', { class: 'bn-about-m' }, r.ma)),
          h('div', { class: 'bn-about-rev__who' },
            h('p', { class: 'bn-about-rev__n' }, h('span', { class: 'bn-about-d' }, r.n), h('span', { class: 'bn-about-m' }, r.mn)),
            stars())));
    }));
    var revs = h('section', { class: 'bn-about-revs' },
      h('div', { class: 'bn-about-revs__h' }, h('h2', null, 'من قلب تجارب عملائنا')),
      revRow, scrollbar(revRow));

    root.appendChild(hero);
    root.appendChild(h('div', { class: 'bn-about-body' }, intro, feats, story, people, revs));
  }

  BN.isAboutPage = function () {
    var h1 = document.querySelector('main h1, .main-content h1');
    var title = h1 ? h1.textContent : document.title;
    return BN.ABOUT_MATCH.test(title.replace(/\s+/g, ' '));
  };

  BN.page('page-single', function () {
    if (!BN.isAboutPage()) return;
    render(BN.takeOver('about'));
  });
  BN.page('bn-dev-about', function () { render(BN.takeOver('about')); });
})();
