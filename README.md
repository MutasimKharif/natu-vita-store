# Natu Vita Store — local version (Arabic / English)

**Live demo · العرض المباشر:** https://mutasimkharif.github.io/natu-vita-store/ (GitHub Pages, updates about a minute after each commit to `main`)

**التشغيل السريع:** فك ضغط المجلد، ثم على ويندوز انقر مرتين على `start-windows.bat`. سيفتح المتجر في المتصفح على العنوان `http://localhost:8080`. إن لم يكن Node.js أو Python مثبتاً، افتح الملف `index.html` مباشرة. لا يحتاج المتجر إلى إنترنت ولا إلى تثبيت أي حزم.

---

This folder is a working copy of the Natu Vita storefront that runs on your own laptop. It follows the Salla design from the project: Arabic first (right-to-left) with an English switch, real product photos, working filters and search, cart, wishlist and a demo checkout.

It is a **local prototype**. It takes no payments and creates no accounts. Your cart, wishlist and demo orders are saved only in your browser. The live store will run on Salla (see "Going live on Salla" below).

## 1. Run it

You don't need an internet connection or any packages. Pick one of these options:

| Option | What to do |
|---|---|
| **Windows** | Double-click `start-windows.bat`. It uses Node.js if you have it, otherwise Python, and opens the browser for you. |
| **macOS / Linux** | In Terminal: `./start-mac-linux.sh` |
| **Node.js (any OS)** | `node server.js --open` or `npm start` (there is nothing to install first) |
| **Python (any OS)** | `python -m http.server 8080`, then open http://localhost:8080 |
| **Nothing installed** | Double-click `index.html`. Everything works straight from the folder in Chrome, Edge or Firefox. |

To stop the server, press `Ctrl + C` in its window. If port 8080 is busy, `server.js` moves to 8081, 8082 and so on, and prints the address it used.

To see the phone layout, open the browser's developer tools (`F12`) and switch on device mode (`Ctrl + Shift + M`), or open the store on your phone while it's on the same Wi-Fi: start it with `HOST=0.0.0.0 node server.js` (Windows: `set HOST=0.0.0.0 && node server.js`), then on your phone go to `http://<your laptop's IP>:8080`.

## 2. Pages

| File | Page |
|---|---|
| `index.html` | Home: banner, shop by health goal, featured products, offers, brands, story, newsletter |
| `shop.html` | All products. Filters for health goal, brand, form, price and "on offer", plus search, sorting, and links you can share (for example `shop.html?goal=heart`) |
| `product.html?id=mag` | Product page: gallery, supplement facts, quantity, tabs, "complete your routine", related products |
| `cart.html` | Cart: quantities, discount code, VAT breakdown |
| `checkout.html` | Demo checkout: Saudi mobile check, city-based shipping (same-day only for Riyadh, Jeddah and Dammam), payment choice, order confirmation |
| `wishlist.html` | Saved products |
| `info.html?page=…` | about, shipping, returns, faq, privacy, terms, account, orders |

Product ids: `mag, cgn, folic, selenium, bcomplex, calmag, csilver, cadults, redoxon, jp, afsyrup, assyrup, aftabs`.

## 3. Change things

There is no build step. Edit a file, save it, then refresh the browser.

| To change… | Edit |
|---|---|
| Prices, products, descriptions, supplement facts | `assets/js/data.js` (one block per product, Arabic and English side by side) |
| Shipping fees, discount codes, phone, email, CR and VAT numbers, default language | `assets/js/config.js` |
| Any interface wording | `assets/js/i18n.js` (`ar` and `en`) |
| Colors, spacing, fonts | `assets/css/styles.css`. The brand colors are at the top, under `:root`. |
| Product photos | `assets/img/products/` (square, white background, about 800 × 800 px) |

**To add a product:** copy one product block in `data.js`, give it a new `id`, put its photo in `assets/img/products/`, and set `img` to the file name.

**To try a discount code:** in `config.js`, remove the `//` in front of the `WELCOME10` example.

## 4. Check before you show it to customers

- **Prices are proposed launch prices** (SAR, VAT included), benchmarked against Saudi pharmacies in November 2026. Crossed-out prices are placeholders. Replace both with your real prices.
- **Promises taken from the feasibility study** must be true before going live: "registered with the SFDA", same-day chilled delivery in Riyadh, Jeddah and Dammam, and Aramex/SMSA shipping.
- **Placeholders in [brackets]** need your real details: phone, email, working hours, CR number, VAT number, and the shipping, returns, privacy and terms texts in `info.js`.
- **Product photos and brand names** belong to their manufacturers. Make sure your supplier or distributor agreement lets you use them.
- Supplement facts appear only where they were checked against the label (Magnesium Glycinate, CGN Omega-3, JP Omega-3). The other products show a "to be added from the label" note.

## 5. Going live on Salla

Salla hosts the live store, so this folder isn't uploaded to it as-is. There are two ways to carry the design over:

1. **No code (fastest):** in the Salla dashboard, pick a theme. Set the primary color to `#0F5A40` and the accent to `#BFA060`, then upload the logo from `assets/img/`. Add the products, using `data/products.csv` (names, sizes, prices, images) as your source for Salla's product import sheet.
2. **Custom theme (closest to this design):** Salla themes use the Twilight engine with Twig templates. Install the Salla CLI with `npm install -g @salla.sa/cli`, then run `salla login` and `salla theme create` (this starts from the Raed theme). Preview against a demo store with `salla theme preview`, and port the styles and layouts from this folder into the theme. Preview needs a free Salla Partners account and a demo store.

## 6. Folder map

```
natu-vita-store/
├── index.html, shop.html, product.html, cart.html, checkout.html, wishlist.html, info.html
├── server.js              tiny local web server (Node.js, no dependencies)
├── start-windows.bat      one-click start on Windows
├── start-mac-linux.sh     one-click start on macOS / Linux
├── package.json           "npm start" shortcut
├── data/products.csv      catalogue export (Arabic + English) for Salla import
└── assets/
    ├── css/  styles.css (design), fonts.css (self-hosted fonts)
    ├── fonts/  Noto Kufi Arabic, Noto Naskh Arabic, Plus Jakarta Sans (SIL Open Font License, licenses included)
    ├── img/  logo, brand photo, products/
    └── js/   config.js, data.js, i18n.js, core.js (cart/wishlist/language), ui.js (header, footer, cards), pages/*.js
```

## 7. Troubleshooting

- **The window closes straight away on Windows:** neither Node.js nor Python is installed. Double-click `index.html` instead, or install Node.js LTS from nodejs.org.
- **Old prices still show:** refresh the page while holding `Ctrl` (`Ctrl + F5`).
- **To reset the demo cart, wishlist and orders:** go to Account (حسابي) and choose "Clear demo data".
