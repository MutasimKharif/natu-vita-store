# Natu Vita Store — local version (Arabic / English)

**Live demo · العرض المباشر:** https://mutasimkharif.github.io/natu-vita-store/ (GitHub Pages, updates about a minute after each commit to `main`). GitHub Pages can't run PHP, so the demo shows the preview mode: browsing, cart and a demo checkout. Accounts, orders and the admin panel need WAMP (section 2).

**التشغيل الكامل على WAMP (مع الحسابات والطلبات ولوحة التحكم):**
1. انسخ المجلد `natu-vita-store` إلى `C:\wamp64\www\` وشغّل WAMP حتى تصبح أيقونته خضراء.
2. افتح `http://localhost/natu-vita-store/install.php` وأنشئ حساب المدير.
3. احذف الملف `install.php`، ثم افتح المتجر على `http://localhost/natu-vita-store/` ولوحة التحكم على `http://localhost/natu-vita-store/admin/`.

**المعاينة السريعة بدون قاعدة بيانات:** انقر مرتين على `start-windows.bat`. يعمل التصفح والسلة، أما الحسابات والطلبات ولوحة التحكم فتحتاج WAMP.

---

This folder is a working copy of the Natu Vita storefront that runs on your own laptop. It follows the Salla design from the project: Arabic first (right-to-left) with an English switch, real product photos, filters, search, cart and wishlist. On top of the storefront it now has:

- **Customer accounts:** sign up and sign in. Each customer's name, mobile and delivery address are saved, so their next checkout is pre-filled.
- **My account:** order history with a live status tracker, support tickets with replies, profile editing and password change.
- **Real orders:** checkout saves orders to a MySQL database. The server re-checks every price, the stock, the discount code and the shipping fee.
- **About band on every page:** the mission and vision appear above the footer on every page, and there is a full **About us** page.
- **Support centre:** contact options, quick-help links, FAQ and a support request form. Customers follow the replies in their account.
- **Admin panel:** overview, orders, customers, products and stock, discount codes, support tickets and settings.
- **Store policies:** a separate page for each policy (shipping, returns, payment, privacy, terms, product safety) plus a policies hub. They are linked from the About band on every page, the footer, the home trust strip, the product page, checkout, sign-up and the support centre.

It still takes **no real payments**. The payment step records the method the customer chose, and the team marks the order as paid in the admin panel.

## 1. Two ways to run it

| Mode | What works | How |
|---|---|---|
| **Full (WAMP)** | Everything: accounts, orders, support tickets, admin panel | Apache + PHP 8 + MySQL/MariaDB. See section 2. |
| **Preview** | Browsing, search, cart, wishlist and a demo checkout kept in the browser | Double-click `start-windows.bat`, or run `node server.js --open`. Pages that need the server show a short note. |

## 2. Set up the full store on WAMP (Windows)

1. Install **WampServer** (wampserver.com) if you don't have it, and start it. Wait for the tray icon to turn **green**.
2. Copy the whole `natu-vita-store` folder into `C:\wamp64\www\`.
3. In the browser, open **http://localhost/natu-vita-store/install.php**. It creates the `natuvita` database, the tables and the 13 starting products.
4. On the same page, create the **first admin account** (name, email, mobile, and a password of 10 or more characters with letters and numbers).
5. **Delete `install.php`** (or rename it). It only runs on this computer and stops once an admin exists, but it shouldn't stay in a live folder.
6. Open the store at **http://localhost/natu-vita-store/** and the admin panel at **http://localhost/natu-vita-store/admin/**.

**Database settings.** The store uses WAMP's defaults: host `127.0.0.1`, port `3306`, user `root`, no password, database `natuvita`. If yours differ, copy `api/config.example.php` to `api/config.php` and edit the copy. If WAMP uses MariaDB on port **3307** (check the WAMP tray menu), set `'port' => 3307` there. `api/config.php` is listed in `.gitignore`, so your password never goes to GitHub.

## 3. Pages

| File | Page |
|---|---|
| `index.html` | Home: banner, shop by health goal, featured products, offers, brands, newsletter |
| `shop.html` | All products, with filters for health goal, brand, form, price and "on offer", plus search and sorting |
| `product.html?id=mag` | Product page: gallery, supplement facts, stock level, quantity, related products |
| `cart.html` | Cart, with discount codes checked by the server |
| `checkout.html` | Checkout. Customers sign in first; their saved details fill the form |
| `login.html`, `signup.html` | Sign in and create account |
| `account.html` | My account: `#orders`, `#tickets`, `#profile`, `#security` |
| `support.html` | Support centre: contact options, quick help, FAQ, support request form |
| `about.html` | About us: story, mission, vision, values |
| `wishlist.html` | Saved products |
| `policies.html` | Store policies hub |
| `shipping-policy.html`, `returns-policy.html`, `payment-policy.html` | Shipping & delivery, returns & refunds, payment & pricing |
| `privacy-policy.html`, `terms.html`, `product-safety.html` | Privacy & data protection, terms & conditions, product safety & health disclaimer |
| `info.html?page=…` | Old links only: forwards to the matching policy page |
| `admin/` | Admin panel (admins only) |

## 4. The admin panel

Sign in at `admin/` with an admin account.

| Section | What you can do |
|---|---|
| **Overview** | Sales this month, orders today, orders to prepare, open tickets, customers, low stock, a 14-day sales chart and the latest orders |
| **Orders** | Filter by status or date, search by order number, name, mobile or email, export to CSV. Open an order to change its status (new → confirmed → preparing → shipped → delivered), mark it paid or refunded, add a tracking number and internal notes, and print the order summary. Cancelling puts the items back in stock. |
| **Customers** | Search, see each customer's orders, tickets and total spent, and disable or re-enable an account |
| **Products & stock** | Change price, "was" price, stock and whether a product shows in the store. Names, photos and descriptions stay in `assets/js/data.js`. |
| **Discount codes** | Create percentage or fixed-amount codes with an optional expiry date. Edit or delete them. |
| **Support tickets** | See tickets that are waiting for a reply, answer them, and mark them resolved or closed. Customers see replies in their account. |
| **Settings** | Shipping fees (leave empty to show "confirmed at checkout"), the low-stock alert level, the admin team, newsletter subscribers and CSV exports |

To add another admin, go to **Settings → Admin team → Add an admin**.

## 5. Change things

There is no build step. Edit a file, save it, then refresh the browser.

| To change… | Edit |
|---|---|
| Prices, stock, shipping fees, discount codes | The admin panel (full mode) |
| Product names, descriptions, supplement facts, photos | `assets/js/data.js` and `assets/img/products/` |
| Phone, WhatsApp, email, working hours, reply time, CR and VAT numbers | `assets/js/config.js` (`contact`) |
| Mission, vision, About and Support wording | `assets/js/i18n.js` (`missionP`, `visionP`, `about…`, `sup…`) and `assets/js/pages/support.js` (FAQ) |
| Policy texts (shipping, returns, payment, privacy, terms, product safety) and their "last updated" date | `assets/js/policies.js`. Fees, cities and contact details fill in automatically from `config.js` and the admin settings. |
| Any other interface wording | `assets/js/i18n.js` (`ar` and `en`), admin panel wording in `admin/admin-i18n.js` |
| Colors, spacing, fonts | `assets/css/styles.css` (store) and `admin/admin.css` (admin) |

**To add a product:** copy one product block in `data.js`, give it a new `id` and photo, then add a row for it in the `products` table (copy one of the lines in `database/seed.sql` and run it in phpMyAdmin).

## 6. Security, in short

- Passwords are stored as salted hashes (PHP `password_hash`), never as plain text.
- Every form that changes data carries a CSRF token. Sign-in is rate-limited (5 tries per email or 20 per address in 15 minutes).
- The server recalculates prices, discounts, shipping and VAT, so changing a price in the browser has no effect on the order.
- Only accounts with the `admin` role can open the admin API.
- `api/.htaccess` and `database/.htaccess` block direct access to the settings and SQL files on Apache. The Node preview server never serves `.php` or `database/` files.
- Before putting this on the internet: use HTTPS, give MySQL a non-root user with a strong password in `api/config.php`, and delete `install.php`.

## 7. Check before you show it to customers

- **Prices are proposed launch prices** (SAR, VAT included), benchmarked against Saudi pharmacies in November 2026. Crossed-out prices are placeholders. Set your real prices in the admin panel.
- **Promises taken from the feasibility study** must be true before going live: "registered with the SFDA", same-day chilled delivery in Riyadh, Jeddah and Dammam, and Aramex/SMSA shipping.
- **Placeholders in [brackets]** need your real details: phone, WhatsApp, email, working hours, reply time, CR number and VAT number in `config.js`, and the items marked in `assets/js/policies.js` (cut-off time, delivery days, refund days, return shipping cost, company name, e-commerce authentication number, payment gateway, server location).
- **The policies are drafts.** They follow the Saudi E-Commerce Law (7-day return right, the health-reasons exception, the 15-day late-delivery right) and the Personal Data Protection Law (your customers' rights, 30-day reply). Have a lawyer review them before launch: a new Consumer Protection Law was published in November 2026, and SDAIA is consulting on changes to the data protection regulations.
- **The printed order summary is not a ZATCA e-invoice.** Use Salla's invoices (or another ZATCA-compliant system) for tax invoices.
- **Product photos and brand names** belong to their manufacturers. Make sure your supplier or distributor agreement lets you use them.

## 8. Going live on Salla

Salla hosts the live store and has its own customer accounts, orders, coupons and dashboard, so the PHP back end in this folder is not uploaded to Salla. It is there so you can run, demo and test the full experience on your laptop, or self-host it later. To carry the design over:

1. **No code (fastest):** in the Salla dashboard, pick a theme. Set the primary color to `#0F5A40` and the accent to `#BFA060`, then upload the logo from `assets/img/`. Import products using `data/products.csv`. Copy the mission, vision, FAQ and policy texts into Salla's pages (Salla also has its own fields for the return and privacy policies).
2. **Custom theme (closest to this design):** Salla themes use the Twilight engine with Twig templates. Install the Salla CLI with `npm install -g @salla.sa/cli`, then run `salla login` and `salla theme create`. Preview against a demo store with `salla theme preview`, and port the styles and layouts from this folder into the theme.

## 9. Folder map

```
natu-vita-store/
├── index.html, shop.html, product.html, cart.html, checkout.html, wishlist.html, info.html
├── login.html, signup.html, account.html, support.html, about.html
├── policies.html + shipping-policy, returns-policy, payment-policy, privacy-policy, terms, product-safety (.html)
├── install.php            one-time setup: database, tables, first admin (delete after use)
├── admin/                 admin panel: index.html, admin.js, admin-i18n.js, admin.css
├── api/                   PHP back end (JSON): session, auth, account, orders, coupon, support, newsletter, admin
│   ├── _bootstrap.php     database connection, sessions, CSRF, validation helpers
│   └── config.example.php database settings (copy to config.php to change them)
├── database/              schema.sql (tables) and seed.sql (13 starting products)
├── server.js              preview server (Node.js, no dependencies, no PHP)
├── start-windows.bat, start-mac-linux.sh, package.json
├── data/products.csv      catalogue export (Arabic + English) for Salla import
└── assets/
    ├── css/  styles.css, fonts.css
    ├── fonts/  Noto Kufi Arabic, Noto Naskh Arabic, Plus Jakarta Sans (SIL Open Font License)
    ├── img/  logo, brand photo, products/
    └── js/   config.js, data.js, policies.js (policy texts), i18n.js, core.js (session, cart, API), ui.js (header, About band, footer), pages/*.js
```

## 10. Troubleshooting

- **"The database is unavailable. Make sure WAMP is running":** start WAMP and wait for the green icon. If it still fails, check the port (3306 or 3307) and the user in `api/config.php`.
- **Sign in, checkout or the admin panel say they need a PHP server:** you opened the store with `start-windows.bat`, `server.js` or by double-clicking a file. Use `http://localhost/natu-vita-store/` through WAMP instead.
- **`install.php` says "Already set up — an admin account exists":** setup has finished. Delete `install.php` and sign in at `admin/`.
- **Forgot the admin password:** if another admin can sign in, they can add a new admin under Settings. If not, in phpMyAdmin open the `natuvita` database, delete the admin row from `users`, put `install.php` back from the original zip, run it to create a new admin, then delete it again.
- **Old prices still show:** refresh the page while holding `Ctrl` (`Ctrl + F5`).
- **WAMP pages show "Forbidden" for `api/`:** in WAMP, make sure `AllowOverride All` is set for the `www` folder (it is by default).
