/* Minimal stand-in for the Salla Twilight SDK so pages can be rendered locally.
 * Product data mirrors real items from bunnasignature.sa (fetched 2026-12-01). */
(function () {
  var IMG = 'https://cdn.files.salla.network/products/694312334/';
  var base = [
    { id: '1789658647', name: 'تركي قهوة 200 جرام', price: 70, cat: 'القهوة التركية', img: '5ecea03c-ba5b-4365-94b1-59dceaa8ac02-original.webp' },
    { id: '944782352', name: 'برازيل ويفر 1 كيلو', price: 200, cat: 'محاصيل فلتر', img: 'f4ae850a-e27b-4237-b278-4df40d1ad889-original.webp' },
    { id: '1814340314', name: 'توليما كولومبيا 250 جرام', price: 65.25, cat: 'محاصيل فلتر', img: null },
    { id: '1000000001', name: 'هامبيلا إثيوبيا 250 جرام مجففة', price: 75, cat: 'محاصيل فلتر', img: null },
    { id: '1000000002', name: 'هويلا كولومبيا 250 جرام', price: 68, cat: 'محاصيل اسبريسو', img: null, sale: 59 },
    { id: '1000000003', name: 'كيتوما أوغندا 250 جرام', price: 62, cat: 'محاصيل فلتر', img: null },
    { id: '1000000004', name: 'موجيانا برازيل 1 كيلو', price: 210, cat: 'محاصيل اسبريسو', img: null },
    { id: '1000000005', name: 'اسبريسو بلند 250 جرام', price: 58, cat: 'محاصيل اسبريسو', img: null }
  ];
  var products = base.map(function (b, i) {
    return {
      id: b.id, name: b.name, url: '#p' + b.id,
      price: b.sale || b.price, regular_price: b.price, sale_price: b.sale || 0, is_on_sale: !!b.sale,
      rating: { stars: [4.9, 4.5, 5, 4.2, 4.8, 3.9, 4.7, 4.6][i] },
      image: { url: b.img ? IMG + b.img : (window.BN_PREVIEW_ASSETS || '../assets/') + 'sample-product.png' },
      category: { name: b.cat }, tags: [], is_out_of_stock: false
    };
  });
  window.salla = {
    onReady: function (fn) { setTimeout(fn, 0); },
    config: { get: function () { return null; } },
    product: { api: {
      fetch: function (o) { var n = (o && o.limit) || 8; var out = []; for (var i = 0; i < n; i++) out.push(products[i % products.length]); return Promise.resolve({ data: out }); },
      getDetails: function (id) { return Promise.resolve({ data: products.find(function (p) { return p.id == id; }) || products[0] }); }
    } },
    cart: { api: { quickAdd: function () { console.log('[mock] quickAdd'); return Promise.resolve(); } } },
    wishlist: { api: { toggle: function () { return Promise.resolve(); } } },
    event: { on: function () {} }
  };
  window.__MOCK_PRODUCTS = products;
})();
