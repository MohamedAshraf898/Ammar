// Screenshot the local preview and (optionally) diff it against a Figma export.
//   node tools/shot.js --page index --width 1440 [--selector ".bn-hero"] [--figma refs/hero.png] [--out shots/hero.png]
// Writes the screenshot, and when --figma is given, a diff PNG and the mismatch percentage.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') ? [...a, [v.slice(2), arr[i + 1]]] : a), []));
const root = path.join(__dirname, '..');
const page = args.page || 'index';
const width = parseInt(args.width || '1440', 10);
const out = path.resolve(root, args.out || `shots/${page}-${width}${args.selector ? '-' + args.selector.replace(/[^a-z0-9]+/gi, '_') : ''}.png`);

const http = require('http');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf' };
function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
      if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Access-Control-Allow-Origin': '*' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

(async () => {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error') console.log('console error:', m.text()); });
  p.on('pageerror', (e) => console.log('page error:', e.message));
  await p.goto(base + '/preview/index.html?page=' + page, { waitUntil: 'networkidle' });
  // Scroll through the page so lazy-loaded images load, then return to the top.
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 400) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(50); }
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForLoadState('networkidle');
  if (args.click) { await p.locator(args.click).first().click(); await p.waitForTimeout(300); }
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  const target = args.selector ? p.locator(args.selector).first() : p;
  await target.screenshot({ path: out, fullPage: !args.selector });
  console.log('shot', path.relative(root, out));

  if (args.figma) {
    const a = PNG.sync.read(fs.readFileSync(out));
    const b = PNG.sync.read(fs.readFileSync(path.resolve(root, args.figma)));
    const w = Math.min(a.width, b.width), h = Math.min(a.height, b.height);
    const crop = (img) => { const o = new PNG({ width: w, height: h }); PNG.bitblt(img, o, 0, 0, w, h, 0, 0); return o; };
    const A = crop(a), B = crop(b), D = new PNG({ width: w, height: h });
    const n = pixelmatch(A.data, B.data, D.data, w, h, { threshold: 0.15 });
    const dpath = out.replace(/\.png$/, '.diff.png');
    fs.writeFileSync(dpath, PNG.sync.write(D));
    console.log(`size impl ${a.width}x${a.height} figma ${b.width}x${b.height}; mismatch ${(100 * n / (w * h)).toFixed(2)}% → ${path.relative(root, dpath)}`);
  }
  await browser.close();
  srv.close();
})();
