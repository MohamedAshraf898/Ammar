# Bunna × Salla — build conventions

Goal: reproduce the Figma file **"Bunna"**, page "UI Design" (fileKey `EDE7ffOGXPFoWSlFT9pONx`)
pixel-perfectly on the live Salla store **bunnasignature.sa**, which runs Salla's **Raed** theme.
We cannot edit the theme's templates. We ship exactly two blobs that the store owner pastes into
Salla → Store design → Advanced customization: `dist/bunna.css` and `dist/bunna.js`.

## How it works
- `src/core.js` defines `window.BN` (helpers, data access, router). Read it before writing code.
- `src/base.css` holds design tokens (`--bn-*`). Use them; do not hard-code colours/sizes that exist as tokens.
- Shared product card: `BN.productCard(product)` + `src/components/product-card.{js,css}` (Figma 33:3706).
  Do not fork it. If your design's card differs, add a modifier class in YOUR css file.
- Each page registers by Raed's `<body>` class:
  `index` (home), `product-index` (category listing), `product-index-search` (search results),
  `product-single` (product page), `cart`, `page-single` (static pages, e.g. About).
  ```js
  BN.page('product-index', function () { var root = BN.takeOver('plp'); root.appendChild(...); });
  ```
  `BN.takeOver(name)` hides the theme's blocks inside `<main>` and gives you an empty `.bn-root` to render into.
  Alternatively, for flows where Salla's own web components carry logic we must keep (cart, checkout
  button, product options, quantity, add-to-cart, comments), **restyle those components in place with CSS**
  and/or move them into your layout with JS — never reimplement checkout/cart math.
- Data: `BN.products({source:'latest'|'categories'|'search', source_value, limit})` returns Salla product
  objects (fields: id, name, url, price, regular_price, sale_price, is_on_sale, rating, image.url, category,
  is_out_of_stock, ...). Cart: `salla.cart.api.*`. Product details: `salla.product.api.getDetails(id)`.
  Real Raed HTML for each page is saved in `reference/raed-html/*.html` — study it for selectors/components.
- Header, announcement bar and footer (global chrome) are owned by the lead in `src/chrome.{js,css}`. Don't touch them.

## File ownership (avoid collisions)
- Write only your own files: `src/pages/<area>.js`, `src/pages/<area>.css` (you may split into
  `<area>-*.js/css`). Asset files go in `assets/` with your area prefix: `home-*.png`, `plp-*.svg`, …
- Prefix all CSS classes with `bn-<area>-` (e.g. `.bn-home-hero`). Scope page-specific overrides of Raed
  elements under `html.bn-<area>` or `body.<raed-page-class>`.
- Never edit core.js, base.css, chrome.*, components/*, tools/*, preview/* — report needed changes instead.

## Figma → code rules (pixel-perfect, non-negotiable)
- Use the Figma MCP tools with sessionId `8248a68c-5daa-40c3-a326-40b23b346373`.
  Before calling `get_design_context`, read `skill://figma/figma-design-to-code/SKILL.md` via `get_figma_skill`,
  and pass `skillNames: "resource:figma-design-to-code"`.
- Structure overview: `reference/figma-meta.xml` (node ids, names, x/y/w/h) — grep it instead of calling get_metadata on big frames.
- Exact values from Figma for every size, gap, padding, colour, radius, font size/line-height. Desktop frames are
  1440 wide with 56px side gutters (1328 content). Mobile frames are 440 wide.
- Responsive: implement desktop (≥1024) and mobile (≤767) from their own Figma frames; tablet in between
  should degrade sensibly. Use media queries, not JS.
- Assets: download every image/SVG from the `get_design_context` asset URLs with `curl -sfL` into `assets/`
  (temporary URLs must never appear in code). Reference with `BN.asset('home-hero.jpg')` (JS) — in CSS, set
  background images from JS via inline style or use `<img>`, because the asset base URL differs between preview and live.
  Large photos: if a PNG is > 400KB, also convert to `.jpg`/`.webp` with `sips`/`cwebp` if available, keep quality high.
  Product photos inside product cards are DATA (from Salla), not static assets.
- Fonts: Figma uses licensed fonts (Expo Arabic, DIN Next LT W23, Hacen Tunisia Lt) plus Cairo and Cabinet
  Grotesk. Use the `--bn-font-*` tokens exactly as Figma assigns them; don't swap families.
- RTL: the page is `dir=rtl`. Figma frames are laid out visually; reproduce the visual order (right-to-left).
- Interactive parts must work: links go to real store URLs (categories, products), sliders scroll, tabs switch,
  accordions open, add-to-cart calls `BN.addToCart`.
- Store URLs (category links etc.): see `reference/raed-html/home.html` (menu) — e.g. محاصيل اسبريسو `/…/c523501020`,
  دول المحاصيل `/…/c446869270`, برازيلية `/…/c163604764`, اثيوبية `/…/c1462077294`, كولومبية `/…/c1045144904`, اوغاندية `/…/c201795501`.

## Verify (required before you report done)
```
node tools/build.js
node tools/shot.js --page <body-class> --width 1440 --selector ".bn-…" --figma refs/<x>.png --out shots/<x>.png
node tools/shot.js --page <body-class> --width 440  ...
```
- Get Figma reference PNGs with `get_screenshot` (maxDimension ≥ the node's real width, e.g. 1440) and `curl` them into `refs/`.
- `shot.js` prints a mismatch % and writes a diff PNG. Look at both images (Read tool) and fix differences in layout,
  spacing, type, cropping, colours until they match. Product photos/names will differ (mock data) — that's expected.
- No console errors from your code.

## Report back
List: files written, sections implemented (with Figma node ids), final mismatch numbers per section,
known gaps (e.g. data the store doesn't have), and any change you need in shared files.

## Figma budget (important)
The Figma MCP is rate-limited. Be economical: call `get_design_context` once per SECTION (not per tiny node),
reuse the returned code/screenshot, and grep `reference/figma-meta.xml` for structure instead of `get_metadata`.
Use `get_screenshot` only for the reference PNGs you diff against. Several agents share the limit. On a per-minute rate-limit error, wait ~60s (`sleep 60` in Bash) and retry, at most
3 times; on a daily/monthly limit error, STOP and report what is done — never retry in a loop.
