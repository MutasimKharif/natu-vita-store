/* =====================================================================
   Natu Vita — admin panel
   One page, hash routes: #/dashboard  #/orders  #/orders/ID  #/customers
   #/customers/ID  #/products  #/coupons  #/tickets  #/tickets/ID  #/settings
   Talks to ../api/admin.php. Every call is checked on the server.
   ===================================================================== */
NV.boot(function () {
  var t = NV.t, esc = NV.esc, ic = NV.ic, money = NV.money;
  NV.img = function (f) { return '../assets/img/products/' + f; };
  var app = document.getElementById('app');
  var me = NV.session.user;

  // ---- small helpers ---------------------------------------------------
  function q(o) {
    return Object.keys(o).filter(function (k) { return o[k] !== undefined && o[k] !== null && o[k] !== ''; })
      .map(function (k) { return k + '=' + encodeURIComponent(o[k]); }).join('&');
  }
  function get(action, params) { return NV.api('admin.php?' + q(Object.assign({ action: action }, params || {}))); }
  function post(action, body) { return NV.api('admin.php', Object.assign({ action: action }, body || {})); }
  function n(v) { return Number(v || 0); }
  function city(c) { return NV.config.sameDayCities.indexOf(c) > -1 ? t(c) : (c || '—'); }
  function payName(m) { return t({ mada: 'mada', applepay: 'applePay', stcpay: 'stcPay', card: 'card' }[m] || m); }
  function shipName(m) { return t(m === 'sameDay' ? 'sameDay' : 'standard'); }
  function pName(row) { return NV.lang === 'en' ? (row.name_en || row.name_ar) : (row.name_ar || row.name_en); }
  function pImg(id) { var p = NV.byId(id); return p ? '<img src="' + NV.img(p.img) + '" alt="" loading="lazy">' : '<span class="ph-img">' + ic('box', 18) + '</span>'; }
  function empty(icon, text) { return '<div class="adm-empty">' + ic(icon, 30) + '<p>' + esc(text) + '</p></div>'; }
  function fail(res) {
    return '<div class="adm-error">' + ic('info', 22) + '<span>' + esc(t('a_loadErr')) + ' ' + esc(NV.errText(res)) + '</span>' +
      '<button type="button" class="btn btn--outline btn--sm" data-act="reload">' + ic('refresh', 16) + t('a_retry') + '</button></div>';
  }
  function errKey(k) { return NV.strings.ar['a_' + k] ? 'a_' + k : k; }
  function pager(r, base) {
    var pages = Math.max(1, Math.ceil(r.total / r.per));
    if (pages < 2) return '<p class="adm-count">' + t('a_results', { n: r.total }) + '</p>';
    var link = function (p, label, dis) {
      return dis ? '<span class="btn btn--outline btn--sm is-off" aria-disabled="true">' + label + '</span>' : '<a class="btn btn--outline btn--sm" href="' + base(p) + '">' + label + '</a>';
    };
    return '<nav class="adm-pager" aria-label="pagination"><span class="adm-count">' + t('a_results', { n: r.total }) + ' · ' + t('a_pageOf', { p: r.page, n: pages }) + '</span>' +
      link(r.page - 1, ic('chev', 16, 'flip-rtl') + t('a_prev'), r.page <= 1) + link(r.page + 1, t('a_next') + ic('chev', 16, 'flip-ltr'), r.page >= pages) + '</nav>';
  }
  function hashFor(path, params) { var s = q(params || {}); return '#/' + path + (s ? '?' + s : ''); }
  function route() {
    var h = location.hash.replace(/^#\/?/, ''), parts = h.split('?'), seg = parts[0].split('/');
    var params = {}; new URLSearchParams(parts[1] || '').forEach(function (v, k) { params[k] = v; });
    return { page: seg[0] || 'dashboard', id: decodeURIComponent(seg[1] || ''), q: params };
  }

  // ---- not available / not signed in -----------------------------------
  function loginScreen(msg) {
    document.title = t('a_loginTitle') + ' · ' + NV.L(NV.config.storeName);
    var notAdmin = me && me.role !== 'admin';
    app.innerHTML = '<div class="adm-login"><div class="adm-login__card panel">' +
      '<div class="adm-login__brand"><img src="../assets/img/logo-mark.png" alt="" width="52" height="52"><span><b>' + esc(NV.L(NV.config.storeName)) + '</b><small>' + t('a_admin') + '</small></span></div>' +
      '<h1>' + t('a_loginTitle') + '</h1><p class="muted">' + t('a_loginSub') + '</p>' +
      (msg ? '<div class="notice notice--demo">' + ic('info', 20) + '<span>' + esc(msg) + '</span></div>' : '') +
      (!NV.session.online ? '' : notAdmin ? '<button type="button" class="btn btn--primary btn--lg btn--block" id="out">' + ic('logout', 18, 'flip') + t('signOut') + '</button>' :
        '<form id="alog" novalidate>' + NV.field('email', t('email'), '<input class="input" id="email" name="email" type="email" dir="ltr" autocomplete="username" required>') +
        NV.field('password', t('password'), NV.pwInput('password', 'current-password')) +
        '<p class="msg msg--bad" id="formerr" role="alert"></p><button type="submit" class="btn btn--primary btn--lg btn--block" id="go">' + ic('lock', 18) + t('signIn') + '</button></form>') +
      '<div class="adm-login__foot"><a href="../index.html">' + ic('arrow', 16, 'flip') + t('a_backStore') + '</a>' +
      '<button type="button" class="lang-btn" data-lang="' + (NV.lang === 'ar' ? 'en' : 'ar') + '">' + ic('globe', 16) + t('otherLang') + '</button></div></div></div>' +
      '<div class="toast" id="toast" role="status" aria-live="polite"></div>';
    var out = document.getElementById('out');
    if (out) out.addEventListener('click', function () { NV.api('auth.php', { action: 'logout' }).then(function () { location.reload(); }); });
    var f = document.getElementById('alog');
    if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = document.getElementById('go'), err = document.getElementById('formerr');
      err.textContent = '';
      if (!f.elements.email.value.trim() || !f.elements.password.value) { err.textContent = t('fixErrors'); return; }
      NV.busy(btn, true);
      NV.api('auth.php', { action: 'login', email: f.elements.email.value.trim(), password: f.elements.password.value }).then(function (res) {
        NV.busy(btn, false);
        if (!res.ok) { err.textContent = NV.errText(res); f.elements.password.value = ''; return; }
        me = res.data.user; NV.session.user = me;
        if (me.role !== 'admin') { loginScreen(t('a_notAdmin')); return; }
        shell();
      });
    });
  }

  // ---- the panel frame -------------------------------------------------
  var NAV = [['dashboard', 'dash', 'a_dash'], ['orders', 'box', 'a_orders'], ['customers', 'user', 'a_customers'], ['products', 'tag', 'a_products'],
    ['coupons', 'gift', 'a_coupons'], ['tickets', 'chat', 'a_tickets'], ['settings', 'filter', 'a_settings']];
  var view;

  function shell() {
    app.innerHTML = '<a class="skip" href="#view">' + t('skip') + '</a><div class="adm">' +
      '<aside class="adm-side" id="side" aria-label="' + t('a_menu') + '"><div class="adm-side__brand"><img src="../assets/img/logo-mark-light.png" alt="" width="40" height="40">' +
      '<span><b>' + esc(NV.L(NV.config.storeName)) + '</b><small>NATU VITA · ' + t('a_admin') + '</small></span>' +
      '<button type="button" class="btn-icon adm-side__x" data-act="menu-close" aria-label="' + t('close') + '">' + ic('x', 22) + '</button></div>' +
      '<nav class="adm-nav">' + NAV.map(function (x) {
        return '<a href="#/' + x[0] + '" data-nav="' + x[0] + '">' + ic(x[1], 20) + '<span>' + t(x[2]) + '</span><em class="adm-badge" data-badge="' + x[0] + '"></em></a>';
      }).join('') + '</nav>' +
      '<div class="adm-side__foot"><a href="../index.html" target="_blank" rel="noopener">' + ic('globe', 18) + t('a_viewStore') + '</a>' +
      '<button type="button" class="lang-btn" data-lang="' + (NV.lang === 'ar' ? 'en' : 'ar') + '">' + ic('globe', 18) + t('otherLang') + '</button>' +
      '<div class="adm-me"><span class="avatar">' + esc(NV.initials(me.name)) + '</span><span><b>' + esc(me.name) + '</b><small><bdi dir="ltr">' + esc(me.email) + '</bdi></small></span>' +
      '<button type="button" class="btn-icon" data-act="logout" aria-label="' + t('signOut') + '" title="' + t('signOut') + '">' + ic('logout', 20, 'flip') + '</button></div></div></aside>' +
      '<div class="adm-scrim" data-act="menu-close"></div>' +
      '<div class="adm-main"><header class="adm-top"><button type="button" class="btn-icon adm-top__menu" data-act="menu" aria-label="' + t('a_menu') + '">' + ic('menu', 24) + '</button>' +
      '<h1 id="adm-title"></h1><button type="button" class="btn btn--outline btn--sm" data-act="reload">' + ic('refresh', 16) + '<span>' + t('a_refresh') + '</span></button></header>' +
      '<main class="adm-view" id="view" tabindex="-1"></main></div></div>' +
      '<div class="toast" id="toast" role="status" aria-live="polite"></div><div id="print" class="print-only"></div>';
    view = document.getElementById('view');
    window.addEventListener('hashchange', function () { render(true); });
    app.addEventListener('click', onClick);
    app.addEventListener('submit', onSubmit);
    app.addEventListener('input', onInput);
    app.addEventListener('change', onChange);
    if (!location.hash) history.replaceState(null, '', '#/dashboard');
    render(false);
    badges();
  }

  function setTitle(key, extra) {
    document.getElementById('adm-title').textContent = t(key) + (extra ? ' · ' + extra : '');
    document.title = t(key) + ' · ' + t('a_title');
  }
  function loading() { view.innerHTML = '<div class="adm-loading" aria-busy="true"><span></span><span></span><span></span></div>'; }

  function badges() {
    get('dashboard').then(function (res) {
      if (!res.ok) return;
      var s = res.data.stats, set = function (k, v, alert) { var el = document.querySelector('[data-badge="' + k + '"]'); if (el) { el.textContent = v || ''; el.classList.toggle('is-alert', !!alert); } };
      set('orders', s.toHandle, s.toHandle > 0); set('tickets', s.openTickets, s.openTickets > 0); set('products', res.data.lowStock.length, false);
    });
  }

  function render(focus) {
    var r = route();
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      var on = a.dataset.nav === r.page; a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.body.classList.remove('menu-open');
    var views = { dashboard: vDashboard, orders: r.id ? vOrder : vOrders, customers: r.id ? vCustomer : vCustomers, products: vProducts,
      coupons: vCoupons, tickets: r.id ? vTicket : vTickets, settings: vSettings };
    (views[r.page] || vDashboard)(r);
    if (focus) view.focus();
    window.scrollTo(0, 0);
  }

  // ======================================================================
  // Overview
  function vDashboard() {
    setTitle('a_dash'); loading();
    get('dashboard').then(function (res) {
      if (!res.ok) { view.innerHTML = fail(res); return; }
      var d = res.data, s = d.stats;
      var kpi = function (icon, label, value, sub, href, tone) {
        var inner = '<span class="kpi__ic">' + ic(icon, 22) + '</span><span class="kpi__label">' + esc(label) + '</span><span class="kpi__value">' + value + '</span>' + (sub ? '<span class="kpi__sub">' + esc(sub) + '</span>' : '');
        return href ? '<a class="kpi panel' + (tone ? ' kpi--' + tone : '') + '" href="' + href + '">' + inner + '</a>' : '<div class="kpi panel">' + inner + '</div>';
      };
      view.innerHTML = '<p class="adm-hello">' + esc(t('a_hello', { n: me.name.split(' ')[0] })) + ' · <span>' + esc(NV.date(new Date().toISOString())) + '</span></p>' +
        '<div class="kpis">' +
        kpi('card', t('a_salesMonth'), money(s.salesMonth), t('a_ordersMonth', { n: s.ordersMonth }), hashFor('orders')) +
        kpi('box', t('a_ordersToday'), '<b class="lat">' + s.ordersToday + '</b>', '', hashFor('orders', { from: new Date().toISOString().slice(0, 10) })) +
        kpi('truck', t('a_toHandle'), '<b class="lat">' + s.toHandle + '</b>', t('a_toHandleS'), hashFor('orders', { active: 1 }), s.toHandle ? 'warn' : '') +
        kpi('chat', t('a_openTickets'), '<b class="lat">' + s.openTickets + '</b>', t('a_openTicketsS'), hashFor('tickets', { status: 'open' }), s.openTickets ? 'warn' : '') +
        kpi('user', t('a_customersN'), '<b class="lat">' + s.customers + '</b>', t('a_newThisMonth', { n: s.newCustomersMonth }), hashFor('customers')) +
        kpi('tag', t('a_lowStockN'), '<b class="lat">' + d.lowStock.length + '</b>', t('a_lowStockS', { n: d.lowStockAlert }), hashFor('products', { low: 1 }), d.lowStock.length ? 'bad' : '') +
        '</div>' +
        '<section class="panel adm-card"><div class="adm-card__head"><div><h2>' + t('a_sales14') + '</h2><p class="muted">' + t('a_sales14S') + '</p></div></div>' + chart(d.days) + '</section>' +
        '<div class="adm-2col"><section class="panel adm-card"><div class="adm-card__head"><h2>' + t('a_recent') + '</h2><a class="link-arrow" href="#/orders">' + t('a_viewAll') + ic('arrow', 16, 'flip') + '</a></div>' +
        (d.recent.length ? '<div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>' + t('orderNo') + '</th><th>' + t('a_customer') + '</th><th>' + t('total') + '</th><th>' + t('a_status') + '</th></tr></thead><tbody>' +
          d.recent.map(function (o) {
            return '<tr data-href="#/orders/' + o.id + '"><td><a class="lat strong" href="#/orders/' + o.id + '">' + esc(o.order_no) + '</a><small class="muted">' + esc(NV.date(o.created_at, true)) + '</small></td>' +
              '<td>' + esc(o.customer_name) + '<small class="muted">' + esc(city(o.city)) + '</small></td><td>' + money(o.total) + '</td><td>' + NV.pill(o.status, 'st_') + '</td></tr>';
          }).join('') + '</tbody></table></div>' : empty('box', t('noOrders'))) + '</section>' +
        '<section class="panel adm-card"><div class="adm-card__head"><h2>' + t('a_lowStock') + '</h2><a class="link-arrow" href="#/products?low=1">' + t('a_restock') + ic('arrow', 16, 'flip') + '</a></div>' +
        (d.lowStock.length ? '<ul class="adm-list">' + d.lowStock.map(function (p) {
          return '<li>' + pImg(p.id) + '<span>' + esc(pName(p)) + '</span><span class="pill pill--' + (n(p.stock) === 0 ? 'bad' : 'warn') + '">' + (n(p.stock) === 0 ? t('soldOut') : t('a_left', { n: p.stock })) + '</span></li>';
        }).join('') + '</ul>' : empty('check', t('a_lowStockNone'))) + '</section></div>';
      wireChart();
    });
  }

  // Daily sales columns (one series, one hue). Hover or focus a day for its numbers.
  function chart(days) {
    var W = 720, H = 250, L = 56, R = 12, T = 22, B = 34, pw = W - L - R, ph = H - T - B;
    var max = Math.max.apply(null, days.map(function (d) { return n(d.sales); }));
    var step = niceStep(max / 4), top = Math.max(step * 4, step), slot = pw / days.length, bw = Math.min(24, slot * 0.56);
    var peak = days.reduce(function (a, d, i) { return n(d.sales) > n(days[a].sales) ? i : a; }, 0);
    var y = function (v) { return T + ph - (v / top) * ph; };
    var fmt = function (v) { return v >= 10000 ? (Math.round(v / 100) / 10) + 'K' : String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var gy = y(step * g);
      grid += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + gy + '" y2="' + gy + '" class="ch-grid"/><text x="' + (L - 10) + '" y="' + (gy + 4) + '" class="ch-tick" text-anchor="end">' + fmt(step * g) + '</text>';
    }
    var bars = days.map(function (d, i) {
      var v = n(d.sales), x = L + i * slot + (slot - bw) / 2, h = Math.max(0, (v / top) * ph), by = T + ph - h, r = Math.min(4, h);
      var path = h > 0 ? 'M' + x + ',' + (T + ph) + 'V' + (by + r) + 'Q' + x + ',' + by + ' ' + (x + r) + ',' + by + 'H' + (x + bw - r) + 'Q' + (x + bw) + ',' + by + ' ' + (x + bw) + ',' + (by + r) + 'V' + (T + ph) + 'Z' : '';
      var dt = new Date(d.date + 'T12:00:00'), label = dt.getDate() + '/' + (dt.getMonth() + 1);
      var showX = days.length <= 7 || i % 2 === (days.length - 1) % 2;
      return '<g class="ch-col' + (i === days.length - 1 ? ' is-today' : '') + '" data-i="' + i + '">' +
        '<rect class="ch-hit" x="' + (L + i * slot) + '" y="' + T + '" width="' + slot + '" height="' + (ph + B) + '" tabindex="0" role="img" aria-label="' + esc(NV.date(d.date) + ': ' + NV.num(v) + ' ' + NV.L(NV.config.currency) + ', ' + t('a_ordersN', { n: d.orders })) + '"/>' +
        (path ? '<path class="ch-bar" d="' + path + '"/>' : '') +
        (i === peak && v > 0 ? '<text class="ch-val" x="' + (x + bw / 2) + '" y="' + (by - 7) + '" text-anchor="middle">' + fmt(v) + '</text>' : '') +
        (showX ? '<text class="ch-x" x="' + (x + bw / 2) + '" y="' + (H - 10) + '" text-anchor="middle">' + label + '</text>' : '') + '</g>';
    }).join('');
    var table = '<table class="sr-only"><caption>' + t('a_chartTable') + '</caption><thead><tr><th>' + t('a_day') + '</th><th>' + t('a_orders') + '</th><th>' + t('a_sales') + '</th></tr></thead><tbody>' +
      days.map(function (d) { return '<tr><td>' + esc(d.date) + '</td><td>' + d.orders + '</td><td>' + NV.num(n(d.sales)) + '</td></tr>'; }).join('') + '</tbody></table>';
    chart.days = days;
    return '<div class="ch" dir="ltr"><svg viewBox="0 0 ' + W + ' ' + H + '" class="ch-svg" aria-hidden="false">' + grid +
      '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + (T + ph) + '" y2="' + (T + ph) + '" class="ch-base"/>' + bars + '</svg><div class="ch-tip" id="tip" hidden></div></div>' + table;
  }
  function niceStep(raw) {
    if (!raw || raw <= 0) return 100;
    var p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  }
  function wireChart() {
    var box = view.querySelector('.ch'); if (!box) return;
    var tip = document.getElementById('tip');
    tip.dir = NV.lang === 'ar' ? 'rtl' : 'ltr';
    var show = function (g) {
      var d = chart.days[+g.dataset.i]; tip.hidden = false; tip.textContent = '';
      var v = document.createElement('b'); v.textContent = NV.num(n(d.sales)) + ' ' + NV.L(NV.config.currency);
      var s = document.createElement('span'); s.textContent = NV.date(d.date) + ' · ' + t('a_ordersN', { n: d.orders });
      tip.appendChild(v); tip.appendChild(s);
      var hit = g.querySelector('.ch-hit').getBoundingClientRect(), bb = box.getBoundingClientRect();
      var left = hit.left - bb.left + hit.width / 2;
      tip.style.left = Math.min(Math.max(left, 70), bb.width - 70) + 'px';
      box.querySelectorAll('.ch-col').forEach(function (c) { c.classList.toggle('is-hover', c === g); });
    };
    var hide = function () { tip.hidden = true; box.querySelectorAll('.ch-col').forEach(function (c) { c.classList.remove('is-hover'); }); };
    box.addEventListener('pointerover', function (e) { var g = e.target.closest('.ch-col'); if (g) show(g); });
    box.addEventListener('pointerleave', hide);
    box.addEventListener('focusin', function (e) { var g = e.target.closest('.ch-col'); if (g) show(g); });
    box.addEventListener('focusout', hide);
  }

  // ======================================================================
  // Orders
  var STATUSES = ['new', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'];
  function vOrders(r) {
    setTitle('a_orders'); loading();
    var f = r.q;
    get('orders', { status: f.status, active: f.active, q: f.q, from: f.from, to: f.to, page: f.page }).then(function (res) {
      if (!res.ok) { view.innerHTML = fail(res); return; }
      var d = res.data, base = function (p) { return hashFor('orders', Object.assign({}, f, { page: p })); };
      var chip = function (key, label, params) {
        var on = key === 'all' ? !f.status && !f.active : key === 'active' ? f.active === '1' : f.status === key;
        return '<a class="chip-btn' + (on ? ' is-active' : '') + '" href="' + hashFor('orders', Object.assign({ q: f.q, from: f.from, to: f.to }, params)) + '"' + (on ? ' aria-current="true"' : '') + '>' + esc(label) + '</a>';
      };
      view.innerHTML = '<div class="adm-filters"><div class="tabs-chips">' + chip('all', t('a_all'), {}) + chip('active', t('a_activeOrders'), { active: 1 }) +
        STATUSES.map(function (s) { return chip(s, t('st_' + s), { status: s }); }).join('') + '</div>' +
        '<form class="adm-search" data-form="orders"><label class="sr-only" for="fq">' + t('a_searchOrders') + '</label><div class="adm-search__q">' + ic('search', 18) +
        '<input class="input" id="fq" name="q" type="search" placeholder="' + esc(t('a_searchOrders')) + '" value="' + esc(f.q || '') + '"></div>' +
        '<label class="adm-date"><span>' + t('a_from') + '</span><input class="input" type="date" name="from" value="' + esc(f.from || '') + '"></label>' +
        '<label class="adm-date"><span>' + t('a_to') + '</span><input class="input" type="date" name="to" value="' + esc(f.to || '') + '"></label>' +
        '<button type="submit" class="btn btn--primary">' + t('a_apply') + '</button>' +
        (f.q || f.from || f.to ? '<a class="btn btn--outline" href="' + hashFor('orders', { status: f.status, active: f.active }) + '">' + t('a_clear') + '</a>' : '') +
        '<a class="btn btn--outline adm-export" href="../api/admin.php?action=export&type=orders" download>' + ic('box', 16) + t('a_export') + '</a></form></div>' +
        '<section class="panel">' + (d.rows.length ? '<div class="adm-table-wrap"><table class="adm-table adm-table--rows"><thead><tr><th>' + t('orderNo') + '</th><th>' + t('a_customer') + '</th><th>' + t('city') + '</th><th>' + t('a_items') + '</th><th>' + t('total') + '</th><th>' + t('a_payment') + '</th><th>' + t('a_status') + '</th></tr></thead><tbody>' +
          d.rows.map(function (o) {
            return '<tr data-href="#/orders/' + o.id + '"><td><a class="lat strong" href="#/orders/' + o.id + '">' + esc(o.order_no) + '</a><small class="muted">' + esc(NV.date(o.created_at, true)) + '</small></td>' +
              '<td>' + esc(o.customer_name) + '<small class="muted lat"><bdi dir="ltr">' + esc(o.phone) + '</bdi></small></td><td>' + esc(city(o.city)) + '<small class="muted">' + esc(shipName(o.shipping_method)) + '</small></td>' +
              '<td class="lat">' + n(o.items) + '</td><td>' + money(o.total) + '</td><td>' + NV.pill(o.payment_status, 'ps_') + '<small class="muted">' + esc(payName(o.payment_method)) + '</small></td><td>' + NV.pill(o.status, 'st_') + '</td></tr>';
          }).join('') + '</tbody></table></div>' : empty('search', t('a_noResults'))) + '</section>' + pager(d, base);
    });
  }

  function eventText(ev) {
    if (ev.status === 'new' && !ev.admin) return t('a_created');
    return String(ev.status || '').split(',').map(function (s) {
      if (s === 'tracking') return t('a_ev_tracking');
      if (s === 'note') return t('a_ev_note');
      if (s.indexOf('payment:') === 0) return t('a_ev_payment', { s: t('ps_' + s.slice(8)) });
      return t('st_' + s);
    }).join(' · ');
  }

  function vOrder(r) {
    setTitle('a_orders', r.id); loading();
    get('order', { id: r.id }).then(function (res) {
      if (!res.ok) { view.innerHTML = fail(res); return; }
      var o = res.data.order, items = res.data.items, ev = res.data.events, cu = res.data.customer, locked = o.status === 'cancelled';
      var hasNew = ev.some(function (e) { return e.status === 'new' && !e.admin; });
      setTitle('a_orders', o.order_no);
      var info = function (label, value) { return '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>'; };
      var totals = '<div class="adm-totals"><div><span>' + t('subtotal') + '</span>' + money(o.subtotal) + '</div>' +
        (n(o.discount) ? '<div class="is-disc"><span>' + t('discount') + (o.coupon_code ? ' (<span class="lat">' + esc(o.coupon_code) + '</span>)' : '') + '</span><span>−' + money(o.discount) + '</span></div>' : '') +
        '<div><span>' + t('shipping') + ' · ' + esc(shipName(o.shipping_method)) + '</span><span>' + (o.shipping_fee === null ? t('shipTbc') : money(o.shipping_fee)) + '</span></div>' +
        '<div class="is-total"><span>' + t('total') + '</span>' + money(o.total) + '</div><small class="muted">' + t('vatLine', { v: money(o.vat) }) + '</small></div>';
      view.innerHTML = '<div class="adm-detail-head"><a class="link-arrow" href="#/orders">' + ic('back', 18, 'flip') + t('a_back') + '</a>' +
        '<div class="adm-detail-head__t"><h2 class="lat">' + esc(o.order_no) + '</h2>' + NV.pill(o.status, 'st_') + NV.pill(o.payment_status, 'ps_') + '</div>' +
        '<span class="muted">' + esc(NV.date(o.created_at, true)) + '</span><button type="button" class="btn btn--outline btn--sm" data-act="print">' + ic('rows', 16) + t('a_print') + '</button></div>' +
        '<div class="adm-detail">' +
        '<div class="adm-detail__main"><section class="panel adm-card"><h3>' + t('a_itemsTitle') + '</h3><div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>' + t('a_product') + '</th><th>' + t('a_unit') + '</th><th>' + t('a_qty') + '</th><th>' + t('a_lineTotal') + '</th></tr></thead><tbody>' +
        items.map(function (it) { return '<tr><td><span class="adm-prod">' + pImg(it.product_id) + '<span>' + esc(pName(it)) + '</span></span></td><td>' + money(it.unit_price) + '</td><td class="lat">×' + it.qty + '</td><td>' + money(it.line_total) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' + totals + '</section>' +
        '<section class="panel adm-card"><h3>' + t('a_contactInfo') + '</h3><dl class="adm-dl">' +
        info(t('fullName'), esc(o.customer_name)) +
        info(t('mobile'), '<a class="lat" dir="ltr" href="tel:' + esc(o.phone) + '">' + esc(o.phone) + '</a>') +
        info(t('email'), o.email ? '<a class="lat" dir="ltr" href="mailto:' + esc(o.email) + '">' + esc(o.email) + '</a>' : '—') +
        info(t('a_payMethod'), esc(payName(o.payment_method))) +
        info(t('a_delivery'), esc(city(o.city)) + ' · ' + esc(o.district) + '<br>' + esc(o.street)) +
        info(t('a_shipMethod'), esc(shipName(o.shipping_method))) +
        (o.notes ? info(t('a_notesFromCustomer'), '<span class="adm-note">' + esc(o.notes) + '</span>') : '') + '</dl>' +
        (cu ? '<a class="adm-cust-link" href="#/customers/' + cu.id + '">' + '<span class="avatar">' + esc(NV.initials(cu.name)) + '</span><span><b>' + esc(cu.name) + '</b><small>' + t('a_custOrders', { n: cu.orders }) + ' · ' + t('a_joined') + ' ' + esc(NV.date(cu.created_at)) + '</small></span>' + ic('arrow', 18, 'flip') + '</a>' : '') +
        '</section></div>' +
        '<div class="adm-detail__side"><section class="panel adm-card"><h3>' + t('a_manage') + '</h3>' +
        (locked ? '<div class="notice notice--demo">' + ic('info', 18) + '<span>' + t('a_orderCancelled') + '</span></div>' : '') +
        '<form data-form="order" data-id="' + o.id + '" data-was="' + esc(o.status) + '" novalidate class="adm-form">' +
        NV.field('o-status', t('a_orderStatus'), '<select class="input" id="o-status" name="status"' + (locked ? ' disabled' : '') + '>' + STATUSES.map(function (s) { return '<option value="' + s + '"' + (s === o.status ? ' selected' : '') + '>' + t('st_' + s) + '</option>'; }).join('') + '</select>') +
        NV.field('o-pay', t('a_payStatus'), '<select class="input" id="o-pay" name="payment_status">' + ['pending', 'paid', 'refunded'].map(function (s) { return '<option value="' + s + '"' + (s === o.payment_status ? ' selected' : '') + '>' + t('ps_' + s) + '</option>'; }).join('') + '</select>') +
        NV.field('o-track', t('a_trackingNo'), '<input class="input lat" id="o-track" name="tracking_no" dir="ltr" maxlength="60" value="' + esc(o.tracking_no || '') + '">') +
        NV.field('o-note', t('a_note'), '<textarea class="input" id="o-note" name="note" rows="2" maxlength="500"></textarea>', '', t('a_noteHint')) +
        '<div class="notice notice--danger" id="cancel-warn" hidden>' + ic('info', 18) + '<span>' + t('a_cancelWarn') + '</span></div>' +
        '<button type="submit" class="btn btn--primary btn--block" id="o-save">' + ic('check', 18) + '<span>' + t('a_save') + '</span></button><p class="msg" role="status"></p></form></section>' +
        '<section class="panel adm-card"><h3>' + t('a_history') + '</h3><ol class="adm-timeline">' +
        ev.slice().reverse().map(function (e) {
          return '<li><b>' + esc(eventText(e)) + '</b>' + (e.note ? '<p>' + esc(e.note) + '</p>' : '') + '<small class="muted">' + esc(NV.date(e.created_at, true)) + (e.admin ? ' · ' + esc(t('a_by', { n: e.admin })) : '') + '</small></li>';
        }).join('') + (hasNew ? '' : '<li><b>' + t('a_created') + '</b><small class="muted">' + esc(NV.date(o.created_at, true)) + '</small></li>') + '</ol></section></div></div>';
      printable(o, items);
    });
  }

  function printable(o, items) {
    var c = NV.config.contact;
    document.getElementById('print').innerHTML = '<div class="inv"><header class="inv__head"><div class="inv__brand"><img src="../assets/img/logo-mark.png" alt="" width="54" height="54"><span><b>ناتو فيتا</b><small>NATU VITA</small></span></div>' +
      '<div class="inv__meta"><h1>' + t('a_printTitle') + '</h1><p class="lat">' + esc(o.order_no) + '</p><p>' + esc(NV.date(o.created_at, true)) + '</p></div></header>' +
      '<div class="inv__cols"><div><h2>' + t('a_contactInfo') + '</h2><p>' + esc(o.customer_name) + '</p><p dir="ltr" class="lat">' + esc(o.phone) + '</p>' + (o.email ? '<p dir="ltr" class="lat">' + esc(o.email) + '</p>' : '') + '</div>' +
      '<div><h2>' + t('a_delivery') + '</h2><p>' + esc(city(o.city)) + ' · ' + esc(o.district) + '</p><p>' + esc(o.street) + '</p><p>' + esc(shipName(o.shipping_method)) + '</p></div>' +
      '<div><h2>' + t('a_payment') + '</h2><p>' + esc(payName(o.payment_method)) + '</p><p>' + esc(t('ps_' + o.payment_status)) + '</p>' + (o.tracking_no ? '<p class="lat">' + esc(o.tracking_no) + '</p>' : '') + '</div></div>' +
      '<table class="inv__table"><thead><tr><th>' + t('a_product') + '</th><th>' + t('a_unit') + '</th><th>' + t('a_qty') + '</th><th>' + t('a_lineTotal') + '</th></tr></thead><tbody>' +
      items.map(function (it) { return '<tr><td>' + esc(pName(it)) + '</td><td>' + money(it.unit_price) + '</td><td class="lat">' + it.qty + '</td><td>' + money(it.line_total) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<div class="inv__totals"><p><span>' + t('subtotal') + '</span>' + money(o.subtotal) + '</p>' + (n(o.discount) ? '<p><span>' + t('discount') + '</span><span>−' + money(o.discount) + '</span></p>' : '') +
      '<p><span>' + t('shipping') + '</span><span>' + (o.shipping_fee === null ? t('shipTbc') : money(o.shipping_fee)) + '</span></p><p class="is-total"><span>' + t('total') + '</span>' + money(o.total) + '</p>' +
      '<p class="muted">' + t('a_vatIncluded', { v: NV.num(n(o.vat)) + ' ' + NV.L(NV.config.currency) }) + '</p></div>' +
      (o.notes ? '<p class="inv__notes"><b>' + t('a_notesFromCustomer') + ':</b> ' + esc(o.notes) + '</p>' : '') +
      '<footer class="inv__foot"><p>' + t('a_printThanks') + '</p><p>' + t('cr') + ': ' + esc(c.cr) + ' · ' + t('vatNo') + ': ' + esc(c.vat) + ' · ' + esc(c.phone) + ' · ' + esc(c.email) + '</p></footer></div>';
  }

  // ======================================================================
  // Customers
  function vCustomers(r) {
    setTitle('a_customers'); loading();
    var f = r.q;
    get('customers', { q: f.q, page: f.page }).then(function (res) {
      if (!res.ok) { view.innerHTML = fail(res); return; }
      var d = res.data;
      view.innerHTML = '<div class="adm-filters"><form class="adm-search" data-form="customers"><label class="sr-only" for="fq">' + t('a_searchCustomers') + '</label><div class="adm-search__q">' + ic('search', 18) +
        '<input class="input" id="fq" name="q" type="search" placeholder="' + esc(t('a_searchCustomers')) + '" value="' + esc(f.q || '') + '"></div><button type="submit" class="btn btn--primary">' + t('a_apply') + '</button>' +
        (f.q ? '<a class="btn btn--outline" href="#/customers">' + t('a_clear') + '</a>' : '') +
        '<a class="btn btn--outline adm-export" href="../api/admin.php?action=export&type=customers" download>' + ic('box', 16) + t('a_export') + '</a></form></div>' +
        '<section class="panel">' + (d.rows.length ? '<div class="adm-table-wrap"><table class="adm-table adm-table--rows"><thead><tr><th>' + t('a_customer') + '</th><th>' + t('mobile') + '</th><th>' + t('city') + '</th><th>' + t('a_orders') + '</th><th>' + t('a_spent') + '</th><th>' + t('a_lastOrder') + '</th><th>' + t('a_status') + '</th></tr></thead><tbody>' +
          d.rows.map(function (u) {
            return '<tr data-href="#/customers/' + u.id + '"><td><span class="adm-who"><span class="avatar">' + esc(NV.initials(u.name)) + '</span><span><a class="strong" href="#/customers/' + u.id + '">' + esc(u.name) + '</a><small class="muted lat"><bdi dir="ltr">' + esc(u.email) + '</bdi></small></span></span></td>' +
              '<td class="lat" dir="ltr">' + esc(u.phone) + '</td><td>' + esc(city(u.city)) + '</td><td class="lat">' + n(u.orders) + '</td><td>' + money(u.spent) + '</td><td>' + (u.last_order ? esc(NV.date(u.last_order)) : '—') + '<small class="muted">' + t('a_joined') + ' ' + esc(NV.date(u.created_at)) + '</small></td>' +
              '<td><span class="pill pill--' + (n(u.is_active) ? 'ok' : 'bad') + '">' + t(n(u.is_active) ? 'a_accActive' : 'a_accDisabled') + '</span></td></tr>';
          }).join('') + '</tbody></table></div>' : empty('user', t('a_noResults'))) + '</section>' + pager(d, function (p) { return hashFor('customers', { q: f.q, page: p }); });
    });
  }

  function vCustomer(r) {
    setTitle('a_customers'); loading();
    get('customer', { id: r.id }).then(function (res) {
      if (!res.ok) { view.innerHTML = fail(res); return; }
      var u = res.data.customer, os = res.data.orders, ts = res.data.tickets, active = n(u.is_active) === 1;
      setTitle('a_customers', u.name);
      var spent = os.filter(function (o) { return o.status !== 'cancelled'; }).reduce(function (a, o) { return a + n(o.total); }, 0);
      view.innerHTML = '<div class="adm-detail-head"><a class="link-arrow" href="#/customers">' + ic('back', 18, 'flip') + t('a_back') + '</a></div>' +
        '<div class="adm-detail"><div class="adm-detail__side adm-detail__side--first"><section class="panel adm-card adm-profile"><span class="avatar avatar--lg">' + esc(NV.initials(u.name)) + '</span>' +
        '<h2>' + esc(u.name) + '</h2><span class="pill pill--' + (active ? 'ok' : 'bad') + '">' + t(active ? 'a_accActive' : 'a_accDisabled') + '</span>' +
        '<dl class="adm-dl"><div><dt>' + t('email') + '</dt><dd><a class="lat" dir="ltr" href="mailto:' + esc(u.email) + '">' + esc(u.email) + '</a></dd></div>' +
        '<div><dt>' + t('mobile') + '</dt><dd><a class="lat" dir="ltr" href="tel:' + esc(u.phone) + '">' + esc(u.phone) + '</a></dd></div>' +
        '<div><dt>' + t('a_address') + '</dt><dd>' + (u.city || u.district || u.street ? esc([city(u.city), u.district, u.street].filter(function (x) { return x && x !== '—'; }).join(' · ')) : '—') + '</dd></div>' +
        '<div><dt>' + t('a_marketing') + '</dt><dd>' + t(n(u.marketing_opt_in) ? 'a_yes' : 'a_no') + '</dd></div>' +
        '<div><dt>' + t('a_joined') + '</dt><dd>' + esc(NV.date(u.created_at)) + '</dd></div><div><dt>' + t('a_lastLogin') + '</dt><dd>' + (u.last_login_at ? esc(NV.date(u.last_login_at, true)) : '—') + '</dd></div>' +
        '<div><dt>' + t('a_spent') + '</dt><dd>' + money(spent) + '</dd></div></dl>' +
        '<div class="adm-confirm" id="acc-zone">' + (active ? '<button type="button" class="btn btn--outline btn--block btn--danger" data-act="cust-ask">' + ic('lock', 16) + t('a_disable') + '</button>'
          : '<button type="button" class="btn btn--primary btn--block" data-act="cust-active" data-id="' + u.id + '" data-on="1">' + ic('check', 16) + t('a_enable') + '</button>') + '</div>' +
        '<div class="adm-confirm" id="acc-ask" hidden><div class="notice notice--danger">' + ic('info', 18) + '<span>' + t('a_disableWarn') + '</span></div>' +
        '<div class="adm-confirm__btns"><button type="button" class="btn btn--danger-solid" data-act="cust-active" data-id="' + u.id + '" data-on="0">' + t('a_confirmDisable') + '</button>' +
        '<button type="button" class="btn btn--outline" data-act="cust-keep">' + t('a_cancel') + '</button></div></div></section></div>' +
        '<div class="adm-detail__main"><section class="panel adm-card"><h3>' + t('a_orders') + ' <span class="muted lat">(' + os.length + ')</span></h3>' +
        (os.length ? '<div class="adm-table-wrap"><table class="adm-table adm-table--rows"><thead><tr><th>' + t('orderNo') + '</th><th>' + t('date') + '</th><th>' + t('total') + '</th><th>' + t('a_status') + '</th></tr></thead><tbody>' +
          os.map(function (o) { return '<tr data-href="#/orders/' + o.id + '"><td><a class="lat strong" href="#/orders/' + o.id + '">' + esc(o.order_no) + '</a></td><td>' + esc(NV.date(o.created_at, true)) + '</td><td>' + money(o.total) + '</td><td>' + NV.pill(o.status, 'st_') + '</td></tr>'; }).join('') +
          '</tbody></table></div>' : empty('box', t('a_noOrdersYet'))) + '</section>' +
        '<section class="panel adm-card"><h3>' + t('a_tickets') + ' <span class="muted lat">(' + ts.length + ')</span></h3>' +
        (ts.length ? '<ul class="adm-list adm-list--links">' + ts.map(function (k) { return '<li><a href="#/tickets/' + k.id + '"><span class="lat strong">' + esc(k.ticket_no) + '</span><span>' + esc(k.subject) + '</span>' + NV.pill(k.status, 'ts_') + '</a></li>'; }).join('') + '</ul>'
          : empty('chat', t('a_noTicketsYet'))) + '</section></div></div>';
    });
  }

  // ======================================================================
  // Products & stock
  var productRows = [], productAlert = 10;
  function vProducts(r) {
    setTitle('a_products'); loading();
    get('products').then(function (res) {
      if (!res.ok) { view.innerHTML = fail(res); return; }
      productRows = res.data.rows;
      var alert = productAlert = res.data.lowStockAlert, low = r.q.low === '1';
      view.innerHTML = '<div class="adm-filters"><div class="adm-search"><div class="adm-search__q">' + ic('search', 18) + '<label class="sr-only" for="pq">' + t('a_searchProducts') + '</label>' +
        '<input class="input" id="pq" type="search" placeholder="' + esc(t('a_searchProducts')) + '" data-filter="products"></div>' +
        '<label class="check adm-check"><input type="checkbox" id="plow"' + (low ? ' checked' : '') + ' data-filter="products"><span>' + t('a_lowOnly') + '</span></label></div>' +
        '<p class="adm-hint">' + ic('info', 16) + esc(t('a_productsNote')) + '</p></div>' +
        '<section class="panel"><div class="adm-table-wrap"><table class="adm-table adm-table--products"><thead><tr><th>' + t('a_product') + '</th><th>' + t('a_price') + '</th><th>' + t('a_was') + '</th><th>' + t('a_stock') + '</th><th>' + t('a_visible') + '</th><th>' + t('a_sold') + '</th><th><span class="sr-only">' + t('a_save') + '</span></th></tr></thead><tbody>' +
        productRows.map(function (p) {
          var st = n(p.stock), lowCls = st === 0 ? ' is-out' : st <= alert ? ' is-low' : '';
          return '<tr data-pid="' + esc(p.id) + '" data-low="' + (st <= alert ? 1 : 0) + '" data-text="' + esc((p.name_ar + ' ' + p.name_en + ' ' + p.brand).toLowerCase()) + '">' +
            '<td><span class="adm-prod">' + pImg(p.id) + '<span><b>' + esc(pName(p)) + '</b><small class="muted lat"><bdi dir="ltr">' + esc(p.brand) + '</bdi></small></span></span></td>' +
            '<td><label class="sr-only" for="pr-' + esc(p.id) + '">' + t('a_price') + '</label><input class="input input--num" id="pr-' + esc(p.id) + '" name="price" type="number" min="0.01" step="0.01" inputmode="decimal" value="' + n(p.price) + '"></td>' +
            '<td><label class="sr-only" for="pw-' + esc(p.id) + '">' + t('a_was') + '</label><input class="input input--num" id="pw-' + esc(p.id) + '" name="was" type="number" min="0" step="0.01" inputmode="decimal" placeholder="—" title="' + esc(t('a_wasHint')) + '" value="' + (p.was_price === null ? '' : n(p.was_price)) + '"></td>' +
            '<td><label class="sr-only" for="ps-' + esc(p.id) + '">' + t('a_stock') + '</label><input class="input input--num' + lowCls + '" id="ps-' + esc(p.id) + '" name="stock" type="number" min="0" step="1" inputmode="numeric" value="' + st + '"></td>' +
            '<td><label class="switch"><input type="checkbox" name="active"' + (n(p.is_active) ? ' checked' : '') + '><span class="switch__ui" aria-hidden="true"></span><span class="sr-only">' + t('a_visible') + '</span></label></td>' +
            '<td class="lat">' + n(p.sold) + '</td>' +
            '<td><button type="button" class="btn btn--primary btn--sm" data-act="product-save" disabled>' + t('a_save') + '</button><span class="err" aria-live="polite"></span></td></tr>';
        }).join('') + '</tbody></table></div></section>';
      filterProducts();
    });
  }
  function filterProducts() {
    var qv = (document.getElementById('pq') || {}).value || '', low = (document.getElementById('plow') || {}).checked;
    view.querySelectorAll('tr[data-pid]').forEach(function (tr) {
      tr.hidden = (qv && tr.dataset.text.indexOf(qv.trim().toLowerCase()) === -1) || (low && tr.dataset.low !== '1');
    });
  }

  // ======================================================================
  // Discount codes
  function vCoupons(r) {
    setTitle('a_coupons'); loading();
    get('coupons').then(function (res) {
      if (!res.ok) { view.innerHTML = fail(res); return; }
      var rows = res.data.rows, edit = r.q.edit ? rows.find(function (c) { return String(c.id) === r.q.edit; }) : null;
      var today = new Date().toISOString().slice(0, 10);
      view.innerHTML = '<div class="adm-detail adm-detail--coupons"><div class="adm-detail__main"><section class="panel">' +
        (rows.length ? '<div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>' + t('a_code') + '</th><th>' + t('a_value') + '</th><th>' + t('a_expires') + '</th><th>' + t('a_used') + '</th><th>' + t('a_status') + '</th><th><span class="sr-only">' + t('a_edit') + '</span></th></tr></thead><tbody>' +
          rows.map(function (c) {
            var expired = c.expires_on && c.expires_on < today, on = n(c.is_active) && !expired;
            return '<tr' + (edit && edit.id === c.id ? ' class="is-editing"' : '') + '><td><b class="lat coupon-code">' + esc(c.code) + '</b></td><td>' + (c.type === 'percent' ? '<b class="lat">' + NV.num(n(c.value)) + '%</b>' : money(c.value)) + '</td>' +
              '<td>' + (c.expires_on ? esc(NV.date(c.expires_on)) : '<span class="muted">' + t('a_noExpiry') + '</span>') + '</td><td class="lat">' + n(c.times_used) + '</td>' +
              '<td><span class="pill pill--' + (on ? 'ok' : expired ? 'bad' : 'mute') + '">' + t(on ? 'a_activeOpt' : expired ? 'a_expired' : 'a_hidden') + '</span></td>' +
              '<td class="adm-row-actions"><a class="btn btn--outline btn--sm" href="#/coupons?edit=' + c.id + '">' + ic('edit', 15) + t('a_edit') + '</a>' +
              '<button type="button" class="btn btn--outline btn--sm btn--danger" data-act="coupon-ask" data-id="' + c.id + '" data-code="' + esc(c.code) + '">' + ic('trash', 15) + t('a_delete') + '</button></td></tr>';
          }).join('') + '</tbody></table></div>' : empty('gift', t('a_noCoupons'))) + '</section></div>' +
        '<div class="adm-detail__side"><section class="panel adm-card"><h3>' + (edit ? esc(t('a_editCoupon', { c: edit.code })) : t('a_newCoupon')) + '</h3>' +
        '<form data-form="coupon" data-id="' + (edit ? edit.id : '') + '" class="adm-form" novalidate>' +
        NV.field('c-code', t('a_code'), '<input class="input lat" id="c-code" name="code" dir="ltr" maxlength="40" autocomplete="off" required placeholder="WELCOME10" value="' + esc(edit ? edit.code : '') + '" style="text-transform:uppercase">') +
        NV.field('c-type', t('a_type'), '<select class="input" id="c-type" name="type"><option value="percent"' + (edit && edit.type === 'fixed' ? '' : ' selected') + '>' + t('a_percent') + '</option><option value="fixed"' + (edit && edit.type === 'fixed' ? ' selected' : '') + '>' + t('a_fixed') + '</option></select>') +
        NV.field('c-value', t('a_value'), '<input class="input lat" id="c-value" name="value" type="number" min="0.01" step="0.01" required value="' + (edit ? n(edit.value) : '') + '">') +
        NV.field('c-exp', t('a_expires'), '<input class="input" id="c-exp" name="expires_on" type="date" value="' + esc(edit && edit.expires_on ? edit.expires_on : '') + '">') +
        '<label class="check"><input type="checkbox" name="active"' + (!edit || n(edit.is_active) ? ' checked' : '') + '><span>' + t('a_activeOpt') + '</span></label>' +
        '<button type="submit" class="btn btn--primary btn--block">' + ic('check', 18) + t('a_save') + '</button>' +
        (edit ? '<a class="btn btn--outline btn--block" href="#/coupons">' + t('a_cancel') + '</a>' : '') + '<p class="msg" role="status"></p></form></section></div></div>';
    });
  }

  // ======================================================================
  // Support tickets
  var TSTAT = ['open', 'pending', 'resolved', 'closed'];
  function vTickets(r) {
    setTitle('a_tickets'); loading();
    var f = r.q;
    get('tickets', { status: f.status, q: f.q, page: f.page }).then(function (res) {
      if (!res.ok) { view.innerHTML = fail(res); return; }
      var d = res.data;
      var chip = function (key, label) { var on = (key === 'all' && !f.status) || f.status === key; return '<a class="chip-btn' + (on ? ' is-active' : '') + '" href="' + hashFor('tickets', { q: f.q, status: key === 'all' ? '' : key }) + '">' + esc(label) + '</a>'; };
      view.innerHTML = '<div class="adm-filters"><div class="tabs-chips">' + chip('all', t('a_all')) + TSTAT.map(function (s) { return chip(s, t('ts_' + s)); }).join('') + '</div>' +
        '<form class="adm-search" data-form="tickets"><label class="sr-only" for="fq">' + t('a_searchTickets') + '</label><div class="adm-search__q">' + ic('search', 18) +
        '<input class="input" id="fq" name="q" type="search" placeholder="' + esc(t('a_searchTickets')) + '" value="' + esc(f.q || '') + '"></div><button type="submit" class="btn btn--primary">' + t('a_apply') + '</button>' +
        (f.q ? '<a class="btn btn--outline" href="' + hashFor('tickets', { status: f.status }) + '">' + t('a_clear') + '</a>' : '') + '</form></div>' +
        '<section class="panel">' + (d.rows.length ? '<ul class="adm-tickets">' + d.rows.map(function (k) {
          var waiting = k.last_author === 'customer' && (k.status === 'open' || k.status === 'pending');
          return '<li><a href="#/tickets/' + k.id + '"' + (waiting ? ' class="is-waiting"' : '') + '><span class="adm-tickets__dot" aria-hidden="true"></span>' +
            '<span class="adm-tickets__main"><span class="adm-tickets__top"><b class="lat">' + esc(k.ticket_no) + '</b>' + NV.pill(k.status, 'ts_') + (waiting ? '<span class="pill pill--warn">' + t('a_awaiting') + '</span>' : '') + '</span>' +
            '<span class="adm-tickets__subj">' + esc(k.subject) + '</span><small class="muted">' + esc(k.name) + ' · <span dir="ltr">' + esc(k.email) + '</span> · ' + esc(t('tp_' + k.topic)) + (k.order_no ? ' · <span class="lat">' + esc(k.order_no) + '</span>' : '') + '</small></span>' +
            '<span class="adm-tickets__date muted">' + esc(NV.date(k.updated_at, true)) + '</span></a></li>';
        }).join('') + '</ul>' : empty('chat', t('a_noResults'))) + '</section>' + pager(d, function (p) { return hashFor('tickets', { status: f.status, q: f.q, page: p }); });
    });
  }

  function vTicket(r) {
    setTitle('a_tickets'); loading();
    get('ticket', { id: r.id }).then(function (res) {
      if (!res.ok) { view.innerHTML = fail(res); return; }
      var k = res.data.ticket, ms = res.data.messages;
      setTitle('a_tickets', k.ticket_no);
      view.innerHTML = '<div class="adm-detail-head"><a class="link-arrow" href="#/tickets">' + ic('back', 18, 'flip') + t('a_back') + '</a>' +
        '<div class="adm-detail-head__t"><h2><span class="lat">' + esc(k.ticket_no) + '</span> · ' + esc(k.subject) + '</h2>' + NV.pill(k.status, 'ts_') + '</div></div>' +
        '<div class="adm-detail"><div class="adm-detail__main"><section class="panel adm-card"><div class="thread thread--adm">' + ms.map(function (m) {
          var team = m.author === 'admin';
          return '<div class="bubble' + (team ? ' bubble--team' : '') + '"><span class="bubble__who">' + (team ? esc(t('a_teamSays') + (m.admin ? ' · ' + m.admin : '')) : esc(k.name)) + ' · ' + esc(NV.date(m.created_at, true)) + '</span><p>' + esc(m.body) + '</p></div>';
        }).join('') + '</div></section>' +
        '<section class="panel adm-card"><h3>' + t('a_replyTitle') + '</h3><form data-form="reply" data-id="' + k.id + '" class="adm-form" novalidate>' +
        NV.field('t-msg', t('message'), '<textarea class="input" id="t-msg" name="message" rows="4" maxlength="4000" required></textarea>', '', t('a_replyHint')) +
        '<div class="adm-reply-row">' + NV.field('t-after', t('a_afterReply'), '<select class="input" id="t-after" name="status">' + ['pending', 'resolved', 'closed', 'open'].map(function (s) { return '<option value="' + s + '">' + t('ts_' + s) + '</option>'; }).join('') + '</select>') +
        '<button type="submit" class="btn btn--primary">' + ic('chat', 18) + t('a_sendReply') + '</button></div><p class="msg" role="status"></p></form></section></div>' +
        '<div class="adm-detail__side"><section class="panel adm-card"><h3>' + t('a_customer') + '</h3><dl class="adm-dl">' +
        '<div><dt>' + t('fullName') + '</dt><dd>' + esc(k.name) + (k.user_id ? '' : ' <span class="pill pill--mute">' + t('a_guest') + '</span>') + '</dd></div>' +
        '<div><dt>' + t('email') + '</dt><dd><a class="lat" dir="ltr" href="mailto:' + esc(k.email) + '?subject=' + encodeURIComponent(k.ticket_no + ' · ' + k.subject) + '">' + esc(k.email) + '</a></dd></div>' +
        (k.phone ? '<div><dt>' + t('mobile') + '</dt><dd><a class="lat" dir="ltr" href="tel:' + esc(k.phone) + '">' + esc(k.phone) + '</a></dd></div>' : '') +
        '<div><dt>' + t('a_topic') + '</dt><dd>' + esc(t('tp_' + k.topic)) + '</dd></div>' +
        (k.order_no ? '<div><dt>' + t('a_order') + '</dt><dd><a class="lat strong" href="#/orders/' + encodeURIComponent(k.order_no) + '">' + esc(k.order_no) + '</a></dd></div>' : '') +
        '<div><dt>' + t('date') + '</dt><dd>' + esc(NV.date(k.created_at, true)) + '</dd></div></dl>' +
        (k.user_id ? '<a class="btn btn--outline btn--block" href="#/customers/' + k.user_id + '">' + ic('user', 16) + t('a_openCustomer') + '</a>' : '') + '</section>' +
        '<section class="panel adm-card"><h3>' + t('a_status') + '</h3><div class="adm-status-btns">' +
        (k.status !== 'resolved' ? '<button type="button" class="btn btn--outline btn--block" data-act="ticket-status" data-id="' + k.id + '" data-s="resolved">' + ic('check', 16) + t('a_markResolved') + '</button>' : '') +
        (k.status !== 'closed' ? '<button type="button" class="btn btn--outline btn--block" data-act="ticket-status" data-id="' + k.id + '" data-s="closed">' + ic('x', 16) + t('a_closeTicket') + '</button>' : '') +
        (k.status === 'resolved' || k.status === 'closed' ? '<button type="button" class="btn btn--outline btn--block" data-act="ticket-status" data-id="' + k.id + '" data-s="open">' + ic('refresh', 16) + t('a_reopen') + '</button>' : '') +
        '</div></section></div></div>';
      var th = view.querySelector('.thread'); if (th) th.scrollTop = th.scrollHeight;
    });
  }

  // ======================================================================
  // Settings
  function vSettings() {
    setTitle('a_settings'); loading();
    Promise.all([get('settings'), get('admins'), get('newsletter')]).then(function (all) {
      var bad = all.find(function (x) { return !x.ok; }); if (bad) { view.innerHTML = fail(bad); return; }
      var s = all[0].data.settings, admins = all[1].data.rows, subs = all[2].data.rows;
      var exp = function (type, label) { return '<a class="adm-export-card" href="../api/admin.php?action=export&type=' + type + '" download>' + ic('box', 22) + '<span><b>' + label + '</b><small>CSV · UTF-8</small></span>' + ic('arrow', 16, 'flip') + '</a>'; };
      view.innerHTML = '<div class="adm-2col">' +
        '<section class="panel adm-card"><h3>' + t('a_shipping') + '</h3><form data-form="settings" class="adm-form" novalidate>' +
        NV.field('s-same', t('a_sameFee'), '<input class="input lat" id="s-same" name="ship_sameday_fee" type="number" min="0" step="0.01" placeholder="—" value="' + esc(s.ship_sameday_fee || '') + '">', '', t('a_shipHint')) +
        NV.field('s-std', t('a_stdFee'), '<input class="input lat" id="s-std" name="ship_standard_fee" type="number" min="0" step="0.01" placeholder="—" value="' + esc(s.ship_standard_fee || '') + '">') +
        NV.field('s-low', t('a_lowAlert'), '<input class="input lat" id="s-low" name="low_stock_alert" type="number" min="0" max="1000" step="1" value="' + esc(s.low_stock_alert || '10') + '">') +
        '<button type="submit" class="btn btn--primary">' + ic('check', 18) + t('a_save') + '</button><p class="msg" role="status"></p></form></section>' +
        '<section class="panel adm-card"><h3>' + t('a_exports') + '</h3><p class="muted adm-sub">' + t('a_exportsHint') + '</p><div class="adm-exports">' +
        exp('orders', t('a_exp_orders')) + exp('customers', t('a_exp_customers')) + exp('newsletter', t('a_exp_news')) + '</div></section>' +
        '<section class="panel adm-card"><h3>' + t('a_admins') + '</h3><ul class="adm-list">' + admins.map(function (a) {
          return '<li><span class="avatar">' + esc(NV.initials(a.name)) + '</span><span class="adm-list__grow"><b>' + esc(a.name) + '</b><small class="muted lat"><bdi dir="ltr">' + esc(a.email) + '</bdi></small></span><small class="muted">' + t('a_lastLogin') + ': ' + (a.last_login_at ? esc(NV.date(a.last_login_at)) : '—') + '</small></li>';
        }).join('') + '</ul><details class="adm-add"><summary>' + ic('plus', 18) + t('a_addAdmin') + '</summary><form data-form="admin" class="adm-form" novalidate autocomplete="off">' +
        NV.field('n-name', t('fullName'), '<input class="input" id="n-name" name="name" required>') +
        NV.field('n-email', t('email'), '<input class="input" id="n-email" name="email" type="email" dir="ltr" required autocomplete="off">') +
        NV.field('n-phone', t('mobile'), '<input class="input lat" id="n-phone" name="phone" type="tel" dir="ltr" placeholder="05xxxxxxxx" required>') +
        NV.field('n-pass', t('password'), NV.pwInput('n-pass', 'new-password', 'n-pass-hint n-pass-err'), '', t('pwHint')) +
        '<button type="submit" class="btn btn--primary">' + ic('plus', 18) + t('a_addAdminBtn') + '</button><p class="msg" role="status"></p></form></details></section>' +
        '<section class="panel adm-card"><div class="adm-card__head"><h3>' + t('a_newsletter') + '</h3><span class="pill">' + t('a_subscribers', { n: subs.length }) + '</span></div>' +
        (subs.length ? '<ul class="adm-list adm-list--compact">' + subs.slice(0, 12).map(function (x) { return '<li><span class="lat adm-list__grow"><bdi dir="ltr">' + esc(x.email) + '</bdi></span><small class="muted">' + esc(NV.date(x.created_at)) + '</small></li>'; }).join('') + '</ul>' +
          (subs.length > 12 ? '<p class="muted adm-sub">+' + (subs.length - 12) + ' · <a href="../api/admin.php?action=export&type=newsletter" download>' + t('a_export') + '</a></p>' : '') : empty('mail', t('a_noSubscribers'))) + '</section></div>';
    });
  }

  // ======================================================================
  // Actions
  function done(form, ok, text) {
    var m = form && form.querySelector('.msg');
    if (m) { m.className = 'msg ' + (ok ? 'msg--ok' : 'msg--bad'); m.textContent = text; }
    if (ok) NV.toast(text);
  }
  function fieldErrs(form, res, alias) {
    var fl = res.data.fields || {}, mapped = {};
    Object.keys(fl).forEach(function (k) { mapped[k] = errKey(fl[k]); });
    if (!NV.showErrors(form, mapped, alias)) done(form, false, Object.keys(mapped).length ? t(mapped[Object.keys(mapped)[0]]) : NV.errText(res));
  }

  function onSubmit(e) {
    var f = e.target, kind = f.dataset.form; if (!kind) return;
    e.preventDefault();
    var el = f.elements, btn = f.querySelector('button[type="submit"]'), r = route();
    if (kind === 'orders' || kind === 'customers' || kind === 'tickets') {
      var params = { q: el.q.value.trim() };
      if (kind === 'orders') { params.status = r.q.status; params.active = r.q.active; params.from = el.from.value; params.to = el.to.value; }
      if (kind === 'tickets') params.status = r.q.status;
      location.hash = hashFor(kind, params); return;
    }
    NV.clearErrors(f);
    var then = function (res, okText, after) {
      NV.busy(btn, false);
      if (res.ok) { done(f, true, okText); if (after) after(); }
      else if (res.data.fields) fieldErrs(f, res);
      else done(f, false, res.data.error === 'order_cancelled' ? t('a_order_cancelled') : NV.errText(res));
    };
    if (kind === 'order') {
      NV.busy(btn, true);
      post('order_update', { id: +f.dataset.id, status: el.status.value, payment_status: el.payment_status.value, tracking_no: el.tracking_no.value.trim(), note: el.note.value.trim() })
        .then(function (res) { then(res, t('a_saved'), function () { badges(); render(false); }); });
    } else if (kind === 'coupon') {
      var code = el.code.value.trim().toUpperCase(), val = el.value.value;
      if (!/^[A-Z0-9_-]{3,40}$/.test(code) || !(+val > 0) || (el.type.value === 'percent' && +val > 90)) { NV.setErr('c-code', 'a_err_coupon_rules'); el.code.focus(); return; }
      NV.busy(btn, true);
      post('coupon_save', { id: f.dataset.id ? +f.dataset.id : 0, code: code, type: el.type.value, value: val, expires_on: el.expires_on.value, active: el.active.checked })
        .then(function (res) {
          if (!res.ok && res.data.fields && res.data.fields.code) { NV.busy(btn, false); NV.setErr('c-code', errKey(res.data.fields.code)); el.code.focus(); return; }
          then(res, t('a_saved'), function () { location.hash = '#/coupons'; render(false); });
        });
    } else if (kind === 'reply') {
      if (el.message.value.trim().length < 2) { NV.setErr('t-msg', 'err_message'); el.message.focus(); return; }
      NV.busy(btn, true);
      post('ticket_reply', { id: +f.dataset.id, message: el.message.value.trim(), status: el.status.value })
        .then(function (res) { if (!res.ok && res.data.fields) { NV.busy(btn, false); NV.setErr('t-msg', 'err_message'); return; } then(res, t('a_saved'), function () { badges(); render(false); }); });
    } else if (kind === 'settings') {
      NV.busy(btn, true);
      post('settings_save', { ship_sameday_fee: el.ship_sameday_fee.value, ship_standard_fee: el.ship_standard_fee.value, low_stock_alert: el.low_stock_alert.value })
        .then(function (res) { if (!res.ok && res.data.fields) { NV.busy(btn, false); done(f, false, t('a_err_number')); return; } then(res, t('a_saved'), badges); });
    } else if (kind === 'admin') {
      var ok = [NV.setErr('n-name', el.name.value.trim().length < 3 ? 'err_name' : null), NV.setErr('n-email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.email.value.trim()) ? null : 'err_email'),
        NV.setErr('n-phone', NV.normMobile(el.phone.value) ? null : 'err_mobile'), NV.setErr('n-pass', NV.strongPw(el['n-pass'].value) ? null : 'err_password')];
      if (!ok.every(Boolean)) { f.querySelector('[aria-invalid="true"]').focus(); return; }
      NV.busy(btn, true);
      post('admin_create', { name: el.name.value.trim(), email: el.email.value.trim(), phone: el.phone.value.trim(), password: el['n-pass'].value })
        .then(function (res) {
          if (!res.ok && res.data.fields) { NV.busy(btn, false); NV.showErrors(f, res.data.fields, { name: 'n-name', email: 'n-email', phone: 'n-phone', password: 'n-pass' }); return; }
          then(res, t('a_adminAdded'), function () { render(false); });
        });
    }
  }

  function onInput(e) {
    var tr = e.target.closest('tr[data-pid]');
    if (tr) { tr.querySelector('[data-act="product-save"]').disabled = false; tr.classList.remove('is-bad'); tr.querySelector('.err').textContent = ''; }
    if (e.target.dataset.filter === 'products') filterProducts();
    var box = e.target.closest('.f.is-bad'); if (box) NV.setErr(box.id.slice(2), null);
  }
  function onChange(e) {
    var tr = e.target.closest('tr[data-pid]'); if (tr) tr.querySelector('[data-act="product-save"]').disabled = false;
    if (e.target.dataset.filter === 'products') filterProducts();
    if (e.target.id === 'o-status') {
      var f = e.target.form, cancelling = e.target.value === 'cancelled' && f.dataset.was !== 'cancelled';
      document.getElementById('cancel-warn').hidden = !cancelling;
      var b = document.getElementById('o-save'); b.classList.toggle('btn--danger-solid', cancelling); b.classList.toggle('btn--primary', !cancelling);
      b.querySelector('span').textContent = t(cancelling ? 'a_cancelOrder' : 'a_save');
    }
  }

  function onClick(e) {
    var el = e.target.closest('[data-act]');
    if (!el) {
      // Whole table row opens the record (links inside still work on their own).
      var row = e.target.closest('tr[data-href]');
      if (row && !e.target.closest('a, button, input, select, label')) location.hash = row.dataset.href;
      return;
    }
    var act = el.dataset.act;
    if (act === 'reload') { render(false); badges(); }
    else if (act === 'menu') { document.body.classList.add('menu-open'); document.querySelector('.adm-nav a').focus(); }
    else if (act === 'menu-close') document.body.classList.remove('menu-open');
    else if (act === 'logout') { NV.busy(el, true); NV.api('auth.php', { action: 'logout' }).then(function () { location.href = '../index.html'; }); }
    else if (act === 'print') window.print();
    else if (act === 'cust-ask') { document.getElementById('acc-zone').hidden = true; document.getElementById('acc-ask').hidden = false; document.querySelector('#acc-ask .btn').focus(); }
    else if (act === 'cust-keep') { document.getElementById('acc-zone').hidden = false; document.getElementById('acc-ask').hidden = true; }
    else if (act === 'cust-active') {
      NV.busy(el, true);
      post('customer_active', { id: +el.dataset.id, active: el.dataset.on === '1' }).then(function (res) { NV.busy(el, false); if (res.ok) { NV.toast(t('a_saved')); render(false); } else NV.toast(NV.errText(res), null, true); });
    } else if (act === 'product-save') {
      var tr = el.closest('tr'), get1 = function (name) { return tr.querySelector('[name="' + name + '"]'); }, err = tr.querySelector('.err');
      var price = get1('price').value, was = get1('was').value, stock = get1('stock').value;
      if (!(+price > 0) || (was !== '' && +was <= +price) || !/^\d+$/.test(stock)) { tr.classList.add('is-bad'); err.textContent = t('a_err_price'); return; }
      NV.busy(el, true);
      post('product_save', { id: tr.dataset.pid, price: price, was: was, stock: stock, active: get1('active').checked }).then(function (res) {
        NV.busy(el, false);
        if (!res.ok) { tr.classList.add('is-bad'); err.textContent = res.data.fields ? t('a_err_price') : NV.errText(res); return; }
        el.disabled = true; NV.toast(t('a_saved'));
        var st = +stock; tr.dataset.low = st <= productAlert ? 1 : 0;
        get1('stock').classList.toggle('is-out', st === 0);
        get1('stock').classList.toggle('is-low', st > 0 && st <= productAlert);
        badges();
      });
    } else if (act === 'coupon-ask') {
      var cell = el.parentNode;
      cell.innerHTML = '<button type="button" class="btn btn--danger-solid btn--sm" data-act="coupon-del" data-id="' + el.dataset.id + '">' + ic('trash', 15) + t('a_confirmDelete') + ' ' + esc(el.dataset.code) + '</button>' +
        '<button type="button" class="btn btn--outline btn--sm" data-act="reload">' + t('a_cancel') + '</button>';
      cell.querySelector('button').focus();
    } else if (act === 'coupon-del') {
      NV.busy(el, true);
      post('coupon_delete', { id: +el.dataset.id }).then(function (res) { if (res.ok) { NV.toast(t('a_deleted')); location.hash = '#/coupons'; render(false); } else NV.toast(NV.errText(res), null, true); });
    } else if (act === 'ticket-status') {
      NV.busy(el, true);
      post('ticket_status', { id: +el.dataset.id, status: el.dataset.s }).then(function (res) { if (res.ok) { NV.toast(t('a_saved')); badges(); render(false); } else NV.toast(NV.errText(res), null, true); });
    }
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.body.classList.remove('menu-open');
    var row = e.target.closest && e.target.closest('tr[data-href]');
    if (row && e.key === 'Enter' && e.target === row) location.hash = row.dataset.href;
  });

  // ---- start (after every view above is defined) -----------------------
  if (!NV.session.online) loginScreen(t('a_needServer'));
  else if (!me || me.role !== 'admin') loginScreen(me ? t('a_notAdmin') : '');
  else shell();
});
