/* Natu Vita — shared interface: icons, header, footer, product cards, toasts */
window.NV = window.NV || {};

(function () {
  var t = NV.t, L = NV.L, esc = NV.esc;

  var P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
    heart: '<path d="M12 20s-7.5-4.6-9.2-9.4A4.8 4.8 0 0 1 12 7a4.8 4.8 0 0 1 9.2 3.6C19.5 15.4 12 20 12 20z"/>',
    bag: '<path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    bagplus: '<path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/><path d="M12 11.5v5M9.5 14h5"/>',
    truck: '<path d="M2.5 6.5h11v9.5h-11z"/><path d="M13.5 9.5h4l3.5 3.5v3h-7.5"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.5 4.5L12 6.5l2.5-2M9.5 19.5L12 17.5l2.5 2"/>',
    shield: '<path d="M12 3l8 3v6c0 4.8-3.4 8-8 9-4.6-1-8-4.2-8-9V6l8-3z"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>',
    leaf: '<path d="M5 19C5 10.5 11 5 19.5 4.5 19.5 13 13.5 19 5 19z"/><path d="M5 19l8.5-8.5"/>',
    flask: '<path d="M9 3h6M10 3v6.2L4.6 18.4A1.8 1.8 0 0 0 6.2 21h11.6a1.8 1.8 0 0 0 1.6-2.6L14 9.2V3"/><path d="M7.5 14h9"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    bolt: '<path d="M13 2.5L4.5 13.5h6.5l-1 8 8.5-11h-6.5l1-8z"/>',
    figure: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7.5v7M12 9.5l-4.5 2.5M12 9.5l4.5 2.5M12 14.5l-3.5 6.5M12 14.5l3.5 6.5"/>',
    drop: '<path d="M12 3c3.2 4.2 6.2 7.4 6.2 11.2a6.2 6.2 0 0 1-12.4 0C5.8 10.4 8.8 7.2 12 3z"/><path d="M9.2 14.5a2.8 2.8 0 0 0 2.8 2.8"/>',
    spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M18.5 16.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    flower: '<circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="6.5" r="3"/><circle cx="17.5" cy="12" r="3"/><circle cx="12" cy="17.5" r="3"/><circle cx="6.5" cy="12" r="3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    chev: '<path d="M14.5 6l-6 6 6 6"/>', chevd: '<path d="M6 9.5l6 6 6-6"/>',
    arrow: '<path d="M19 12H5M11 6l-6 6 6 6"/>', back: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    home: '<path d="M4 10.5L12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    tag: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.7 6.7a1.4 1.4 0 0 1-2 0L3.5 12.2z"/><circle cx="8" cy="8" r="1.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.4"/>',
    phone: '<path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a1.5 1.5 0 0 1-1.5 1.5C10.5 20.5 3.5 13.5 3.5 5.5A1.5 1.5 0 0 1 5 4z"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    filter: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    box: '<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
    gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5M12 8S10.5 3.5 8 4.5 9 8 12 8zM12 8s1.5-4.5 4-3.5S15 8 12 8z"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    rows: '<path d="M4 6h16M4 12h16M4 18h16"/>'
  };
  NV.ic = function (name, size, cls) {
    return '<svg class="ic ' + (cls || '') + '" width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[name] + '</svg>';
  };
  var ic = NV.ic;
  NV.img = function (f) { return 'assets/img/products/' + f; };
  NV.url = function (page, params) {
    var q = params ? Object.keys(params).filter(function (k) { return params[k] !== undefined && params[k] !== ''; })
      .map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&') : '';
    return page + (q ? '?' + q : '');
  };

  NV.logo = function (dark, small) {
    return '<a class="logo' + (dark ? ' logo--dark' : '') + (small ? ' logo--sm' : '') + '" href="index.html">' +
      '<img src="assets/img/' + (dark ? 'logo-mark-light.png' : 'logo-mark.png') + '" alt="" width="48" height="48">' +
      '<span class="logo__text"><span class="logo__ar">ناتو فيتا</span><span class="logo__en">NATU VITA</span></span></a>';
  };

  NV.price = function (p, big) {
    return '<span class="price' + (big ? ' price--big' : '') + '">' + NV.money(p.price) +
      (p.was ? '<s class="price__was">' + NV.num(p.was) + '</s>' : '') + '</span>';
  };

  NV.wishBtn = function (id, cls) {
    var on = NV.wish.has(id);
    return '<button type="button" class="wish ' + (cls || '') + (on ? ' is-on' : '') + '" data-wish="' + id + '" aria-pressed="' + on + '" aria-label="' + esc(t(on ? 'removeWish' : 'addWish')) + '">' + ic('heart', 18) + '</button>';
  };

  NV.cardHTML = function (p, compact) {
    var d = NV.disc(p), href = NV.url('product.html', { id: p.id });
    var tag = p.badges && p.badges.length ? '<span class="card__tag">' + esc(L(NV.badges[p.badges[0]])) + '</span>' : '';
    return '<article class="card' + (compact ? ' card--compact' : '') + '">' +
      '<a class="card__media" href="' + href + '"><img src="' + NV.img(p.img) + '" alt="' + esc(p.brand + ' — ' + L(p.name)) + '" loading="lazy" width="400" height="400">' + tag + '</a>' +
      (d ? '<span class="badge-sale card__sale">' + (NV.lang === 'ar' ? t('off') + ' ' + d + '%' : d + '% ' + t('off')) + '</span>' : '') +
      NV.wishBtn(p.id, 'card__wish') +
      '<div class="card__body"><span class="card__brand" dir="ltr">' + esc(p.brand) + '</span>' +
      '<a class="card__name" href="' + href + '">' + esc(L(p.name)) + '</a>' +
      '<span class="card__spec">' + esc(L(p.spec)) + '</span></div>' +
      '<div class="card__foot">' + NV.price(p) +
      (compact ? '<button type="button" class="btn-icon btn-icon--primary" data-add="' + p.id + '" aria-label="' + esc(t('addToCart') + ' — ' + L(p.name)) + '">' + ic('bagplus', 19) + '</button>' : '') +
      '</div>' +
      (compact ? '' : '<button type="button" class="btn btn--primary btn--block" data-add="' + p.id + '">' + ic('bagplus', 18) + t('addToCart') + '</button>') +
      '</article>';
  };

  NV.sectionHead = function (title, sub, link, href) {
    return '<div class="section-head"><div><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' +
      (link ? '<a class="link-arrow" href="' + href + '">' + esc(link) + ic('arrow', 18, 'flip') + '</a>' : '') + '</div>';
  };

  // ---- header ---------------------------------------------------------
  function header() {
    var goal = NV.param('goal'), sale = NV.param('sale'), page = document.body.dataset.page;
    var nav = NV.goals.map(function (g) {
      var on = page === 'shop' && goal === g.id;
      return '<a href="' + NV.url('shop.html', { goal: g.id }) + '"' + (on ? ' class="is-active" aria-current="page"' : '') + '>' + esc(L(g.name)) + '</a>';
    }).join('');
    return '<a class="skip" href="#main">' + t('skip') + '</a>' +
      '<div class="announce"><div class="wrap announce__in">' +
      '<span class="announce__msg">' + ic('snow', 16) + esc(t('announce')) + '</span>' +
      '<span class="announce__links"><a href="info.html?page=orders">' + ic('box', 16) + esc(t('track')) + '</a>' +
      '<button type="button" class="lang-btn" data-lang="' + (NV.lang === 'ar' ? 'en' : 'ar') + '" lang="' + (NV.lang === 'ar' ? 'en' : 'ar') + '">' + ic('globe', 16) + t('otherLang') + '</button></span></div></div>' +
      '<header class="header"><div class="wrap header__in">' +
      '<button type="button" class="btn-icon header__menu" data-drawer-open aria-label="' + t('menu') + '">' + ic('menu', 24) + '</button>' +
      NV.logo() +
      '<form class="search" role="search" action="shop.html" method="get"><label for="q" class="sr-only">' + t('searchLabel') + '</label>' + ic('search', 20) +
      '<input id="q" name="q" type="search" placeholder="' + esc(t('searchPh')) + '" value="' + esc(NV.param('q') || '') + '" autocomplete="off">' +
      '<button type="submit" class="btn btn--primary btn--sm">' + t('search') + '</button></form>' +
      '<nav class="header__actions" aria-label="' + t('account') + '">' +
      '<a class="header__account" href="info.html?page=account">' + ic('user', 22) + '<span>' + t('account') + '</span></a>' +
      '<a class="btn-icon btn-icon--line header__wish" href="wishlist.html" aria-label="' + t('wishlist') + '">' + ic('heart', 21) + '<span class="dot" data-wish-count hidden></span></a>' +
      '<a class="cart-btn" href="cart.html" aria-label="' + t('cart') + '">' + ic('bag', 21) + '<span class="cart-btn__total" data-cart-total></span><span class="cart-btn__count" data-cart-count aria-live="polite"></span></a>' +
      '</nav></div>' +
      '<nav class="catnav" aria-label="' + t('allCats') + '"><div class="wrap catnav__in">' +
      '<a class="catnav__all' + (page === 'shop' && !goal && !sale ? ' is-active' : '') + '" href="shop.html">' + ic('grid', 17) + t('allCats') + '</a>' + nav +
      '<a class="catnav__sale' + (sale ? ' is-active' : '') + '" href="shop.html?sale=1">' + ic('tag', 17) + t('offers') + '</a>' +
      '</div></nav></header>';
  }

  function drawer() {
    var links = NV.goals.map(function (g) { return '<a href="' + NV.url('shop.html', { goal: g.id }) + '">' + ic(g.icon, 20) + esc(L(g.name)) + '</a>'; }).join('');
    return '<div class="drawer" id="drawer" hidden><div class="drawer__scrim" data-drawer-close></div>' +
      '<div class="drawer__panel" role="dialog" aria-modal="true" aria-label="' + t('menu') + '">' +
      '<div class="drawer__head">' + NV.logo(false, true) + '<button type="button" class="btn-icon" data-drawer-close aria-label="' + t('close') + '">' + ic('x', 22) + '</button></div>' +
      '<nav class="drawer__nav"><a href="shop.html">' + ic('grid', 20) + t('allCats') + '</a>' + links +
      '<a href="shop.html?sale=1" class="is-sale">' + ic('tag', 20) + t('offers') + '</a></nav>' +
      '<div class="drawer__foot"><a href="info.html?page=orders">' + ic('box', 18) + t('track') + '</a>' +
      '<button type="button" class="lang-btn" data-lang="' + (NV.lang === 'ar' ? 'en' : 'ar') + '">' + ic('globe', 18) + t('otherLang') + '</button></div>' +
      '</div></div>';
  }

  function footer() {
    var c = NV.config.contact;
    var col = function (title, links) {
      return '<div class="footer__col"><h3>' + t(title) + '</h3><ul>' + links.map(function (l) { return '<li><a href="' + l[1] + '">' + esc(l[0]) + '</a></li>'; }).join('') + '</ul></div>';
    };
    return '<footer class="footer"><div class="wrap">' +
      '<div class="footer__grid"><div class="footer__brand">' + NV.logo(true) +
      '<p>' + esc(t('footAbout')) + ' ' + esc(t('tagline')) + '.</p>' +
      '<div class="chips">' + NV.config.social.map(function (s) { return '<span class="chip chip--dark" dir="ltr">' + s + '</span>'; }).join('') + '</div></div>' +
      col('fShop', [[L(NV.goals[0].name), 'shop.html?goal=immunity'], [L(NV.goals[1].name), 'shop.html?goal=heart'], [L(NV.goals[5].name), 'shop.html?goal=kids'], [t('offers'), 'shop.html?sale=1'], [t('allCats'), 'shop.html']]) +
      col('fHelp', [[t('shippingPol'), 'info.html?page=shipping'], [t('returnsPol'), 'info.html?page=returns'], [t('faq'), 'info.html?page=faq'], [t('privacy'), 'info.html?page=privacy'], [t('terms'), 'info.html?page=terms']]) +
      '<div class="footer__col"><h3>' + t('fContact') + '</h3><ul class="footer__contact">' +
      '<li>' + ic('phone', 18) + '<span dir="auto">' + esc(c.phone) + '</span></li><li>' + ic('mail', 18) + '<span dir="auto">' + esc(c.email) + '</span></li>' +
      '<li>' + ic('clock', 18) + '<span>' + esc(L(c.hours)) + '</span></li><li><a href="info.html?page=about">' + t('about') + '</a></li></ul></div></div>' +
      '<div class="footer__bar">' + NV.payChips(true) + '<span>' + t('cr') + ': ' + esc(c.cr) + ' · ' + t('vatNo') + ': ' + esc(c.vat) + '</span></div>' +
      '<p class="footer__fine">' + esc(t('disclaimer')) + '</p><p class="footer__fine">' + esc(t('copyright')) + '</p>' +
      '</div></footer>';
  }

  NV.payChips = function (dark) {
    return '<div class="chips">' + [['mada', 'mada'], ['Apple Pay'], ['STC Pay'], ['VISA'], ['Mastercard']].map(function (p) {
      var label = p[0] === 'mada' ? (NV.lang === 'ar' ? 'مدى' : 'mada') : p[0];
      return '<span class="chip' + (dark ? ' chip--dark' : '') + '">' + label + '</span>';
    }).join('') + '</div>';
  };

  function tabbar() {
    var page = document.body.dataset.page;
    var items = [['home', 'home', 'index.html'], ['grid', 'shop', 'shop.html'], ['bag', 'cart', 'cart.html'], ['heart', 'wishlist', 'wishlist.html']];
    return '<nav class="tabbar" aria-label="' + t('menu') + '">' + items.map(function (i) {
      var on = page === i[1];
      return '<a href="' + i[2] + '"' + (on ? ' class="is-active" aria-current="page"' : '') + '>' + ic(i[0], 22) + '<span>' + t(i[1]) + '</span>' +
        (i[1] === 'cart' ? '<span class="tabbar__badge" data-cart-count></span>' : '') + '</a>';
    }).join('') + '</nav>';
  }

  // ---- toast ------------------------------------------------------------
  var toastTimer;
  NV.toast = function (msg, link) {
    var el = document.getElementById('toast');
    el.innerHTML = ic('check', 20) + '<span>' + esc(msg) + '</span>' + (link ? '<a href="' + link[1] + '">' + esc(link[0]) + '</a>' : '');
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 3200);
  };

  function refreshCounts() {
    var n = NV.cart.count(), total = NV.cart.subtotal();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = n; el.hidden = !n; });
    document.querySelectorAll('[data-cart-total]').forEach(function (el) { el.innerHTML = NV.money(total); });
    var w = NV.wish.ids().length;
    document.querySelectorAll('[data-wish-count]').forEach(function (el) { el.hidden = !w; });
  }

  // ---- mount a page -----------------------------------------------------
  NV.mount = function (opts) {
    document.title = opts.title ? opts.title + ' · ' + L(NV.config.storeName) : L(NV.config.storeName) + ' — ' + t('tagline');
    document.getElementById('app').innerHTML = header() + '<main id="main" tabindex="-1">' + opts.body + '</main>' + footer() + tabbar() + drawer() +
      '<div class="toast" id="toast" role="status" aria-live="polite"></div>';
    refreshCounts();
    NV.on('cart', refreshCounts);
    NV.on('wish', refreshCounts);
  };

  // ---- one click handler for the whole store ----------------------------
  document.addEventListener('click', function (e) {
    var el;
    if ((el = e.target.closest('[data-add]'))) {
      var qty = parseInt(el.dataset.qty || '1', 10);
      el.dataset.add.split(',').forEach(function (id) { NV.cart.add(id, qty); });
      NV.toast(t('added'), [t('viewCart'), 'cart.html']);
      if (el.dataset.go) location.href = el.dataset.go;
    } else if ((el = e.target.closest('[data-wish]'))) {
      var on = NV.wish.toggle(el.dataset.wish);
      document.querySelectorAll('[data-wish="' + el.dataset.wish + '"]').forEach(function (b) {
        b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', t(on ? 'removeWish' : 'addWish'));
      });
      NV.toast(t(on ? 'wishAdded' : 'wishRemoved'), on ? [t('wishlist'), 'wishlist.html'] : null);
    } else if ((el = e.target.closest('[data-lang]'))) {
      NV.setLang(el.dataset.lang);
    } else if (e.target.closest('[data-drawer-open]')) {
      var d = document.getElementById('drawer'); d.hidden = false; requestAnimationFrame(function () { d.classList.add('is-open'); });
      d.querySelector('[data-drawer-close].btn-icon').focus();
    } else if (e.target.closest('[data-drawer-close]')) {
      closeDrawer();
    }
  });
  function closeDrawer() {
    var d = document.getElementById('drawer'); if (!d || d.hidden) return;
    d.classList.remove('is-open'); setTimeout(function () { d.hidden = true; }, 200);
    var b = document.querySelector('[data-drawer-open]'); if (b) b.focus();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
})();
