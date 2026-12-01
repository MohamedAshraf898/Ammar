/* Product listing pages — Raed body classes `product-index` (category) and `product-index-search`.
 * Figma section "PLP" 353:1461:
 *   Desktop - 8  352:9564  plain category / search  → banner 352:9800 + bar + grid 352:11151
 *   Desktop - 9  352:11286 category whose sub-categories have artwork → bar 352:11287 + cards 352:12123 + grid
 *   Desktop - 10 352:15887 category with sub-categories (or a sub-category) → bar + chips 352:16777 + grid
 *   Mobile 346:766 (banner), 346:2266 (cards 349:3041), 351:3392 (chips 351:9531)
 * Variant choice (one adaptive page):
 *   search, or a category without children/siblings → "banner"
 *   category whose children all match a known artwork (preparation method) or carry images → "cards"
 *   other category with children, or a child category with siblings → "chips"
 */
(function () {
  var BN = window.BN, h = BN.h;

  var SORTS = [
    { key: 'bestSell', label: 'الأكثر طلبًا' },
    { key: 'ourSuggest', label: 'مقترحاتنا' },
    { key: 'topRated', label: 'الأعلى تقييمًا' },
    { key: 'priceFromTopToLow', label: 'السعر: من الأعلى إلى الأقل' },
    { key: 'priceFromLowToTop', label: 'السعر: من الأقل إلى الأعلى' }
  ];
  var DEFAULT_DESC = 'خفيفة، موزونة أو جريئة… كل محصول له طابعه، وانت تختار اللي يشبه ذوقك.';
  var LIMIT = 48;

  /* Sub-category artwork (Figma 352:12123 / 349:3041), matched by name. */
  var ART = [
    { key: ['فلتر', 'filter'], kind: 'cutout', img: 'plp-cat-filter.png' },
    { key: ['سبريسو', 'اسبريسو', 'إسبريسو', 'espresso'], kind: 'photo', img: 'plp-cat-espresso.jpg', pos: 'center 67%' },
    { key: ['تركي', 'turkish'], kind: 'photo', img: 'plp-cat-turkish.jpg', pos: 'center 73%' }
  ];
  function artFor(title) {
    title = title || '';
    for (var i = 0; i < ART.length; i++) {
      if (ART[i].key.some(function (k) { return title.indexOf(k) !== -1; })) return ART[i];
    }
    return null;
  }

  /* ---------- context (category id / title / search query) ---------- */
  function catIdFrom(url) { var m = String(url || '').match(/\/c(\d+)(?:[/?#]|$)/); return m ? m[1] : null; }
  function cfg(key) { try { return window.salla && salla.config && salla.config.get(key); } catch (e) { return null; } }

  function readContext() {
    var isSearch = BN.isPage('product-index-search');
    var list = document.querySelector('salla-products-list');
    var h1 = document.getElementById('page-main-title');
    var params = new URLSearchParams(location.search);
    var ctx = { isSearch: isSearch, id: null, title: '', q: '' };
    if (isSearch) {
      ctx.q = params.get('q') || '';
      if (!ctx.q && h1) { var m = h1.textContent.match(/\((.*)\)/); ctx.q = m ? m[1] : ''; }
      ctx.title = ctx.q;
    } else {
      ctx.id = (list && list.getAttribute('source-value')) || catIdFrom(location.pathname) || (cfg('page.id') ? String(cfg('page.id')) : null);
      ctx.title = (h1 && h1.textContent.trim()) || cfg('page.title') || '';
    }
    return ctx;
  }

  /* ---------- category tree (header menu) ---------- */
  function norm(item) {
    var url = item.url || item.link || '';
    return {
      id: catIdFrom(url) || (item.id != null ? String(item.id) : null),
      title: item.title || item.name || '',
      url: url,
      image: item.image || (item.image_url) || null,
      children: (item.children || item.items || []).map(norm)
    };
  }
  function domMenu() {
    var root = document.querySelector('custom-main-menu ul, .main-menu, #mainnav nav ul');
    if (!root) return [];
    function walk(ul) {
      return Array.prototype.filter.call(ul.children, function (li) { return li.tagName === 'LI'; }).map(function (li) {
        var a = li.querySelector(':scope > a');
        var sub = li.querySelector(':scope > ul, :scope > div > ul');
        return { title: a ? a.textContent.trim() : '', url: a ? a.href : '', children: sub ? walk(sub) : [] };
      }).filter(function (n) { return n.url; });
    }
    return walk(root);
  }
  function getTree() {
    if (BN.plpDemoTree) return Promise.resolve(BN.plpDemoTree.map(norm));
    var api = window.salla && salla.api && salla.api.component;
    if (api && api.getMenus) {
      return Promise.resolve(api.getMenus('header'))
        .then(function (r) { var d = (r && r.data) || []; return (d.length ? d : domMenu()).map(norm); })
        .catch(function () { return domMenu().map(norm); });
    }
    return Promise.resolve(domMenu().map(norm));
  }
  function locate(tree, id, parent) {
    for (var i = 0; i < tree.length; i++) {
      var n = tree[i];
      if (id && n.id === id) return { node: n, parent: parent };
      var f = locate(n.children, id, n);
      if (f) return f;
    }
    return null;
  }

  /* ---------- small pieces ---------- */
  function img(name, w, ht, cls) { return h('img', { src: BN.asset(name), alt: '', width: w, height: ht, class: cls || '' }); }

  function breadcrumb(items) {
    var row = h('nav', { class: 'bn-plp-crumbs', 'aria-label': 'breadcrumb' });
    items.forEach(function (it, i) {
      if (i) row.appendChild(h('span', { class: 'bn-plp-crumbs__sep' }, '/'));
      var last = i === items.length - 1;
      row.appendChild(last || !it.url
        ? h('span', { class: 'bn-plp-crumbs__item' + (last ? ' is-current' : '') }, it.title)
        : h('a', { class: 'bn-plp-crumbs__item', href: it.url }, it.title));
    });
    return row;
  }

  function banner(title, desc, crumbs) {
    return h('section', { class: 'bn-plp-banner' },
      h('div', { class: 'bn-plp-banner__in' },
        breadcrumb(crumbs),
        h('div', { class: 'bn-plp-banner__head' },
          h('h1', { class: 'bn-plp-banner__title' }, title),
          desc ? h('p', { class: 'bn-plp-banner__desc' }, desc) : null)));
  }

  function chips(items) {
    return h('nav', { class: 'bn-plp-chips', 'aria-label': 'التصنيفات' },
      items.map(function (it) {
        return h('a', { class: 'bn-plp-chip' + (it.active ? ' is-active' : ''), href: it.url || '#', 'aria-current': it.active ? 'page' : null }, it.title);
      }));
  }

  function catCards(children) {
    return h('nav', { class: 'bn-plp-cats', 'aria-label': 'التصنيفات' },
      children.map(function (c) {
        var art = artFor(c.title);
        var card = h('a', { class: 'bn-plp-cat' + (art ? ' bn-plp-cat--' + art.kind : ''), href: c.url || '#' });
        if (art && art.kind === 'cutout') {
          card.appendChild(h('span', { class: 'bn-plp-cat__art' },
            h('span', { class: 'bn-plp-cat__crop' }, img(art.img, 500, 500, 'bn-plp-cat__cut')),
            img('plp-logo.png', 57, 42, 'bn-plp-cat__logo')));
        } else if (art || c.image) {
          var im = h('img', { class: 'bn-plp-cat__img', src: art ? BN.asset(art.img) : c.image, alt: '', loading: 'lazy', decoding: 'async' });
          if (art && art.pos) im.style.setProperty('--bn-plp-pos', art.pos);
          card.appendChild(im);
        }
        card.appendChild(h('span', { class: 'bn-plp-cat__name' }, c.title));
        return card;
      }));
  }

  /* ---------- sort / filter bar (Figma 352:9814 desktop, 346:1037 mobile) ---------- */
  function bar(state, onChange) {
    var sortLabel = h('span', { class: 'bn-plp-bar__lbl' });
    function setLabel() {
      var s = SORTS.filter(function (x) { return x.key === state.sort; })[0] || SORTS[0];
      sortLabel.innerHTML = '';
      sortLabel.appendChild(h('span', { class: 'bn-plp-bar__d' }, 'ترتيب: ' + s.label));
      sortLabel.appendChild(h('span', { class: 'bn-plp-bar__m' }, 'ترتيب حسب'));
    }
    setLabel();

    var sortMenu = h('div', { class: 'bn-plp-pop bn-plp-pop--sort', role: 'listbox', dir: 'rtl' },
      SORTS.map(function (s) {
        return h('button', {
          type: 'button', class: 'bn-plp-pop__opt' + (s.key === state.sort ? ' is-on' : ''), 'data-key': s.key,
          onclick: function () {
            state.sort = s.key; setLabel();
            Array.prototype.forEach.call(sortMenu.children, function (b) { b.classList.toggle('is-on', b.getAttribute('data-key') === s.key); });
            close(); onChange();
          }
        }, s.label);
      }));

    var fStock = h('input', { type: 'checkbox' }), fSale = h('input', { type: 'checkbox' });
    var fMin = h('input', { type: 'number', min: 0, inputmode: 'numeric', placeholder: 'من' });
    var fMax = h('input', { type: 'number', min: 0, inputmode: 'numeric', placeholder: 'إلى' });
    var filterMenu = h('div', { class: 'bn-plp-pop bn-plp-pop--filter', dir: 'rtl' },
      h('label', { class: 'bn-plp-pop__check' }, fStock, 'المتوفر فقط'),
      h('label', { class: 'bn-plp-pop__check' }, fSale, 'العروض فقط'),
      h('div', { class: 'bn-plp-pop__title' }, 'السعر'),
      h('div', { class: 'bn-plp-pop__range' }, fMin, fMax),
      h('div', { class: 'bn-plp-pop__actions' },
        h('button', { type: 'button', class: 'bn-btn bn-btn--dark', onclick: function () {
          state.filter = { stock: fStock.checked, sale: fSale.checked, min: fMin.value === '' ? null : +fMin.value, max: fMax.value === '' ? null : +fMax.value };
          close(); onChange();
        } }, 'تطبيق'),
        h('button', { type: 'button', class: 'bn-btn', onclick: function () {
          fStock.checked = fSale.checked = false; fMin.value = fMax.value = '';
          state.filter = {}; close(); onChange();
        } }, 'مسح')));

    var sortBtn = h('button', { type: 'button', class: 'bn-plp-bar__btn bn-plp-bar__btn--sort', 'aria-haspopup': 'listbox', onclick: function (e) { e.stopPropagation(); toggle(sortWrap); } },
      img('plp-chevron-down.svg', 24, 24, 'bn-plp-bar__chev'),
      h('span', { class: 'bn-plp-bar__txt' }, sortLabel, img('plp-sort.svg', 20, 20, 'bn-plp-bar__ic bn-plp-bar__ic--sort')));
    var filterBtn = h('button', { type: 'button', class: 'bn-plp-bar__btn bn-plp-bar__btn--filter', 'aria-haspopup': 'dialog', onclick: function (e) { e.stopPropagation(); toggle(filterWrap); } },
      img('plp-chevron-down.svg', 24, 24, 'bn-plp-bar__chev'),
      h('span', { class: 'bn-plp-bar__txt' }, h('span', { class: 'bn-plp-bar__lbl' }, 'تصفية'), img('plp-filter.svg', 24, 24, 'bn-plp-bar__ic bn-plp-bar__ic--filter')));

    var sortWrap = h('div', { class: 'bn-plp-bar__grp bn-plp-bar__grp--sort' }, sortBtn, h('span', { class: 'bn-plp-bar__vl' }), sortMenu);
    var filterWrap = h('div', { class: 'bn-plp-bar__grp bn-plp-bar__grp--filter' }, h('span', { class: 'bn-plp-bar__vl' }), filterBtn, filterMenu);
    sortMenu.addEventListener('click', function (e) { e.stopPropagation(); });
    filterMenu.addEventListener('click', function (e) { e.stopPropagation(); });

    var el = h('div', { class: 'bn-plp-bar' }, sortWrap, filterWrap);
    function close() { sortWrap.classList.remove('is-open'); filterWrap.classList.remove('is-open'); }
    function toggle(w) { var was = w.classList.contains('is-open'); close(); if (!was) w.classList.add('is-open'); }
    document.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    return el;
  }

  /* ---------- products ---------- */
  function num(v) { return Number(v && typeof v === 'object' ? v.amount : v) || 0; }
  function priceOf(p) { return num(p.is_on_sale && p.sale_price ? p.sale_price : p.price); }
  function ratingOf(p) { var r = p.rating; return Number(r && typeof r === 'object' ? (r.stars || r.rate) : r) || 0; }

  function apply(all, state) {
    var f = state.filter || {};
    var out = all.filter(function (p) {
      var pr = priceOf(p);
      if (f.stock && p.is_out_of_stock) return false;
      if (f.sale && !p.is_on_sale) return false;
      if (f.min != null && pr < f.min) return false;
      if (f.max != null && pr > f.max) return false;
      return true;
    });
    if (state.sort === 'topRated') out.sort(function (a, b) { return ratingOf(b) - ratingOf(a); });
    else if (state.sort === 'priceFromTopToLow') out.sort(function (a, b) { return priceOf(b) - priceOf(a); });
    else if (state.sort === 'priceFromLowToTop') out.sort(function (a, b) { return priceOf(a) - priceOf(b); });
    return out;
  }

  /* ---------- page ---------- */
  function render() {
    var ctx = readContext();
    var demo = !ctx.id && !ctx.isSearch && BN.plpDemo ? BN.plpDemo() : null;
    if (demo) { ctx.id = demo.id; ctx.title = demo.title; }

    var root = BN.takeOver('plp');
    var page = h('div', { class: 'bn-plp' });
    root.appendChild(page);

    var state = { sort: 'bestSell', filter: {}, all: [] };
    var grid = h('div', { class: 'bn-grid bn-plp-grid', 'aria-live': 'polite' });
    var empty = h('p', { class: 'bn-plp-empty', hidden: true }, 'لا توجد منتجات مطابقة');
    function draw() {
      var list = apply(state.all, state);
      grid.innerHTML = '';
      list.forEach(function (p) { grid.appendChild(BN.productCard(p)); });
      empty.hidden = list.length > 0;
    }
    var theBar = bar(state, draw);

    getTree().then(function (tree) {
      var hit = locate(tree, ctx.id, null);
      var node = hit && hit.node, parent = hit && hit.parent;
      var title = ctx.title || (node && node.title) || '';
      var variant = 'banner', head;

      if (!ctx.isSearch && node && node.children.length) {
        var withArt = node.children.every(function (c) { return artFor(c.title) || c.image; });
        variant = withArt ? 'cards' : 'chips';
        head = withArt ? catCards(node.children)
          : chips([{ title: 'جميع المنتجات', url: node.url, active: true }].concat(node.children.map(function (c) { return { title: c.title, url: c.url }; })));
      } else if (!ctx.isSearch && parent && parent.children.length > 1) {
        variant = 'chips';
        head = chips([{ title: 'جميع المنتجات', url: parent.url }].concat(parent.children.map(function (c) { return { title: c.title, url: c.url, active: c.id === ctx.id }; })));
      }

      page.classList.add('bn-plp--' + variant);
      if (variant === 'banner') {
        var crumbs = [{ title: 'الرئيسيه', url: '/' }];
        if (ctx.isSearch) crumbs.push({ title: 'نتائج البحث' });
        else {
          if (parent) crumbs.push({ title: parent.title, url: parent.url });
          crumbs.push({ title: title });
        }
        var top = h('div', { class: 'bn-plp-top' },
          banner(ctx.isSearch ? (ctx.q || 'البحث') : title,
            ctx.isSearch ? 'نتائج البحث عن «' + ctx.q + '»' : DEFAULT_DESC, crumbs),
          theBar);
        page.appendChild(top);
      } else {
        page.appendChild(h('h1', { class: 'bn-plp-sr' }, title));
        page.appendChild(theBar);
        page.appendChild(head);
      }
      page.appendChild(h('div', { class: 'bn-container bn-plp-list' }, grid, empty));
    });

    var opts = ctx.isSearch
      ? { source: 'search', source_value: ctx.q, limit: LIMIT }
      : ctx.id ? { source: 'categories', source_value: [ctx.id], limit: demo ? demo.n : LIMIT }
        : { source: 'latest', limit: LIMIT };
    BN.products(opts).then(function (ps) { state.all = ps; draw(); });
  }

  BN.page('product-index', render);
  BN.page('product-index-search', render);

  /* Local preview only (preview/index.html sets BN_PREVIEW_ASSETS): no Raed DOM exists, so fake the category tree.
   * ?plp=banner|cards|chips&n=<products>. Never active on the live store. */
  if (window.BN_PREVIEW_ASSETS) {
    BN.plpDemo = function () {
      var p = new URLSearchParams(location.search), v = p.get('plp') || 'banner';
      var mob = window.innerWidth < 768;
      var n = +p.get('n') || (v === 'banner' ? (mob ? 10 : 12) : (mob ? 6 : 12));
      var pick = { banner: { id: '9001', title: 'جميع المنتجات' }, cards: { id: '9100', title: 'محاصيل حسب طريقة التحضير' }, chips: { id: '446869270', title: 'دول المحاصيل' } }[v];
      return pick ? Object.assign({ n: n }, pick) : null;
    };
    BN.plpDemoTree = [
      { title: 'القهوه', url: '#/c9000', children: [{ title: 'جميع المنتجات', url: '#/c9001' }] },
      { title: 'دول المحاصيل', url: '#/c446869270', children: [
        { title: 'محاصيل برازيلية', url: '#/c163604764' }, { title: 'محاصيل اثيوبية', url: '#/c1462077294' },
        { title: 'محاصيل تركية', url: '#/c9201' }, { title: 'محاصيل اوغندية', url: '#/c201795501' },
        { title: 'محاصيل كولومبية', url: '#/c1045144904' }, { title: 'محاصيل اثيوبية', url: '#/c9202' }] },
      { title: 'محاصيل حسب طريقة التحضير', url: '#/c9100', children: [
        { title: 'محاصيل فلتر', url: '#/c9101' }, { title: 'محاصيل سبريسو', url: '#/c523501020' }, { title: 'محاصيل تركي', url: '#/c9103' }] }
    ];
  }
})();
