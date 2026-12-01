/* Global chrome: header + announcement bar (Figma 366:1649 desktop / 592:15848 mobile)
 * and footer (268:16858 desktop / 592:15725 mobile). Replaces Raed's header/footer on every page;
 * Raed's own Salla components stay in the DOM (hidden) so login/cart modals keep working. */
(function () {
  var BN = window.BN, h = BN.h;

  /* Store links (real category/page URLs on bunnasignature.sa). Override via BN.MENU / BN.FOOTER before boot. */
  BN.MENU = BN.MENU || [
    { t: 'محاصيل اسبريسو', u: '/محاصيل-اسبريسو/c523501020' },
    { t: 'دول المحاصيل', u: '/دول-المحاصيل/c446869270', sub: [
      { t: 'عرض الكل', u: '/دول-المحاصيل/c446869270' },
      { t: 'برازيلية', u: '/برازيلية/c163604764' },
      { t: 'اثيوبية', u: '/اثيوبية/c1462077294' },
      { t: 'كولومبية', u: '/كولومبية/c1045144904' },
      { t: 'اوغاندية', u: '/اوغاندية/c201795501' }
    ] },
    { t: 'القهوة التركية', u: '/القهوة-التركية/c1234732259' },
    { t: 'محاصيل 250g', u: '/محاصيل-250g/c459645932' },
    { t: 'محاصيل 1kg', u: '/محاصيل-1kg/c1194320366' },
    { t: 'محاصيل فلتر', u: '/محاصيل-فلتر/c1050022601' }
  ];
  BN.ANNOUNCEMENTS = BN.ANNOUNCEMENTS || ['شحن مجاني للطلبات فوق 199 ريال'];
  BN.FOOTER = BN.FOOTER || {
    about: 'BUNNA Signature — قهوة مختصة محمصة بعناية، بحبوب مختارة وتحميص متقن يمنحك نكهة غنية وتجربة استثنائية لعشاق القهوة الحقيقية.',
    phone: '+966541846149',
    email: '', /* set a real address to show it */
    links: [
      { t: 'بيع الجملة', u: 'https://wa.me/966541846149?text=' + encodeURIComponent('استفسار عن البيع بالجملة') },
      { t: 'الشكاوى والاقتراحات', u: 'https://wa.me/966541846149?text=' + encodeURIComponent('شكوى / اقتراح') },
      { t: 'حسابي', u: '/profile' },
      { t: 'الأسئلة الشائعة', u: '#' }
    ],
    company: [
      { t: 'من نحن', u: '#' },
      { t: 'سياسة الإستبدال والإسترجاع', u: '/سياسة-الاستبدال-والإسترجاع/page-1451784196' },
      { t: 'سياسة المتجر', u: '/سياسة-الطلب-والشحن/page-1915987462' },
      { t: 'سياسة الخصوصية', u: '#' }
    ],
    social: [
      { k: 'mail', u: '#', mask: true },
      { k: 'x', u: '#' },
      { k: 'instagram', u: '#', mask: true },
      { k: 'tiktok', u: '#' },
      { k: 'snap', u: '#', mask: true }
    ]
  };

  function isMobile() { return window.matchMedia('(max-width: 1023px)').matches; }

  /* ---------- actions wired to Salla ---------- */
  function openLogin() {
    try {
      if (window.salla && salla.config && salla.config.isGuest && !salla.config.isGuest()) { location.href = '/profile'; return; }
      var m = document.querySelector('salla-login-modal');
      if (m && m.open) return m.open();
      if (salla.event && salla.event.dispatch) return salla.event.dispatch('login::open');
    } catch (e) {}
    location.href = '/profile';
  }
  function isGuest() { try { return !!(salla.config.isGuest && salla.config.isGuest()); } catch (e) { return false; } }
  /* Wishlist needs an account: guests get the login modal instead of a redirect to home. */
  function guestLogin(e) { if (isGuest()) { e.preventDefault(); openLogin(); } }
  /* The globe only makes sense when the store offers a choice (more than one language or currency). */
  function hasLang() {
    try {
      var n = function (o) { return o ? Object.keys(o).length : 0; };
      return n(salla.config.get('languages')) > 1 || n(salla.config.get('currencies')) > 1;
    } catch (e) { return false; }
  }
  function openLang() {
    var m = document.querySelector('salla-localization-modal');
    if (m && m.open) m.open();
  }
  function opener(kind, href) {
    return function (e) {
      var fn = BN.open && BN.open[kind];
      if (fn) { e.preventDefault(); fn(); }
      else if (!href) e.preventDefault();
    };
  }

  function iconBtn(cls, label, iconFile, size, onclick, href, kind) {
    var tag = href ? 'a' : 'button';
    return h(tag, { class: 'bn-hd__btn ' + cls, 'aria-label': label, href: href || null, type: href ? null : 'button', 'data-bn-open': kind || null, onclick: onclick },
      h('img', { src: BN.asset(iconFile), alt: '', width: size, height: size }));
  }

  /* ---------- announcement bar ---------- */
  function announce() {
    var msgs = BN.ANNOUNCEMENTS, i = 0;
    var txt = h('span', { class: 'bn-bar__txt' }, msgs[0]);
    var msg = h('div', { class: 'bn-bar__msg' },
      h('img', { class: 'bn-bar__truck', src: BN.asset('ic-truck.svg'), alt: '', width: 37, height: 22 }),
      txt);
    function go(d) { i = (i + d + msgs.length) % msgs.length; txt.textContent = msgs[i]; }
    var many = msgs.length > 1;
    if (many) setInterval(function () { go(1); }, 5000);
    return h('div', { class: 'bn-bar' + (many ? ' has-nav' : '') },
      h('button', { class: 'bn-bar__nav bn-bar__nav--next', type: 'button', 'aria-label': 'التالي', onclick: function () { go(1); } },
        h('img', { src: BN.asset('ic-chevron-right-w.svg'), alt: '', width: 24, height: 24 })),
      msg,
      h('button', { class: 'bn-bar__nav bn-bar__nav--prev', type: 'button', 'aria-label': 'السابق', onclick: function () { go(-1); } },
        h('img', { src: BN.asset('ic-chevron-left-w.svg'), alt: '', width: 24, height: 24 })));
  }

  /* ---------- header ---------- */
  function nav() {
    var here = decodeURIComponent(location.pathname);
    return h('nav', { class: 'bn-hd__nav', 'aria-label': 'القائمة الرئيسية' },
      BN.MENU.map(function (it) {
        var active = here === it.u;
        if (!it.sub) {
          return h('a', { class: 'bn-hd__link' + (active ? ' is-active' : ''), href: it.u }, h('span', null, it.t));
        }
        return h('div', { class: 'bn-hd__dd' },
          h('a', { class: 'bn-hd__link bn-hd__link--dd' + (active ? ' is-active' : ''), href: it.u },
            h('span', null, it.t),
            h('img', { src: BN.asset('ic-chevron-down.svg'), alt: '', width: 24, height: 24 })),
          h('div', { class: 'bn-hd__menu' }, it.sub.map(function (s) { return h('a', { href: s.u }, s.t); })));
      }));
  }

  function header() {
    var desktop = h('div', { class: 'bn-hd__row bn-hd__row--desk' },
      h('a', { class: 'bn-hd__logo', href: '/', 'aria-label': 'Bunna Signature' }, h('img', { src: BN.asset('logo.png'), alt: 'Bunna Signature', width: 87, height: 64 })),
      nav(),
      h('div', { class: 'bn-hd__icons' },
        iconBtn('bn-hd__btn--search', 'بحث', 'ic-search.svg', 20, opener('search'), null, 'search'),
        iconBtn('', 'حسابي', 'ic-user.svg', 24, function (e) { e.preventDefault(); openLogin(); }),
        hasLang() ? iconBtn('', 'اللغة', 'ic-globe.svg', 24, function (e) { e.preventDefault(); openLang(); }) : null,
        iconBtn('', 'المفضلة', 'ic-heart.svg', 24, guestLogin, '/wishlist'),
        iconBtn('bn-hd__btn--bag', 'السلة', 'ic-bag.svg', 20, opener('minicart', '/cart'), '/cart', 'minicart')));

    var mobile = h('div', { class: 'bn-hd__row bn-hd__row--mob' },
      h('div', { class: 'bn-hd__mside bn-hd__mside--start' },
        iconBtn('bn-hd__btn--m', 'القائمة', 'm-ic-menu.svg', 24, opener('menu'), null, 'menu'),
        iconBtn('bn-hd__btn--m', 'بحث', 'm-ic-search.svg', 20, opener('search'), null, 'search')),
      h('a', { class: 'bn-hd__logo bn-hd__logo--m', href: '/', 'aria-label': 'Bunna Signature' }, h('img', { src: BN.asset('logo.png'), alt: 'Bunna Signature', width: 54, height: 40 })),
      h('div', { class: 'bn-hd__mside bn-hd__mside--end' },
        hasLang() ? iconBtn('bn-hd__btn--m', 'اللغة', 'm-ic-globe.svg', 16, function (e) { e.preventDefault(); openLang(); }) : null,
        iconBtn('bn-hd__btn--m', 'المفضلة', 'm-ic-heart.svg', 20, guestLogin, '/wishlist'),
        iconBtn('bn-hd__btn--m', 'السلة', 'm-ic-bag.svg', 20, opener('minicart', '/cart'), '/cart', 'minicart')));

    return h('header', { class: 'bn-hd bn-root', dir: 'rtl' }, desktop, mobile, announce());
  }

  /* ---------- footer ---------- */
  function col(title, items, cls) {
    return h('div', { class: 'bn-ft__col ' + (cls || '') },
      h('p', { class: 'bn-ft__h' }, title),
      h('div', { class: 'bn-ft__list' }, items));
  }
  function social() {
    var list = BN.FOOTER.social.filter(function (s) { return s.u && s.u !== '#'; });
    if (!list.length) return null;
    return h('div', { class: 'bn-ft__social' }, list.map(function (s) {
      var file = 'ic-social-' + s.k + '.svg';
      var ic = s.mask
        ? h('span', { class: 'bn-ft__mask', style: { webkitMaskImage: 'url("' + BN.asset(file) + '")', maskImage: 'url("' + BN.asset(file) + '")' } })
        : h('span', { class: 'bn-ft__svg' },
            h('img', { class: 'bn-ft__svg--d', src: BN.asset(file), alt: '', width: 19, height: 19 }),
            h('img', { class: 'bn-ft__svg--m', src: BN.asset('m-' + file), alt: '', width: 19, height: 19 }));
      return h('a', { class: 'bn-ft__soc', href: s.u, 'aria-label': s.k, target: s.u.charAt(0) === 'h' ? '_blank' : null, rel: 'noopener' }, ic);
    }));
  }
  function footer() {
    var F = BN.FOOTER;
    var real = function (l) { return l.u && l.u !== '#'; };
    var links = function (arr) { return arr.filter(real).map(function (l) { return h('a', { href: l.u, target: /^https?:/.test(l.u) ? '_blank' : null, rel: 'noopener' }, l.t); }); };
    var contact = col('تواصل معنا', [
      h('span', { class: 'bn-ft__xs' }, 'للأسئلة والاستفسارات'),
      h('a', { class: 'bn-ft__tel', href: 'tel:' + F.phone, dir: 'ltr' }, F.phone),
      F.email ? h('a', { href: 'mailto:' + F.email }, F.email) : null
    ], 'bn-ft__col--contact');
    var useful = col('روابط قد تهمك', links(F.links), 'bn-ft__col--links');
    var company = col('عن قهوة بونا', links(F.company), 'bn-ft__col--company');
    company.querySelector('.bn-ft__h').setAttribute('data-m', 'عن بونا');

    var brand = h('div', { class: 'bn-ft__brand' },
      h('img', { class: 'bn-ft__logo', src: BN.asset('logo-footer.png'), alt: 'Bunna Signature', width: 108, height: 80 }),
      h('p', { class: 'bn-ft__about' }, F.about),
      social());

    var trust = h('img', { class: 'bn-ft__trust', src: BN.asset('m-trust-badges.png'), alt: 'السجل التجاري، توثيق التجارة الإلكترونية، الرقم الضريبي', width: 408, height: 38.5 });
    var pay = h('picture', { class: 'bn-ft__pay' },
      h('source', { media: '(max-width: 1023px)', srcset: BN.asset('m-payments.png') }),
      h('img', { src: BN.asset('payments.png'), alt: 'Apple Pay, Visa, Mastercard, Tabby, Tamara, Google Pay, mada', width: 416, height: 37.5 }));
    var lang = !hasLang() ? null : h('button', { class: 'bn-ft__lang', type: 'button', dir: 'ltr', onclick: openLang },
      h('img', { src: BN.asset('ic-globe-w.svg'), alt: '', width: 15, height: 15 }),
      h('span', null, 'Eg'), h('span', { class: 'bn-ft__lang-sep' }, 'English'));

    var year = new Date().getFullYear();
    return h('footer', { class: 'bn-ft bn-root', dir: 'rtl' },
      h('div', { class: 'bn-ft__in' },
        h('div', { class: 'bn-ft__top' }, brand, company, useful, contact),
        h('div', { class: 'bn-ft__bottom' },
          h('div', { class: 'bn-ft__badges' }, trust, pay),
          h('div', { class: 'bn-ft__legal' },
            lang,
            h('hr', { class: 'bn-ft__rule' }),
            h('p', { class: 'bn-ft__copy bn-ft__copy--d' }, '© ' + year + ' قهوة بونا. جميع الحقوق محفوظة.'),
            h('p', { class: 'bn-ft__copy bn-ft__copy--m' }, 'الحقوق محفوظة | ' + year + ' بونا')))));
  }

  BN.global(function () {
    document.documentElement.classList.add('bn-chrome');
    var oldHeader = document.querySelector('header.store-header, header');
    var oldFooter = document.querySelector('footer.store-footer, footer');
    var hd = header(), ft = footer();
    if (oldHeader && oldHeader.parentNode) oldHeader.parentNode.insertBefore(hd, oldHeader);
    else document.body.prepend(hd);
    if (oldFooter && oldFooter.parentNode) oldFooter.parentNode.insertBefore(ft, oldFooter.nextSibling);
    else document.body.appendChild(ft);
  });
})();
