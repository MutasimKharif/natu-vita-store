/* My account: orders, support tickets, profile and password */
NV.boot(function () {
  var t = NV.t, L = NV.L, esc = NV.esc, ic = NV.ic, field = NV.field;
  var online = NV.session.online, user = NV.session.user;

  // Preview mode (no PHP): show the demo orders kept in this browser.
  if (!online) {
    var orders = NV.orders.all();
    NV.mount({ title: t('myAccount'), body: '<div class="wrap">' + NV.crumbs([[t('myAccount')]]) + '<div class="page-head"><h1>' + t('myAccount') + '</h1></div>' +
      NV.offlineNote() + '<section class="panel acc-card" id="orders" style="margin-top:18px"><h2>' + t('myOrders') + '</h2>' +
      (orders.length ? '<div style="overflow-x:auto"><table class="orders-table"><thead><tr><th>' + t('orderNo') + '</th><th>' + t('date') + '</th><th>' + t('city') + '</th><th>' + t('total') + '</th></tr></thead><tbody>' +
        orders.map(function (o) { return '<tr><td class="lat"><b>' + esc(o.no) + '</b></td><td>' + esc(NV.date(o.date)) + '</td><td>' + esc(o.city) + '</td><td>' + NV.money(o.total) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' : '<p class="muted">' + t('noOrders') + '</p>') +
      '<div class="acc-actions"><a class="btn btn--outline" href="wishlist.html">' + ic('heart', 18) + t('wishlist') + '</a><button type="button" class="btn btn--outline" id="reset">' + t('resetDemo') + '</button></div></section></div>' });
    document.getElementById('reset').addEventListener('click', function () { NV.resetDemo(); NV.toast(t('resetDone')); setTimeout(function () { location.reload(); }, 600); });
    return;
  }
  if (!user) { location.replace('login.html?next=' + encodeURIComponent('account.html' + location.hash)); return; }

  var TABS = [['orders', 'box', 'myOrders'], ['tickets', 'chat', 'myTickets'], ['profile', 'user', 'profile'], ['security', 'lock', 'security']];
  var data = { orders: [], tickets: [] };

  NV.mount({ title: t('myAccount'), body: '<div class="wrap">' + NV.crumbs([[t('myAccount')]]) +
    '<div class="acc-head"><span class="avatar avatar--lg" aria-hidden="true">' + esc(NV.initials(user.name)) + '</span><div class="acc-head__txt"><h1 id="acc-name">' + esc(t('hello', { n: user.name })) + '</h1>' +
    '<p class="muted"><span dir="ltr">' + esc(user.email) + '</span> · ' + esc(t('memberSince', { d: NV.date(user.since) })) + '</p></div>' +
    '<div class="acc-head__actions">' + (user.role === 'admin' ? '<a class="btn btn--dark" href="admin/">' + ic('dash', 18) + t('adminPanel') + '</a>' : '') +
    '<button type="button" class="btn btn--outline" id="logout">' + ic('logout', 18, 'flip') + t('signOut') + '</button></div></div>' +
    '<div class="acc"><nav class="acc-nav" aria-label="' + t('myAccount') + '">' + TABS.map(function (x) {
      return '<a href="#' + x[0] + '" data-tab="' + x[0] + '">' + ic(x[1], 20) + '<span>' + t(x[2]) + '</span><em class="acc-nav__n" data-n="' + x[0] + '"></em></a>';
    }).join('') + '<a href="wishlist.html">' + ic('heart', 20) + '<span>' + t('wishlist') + '</span></a><a href="support.html">' + ic('headset', 20) + '<span>' + t('support') + '</span></a></nav>' +
    '<div class="acc-main" id="acc-main" tabindex="-1"><div class="acc-loading">' + t('loading') + '</div></div></div></div>' });

  var main = document.getElementById('acc-main');
  function current() { var h = location.hash.slice(1); return TABS.some(function (x) { return x[0] === h; }) ? h : 'orders'; }

  // ---- orders ----------------------------------------------------------
  var FLOW = ['new', 'confirmed', 'preparing', 'shipped', 'delivered'];
  function tracker(st) {
    if (st === 'cancelled') return '';
    var at = FLOW.indexOf(st);
    return '<ol class="track">' + FLOW.map(function (s, i) {
      return '<li class="' + (i < at ? 'is-done' : i === at ? 'is-now' : '') + '"' + (i === at ? ' aria-current="step"' : '') + '><i>' + (i <= at ? ic('check', 14) : '') + '</i><span>' + t('st_' + s) + '</span></li>';
    }).join('') + '</ol>';
  }
  function orderCard(o) {
    var name = function (it) { return NV.lang === 'en' ? it.name_en : it.name_ar; };
    var city = NV.config.sameDayCities.indexOf(o.city) > -1 ? t(o.city) : o.city;
    return '<article class="ocard panel"><header class="ocard__head"><div><span class="muted">' + t('orderNo') + '</span><b class="lat">' + esc(o.order_no) + '</b></div>' +
      '<div><span class="muted">' + t('date') + '</span><b>' + esc(NV.date(o.created_at)) + '</b></div>' +
      '<div><span class="muted">' + t('total') + '</span>' + NV.money(o.total) + '</div>' +
      '<div class="ocard__pills">' + NV.pill(o.status, 'st_') + NV.pill(o.payment_status, 'ps_') + '</div></header>' +
      tracker(o.status) +
      '<ul class="ocard__items">' + o.items.map(function (it) {
        var p = NV.byId(it.product_id);
        return '<li>' + (p ? '<img src="' + NV.img(p.img) + '" alt="">' : '<span class="ocard__ph">' + ic('box', 20) + '</span>') +
          '<span>' + (p ? '<a href="product.html?id=' + esc(p.id) + '">' + esc(name(it)) + '</a>' : esc(name(it))) + ' <em>×' + it.qty + '</em></span>' + NV.money(it.line_total) + '</li>';
      }).join('') + '</ul>' +
      '<footer class="ocard__foot"><span>' + ic(o.shipping_method === 'sameDay' ? 'snow' : 'truck', 18) + t(o.shipping_method === 'sameDay' ? 'sameDay' : 'standard') + ' · ' + esc(city) + '</span>' +
      (o.tracking_no ? '<span>' + t('tracking') + ': <b class="lat">' + esc(o.tracking_no) + '</b></span>' : '') +
      '<a class="link-arrow" href="support.html?topic=order&order=' + encodeURIComponent(o.order_no) + '#ticket">' + ic('headset', 18) + t('orderHelp') + '</a></footer></article>';
  }
  function renderOrders() {
    if (!data.orders.length) return '<div class="empty panel"><i>' + ic('box', 36) + '</i><h2>' + t('noOrders') + '</h2><a class="btn btn--primary" href="shop.html">' + t('startShopping') + '</a></div>';
    return data.orders.map(orderCard).join('');
  }

  // ---- tickets ---------------------------------------------------------
  function renderTickets() {
    var head = '<div class="acc-bar"><h2>' + t('myTickets') + '</h2><a class="btn btn--primary btn--sm" href="support.html#ticket">' + ic('plus', 18) + t('ticketTitle') + '</a></div>';
    if (!data.tickets.length) return head + '<div class="empty panel"><i>' + ic('chat', 36) + '</i><h2>' + t('noTickets') + '</h2><a class="btn btn--outline" href="support.html">' + t('supTitle') + '</a></div>';
    return head + data.tickets.map(function (tk, i) {
      var open = tk.status !== 'closed';
      return '<details class="tcard panel"' + (i === 0 ? ' open' : '') + '><summary><span class="tcard__no lat">' + esc(tk.ticket_no) + '</span><b>' + esc(tk.subject) + '</b>' +
        NV.pill(tk.status, 'ts_') + '<span class="muted tcard__date">' + esc(NV.date(tk.updated_at, true)) + '</span>' + ic('chevd', 18, 'tcard__chev') + '</summary>' +
        '<div class="thread">' + tk.messages.map(function (m) {
          var me = m.author === 'customer';
          return '<div class="bubble' + (me ? ' bubble--me' : '') + '"><span class="bubble__who">' + (me ? t('you') : t('team')) + ' · ' + esc(NV.date(m.created_at, true)) + '</span><p>' + esc(m.body) + '</p></div>';
        }).join('') + '</div>' +
        (open ? '<form class="reply" data-ticket="' + esc(tk.ticket_no) + '" novalidate><label class="sr-only" for="r-' + i + '">' + t('reply') + '</label>' +
          '<textarea class="input" id="r-' + i + '" name="message" rows="2" required placeholder="' + esc(t('reply')) + '…"></textarea>' +
          '<button type="submit" class="btn btn--primary">' + t('sendReply') + '</button><p class="msg msg--bad" role="alert"></p></form>' : '') +
        '</details>';
    }).join('');
  }

  // ---- profile & security ----------------------------------------------
  function renderProfile() {
    var cities = ['riyadh', 'jeddah', 'dammam', 'other'];
    return '<form class="panel acc-card" id="pf" novalidate><h2>' + t('profile') + '</h2><div class="fields">' +
      field('name', t('fullName'), '<input class="input" id="name" name="name" autocomplete="name" required aria-describedby="name-err">', 'field-full') +
      field('email', t('email'), '<input class="input" id="email" type="email" dir="ltr" readonly aria-describedby="email-hint">', '', t('emailFixed')) +
      field('mobile', t('mobile'), '<div class="phone"><span>+966</span><input class="input" id="mobile" name="mobile" type="tel" inputmode="numeric" maxlength="10" autocomplete="tel-national" required aria-describedby="mobile-err"></div>') +
      field('city', t('city'), '<select class="input" id="city" name="city"><option value="">' + t('chooseCity') + '</option>' +
        cities.map(function (c) { return '<option value="' + c + '">' + t(c === 'other' ? 'otherCity' : c) + '</option>'; }).join('') + '</select>') +
      field('cityName', t('cityName'), '<input class="input" id="cityName" name="cityName">') +
      field('district', t('district'), '<input class="input" id="district" name="district">') +
      field('street', t('street'), '<input class="input" id="street" name="street" autocomplete="street-address">', 'field-full') +
      '<label class="check field-full"><input type="checkbox" name="marketing"><span>' + t('marketingOpt') + '</span></label></div>' +
      '<div class="acc-actions"><button type="submit" class="btn btn--primary">' + ic('check', 18) + t('saveChanges') + '</button><p class="msg" role="status"></p></div></form>';
  }
  function renderSecurity() {
    return '<form class="panel acc-card" id="pw" novalidate><h2>' + t('changePw') + '</h2><div class="fields fields--one">' +
      field('current', t('currentPw'), NV.pwInput('current', 'current-password')) +
      field('password', t('newPw'), NV.pwInput('password', 'new-password', 'password-hint password-err'), '', t('pwHint')) +
      '</div><div class="acc-actions"><button type="submit" class="btn btn--primary">' + ic('lock', 18) + t('changePw') + '</button><p class="msg" role="status"></p></div></form>';
  }

  function render(focus) {
    var tab = current();
    document.querySelectorAll('[data-tab]').forEach(function (a) {
      var on = a.dataset.tab === tab; a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    main.innerHTML = tab === 'orders' ? '<h2 class="acc-title">' + t('myOrders') + '</h2>' + renderOrders()
      : tab === 'tickets' ? renderTickets() : tab === 'profile' ? renderProfile() : renderSecurity();
    if (tab === 'profile') fillProfile();
    if (focus) main.focus();
  }
  function counts() {
    document.querySelector('[data-n="orders"]').textContent = data.orders.length || '';
    var waiting = data.tickets.filter(function (x) { return x.status === 'pending'; }).length;
    var n = document.querySelector('[data-n="tickets"]'); n.textContent = waiting || ''; n.classList.toggle('is-alert', !!waiting);
  }

  function fillProfile() {
    var f = document.getElementById('pf'), el = f.elements;
    el.name.value = user.name || ''; document.getElementById('email').value = user.email || ''; el.mobile.value = user.phone || '';
    if (user.city) {
      if (NV.config.sameDayCities.indexOf(user.city) > -1) el.city.value = user.city; else { el.city.value = 'other'; el.cityName.value = user.city; }
    }
    el.district.value = user.district || ''; el.street.value = user.street || ''; el.marketing.checked = !!user.marketing;
    var cn = document.getElementById('f-cityName'), sync = function () { cn.hidden = el.city.value !== 'other'; };
    el.city.addEventListener('change', sync); sync();
  }

  function load(focus) {
    return NV.api('account.php').then(function (res) {
      if (res.status === 401) { location.replace('login.html?next=account.html'); return; }
      if (!res.ok) { main.innerHTML = '<div class="notice notice--demo">' + ic('info', 20) + esc(NV.errText(res)) + '</div>'; return; }
      data = res.data; user = res.data.user; NV.session.user = user;
      counts(); render(focus);
    });
  }
  window.addEventListener('hashchange', function () { render(true); });
  load(false);

  // ---- actions ---------------------------------------------------------
  main.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, btn = f.querySelector('button[type="submit"]'), msg = f.querySelector('.msg');
    if (f.id === 'pf') {
      var el = f.elements, ok = [];
      NV.clearErrors(f);
      ok.push(NV.setErr('name', el.name.value.trim().length < 3 ? 'err_name' : null));
      ok.push(NV.setErr('mobile', NV.normMobile(el.mobile.value) ? null : 'err_mobile'));
      if (!ok.every(Boolean)) { f.querySelector('[aria-invalid="true"]').focus(); return; }
      NV.busy(btn, true);
      NV.api('account.php', { action: 'update_profile', name: el.name.value.trim(), phone: el.mobile.value.trim(),
        city: el.city.value === 'other' ? el.cityName.value.trim() : el.city.value, district: el.district.value.trim(), street: el.street.value.trim(), marketing: el.marketing.checked
      }).then(function (res) {
        NV.busy(btn, false);
        if (res.ok) {
          user = res.data.user; NV.session.user = user;
          document.getElementById('acc-name').textContent = t('hello', { n: user.name });
          msg.className = 'msg msg--ok'; msg.textContent = t('saved'); NV.toast(t('saved'));
        } else if (res.data.fields) { NV.showErrors(f, res.data.fields, { phone: 'mobile' }); }
        else { msg.className = 'msg msg--bad'; msg.textContent = NV.errText(res); }
      });
    } else if (f.id === 'pw') {
      var cur = f.elements.current.value, np = f.elements.password.value;
      NV.clearErrors(f);
      var good = [NV.setErr('current', cur ? null : 'required'), NV.setErr('password', NV.strongPw(np) ? null : 'err_password')];
      if (!good.every(Boolean)) { f.querySelector('[aria-invalid="true"]').focus(); return; }
      NV.busy(btn, true);
      NV.api('account.php', { action: 'change_password', current: cur, password: np }).then(function (res) {
        NV.busy(btn, false);
        if (res.ok) { f.reset(); msg.className = 'msg msg--ok'; msg.textContent = t('pwChanged'); NV.toast(t('pwChanged')); }
        else if (res.data.fields) { NV.showErrors(f, res.data.fields); }
        else { msg.className = 'msg msg--bad'; msg.textContent = NV.errText(res); }
      });
    } else if (f.dataset.ticket) {
      var ta = f.elements.message, text = ta.value.trim(), out = f.querySelector('.msg');
      if (text.length < 2) { out.textContent = t('err_message'); ta.focus(); return; }
      NV.busy(btn, true);
      NV.api('support.php', { action: 'reply', ticket_no: f.dataset.ticket, message: text }).then(function (res) {
        NV.busy(btn, false);
        if (res.ok) { NV.toast(t('saved')); load(false).then(function () { var d = main.querySelector('details'); if (d) d.open = true; }); }
        else out.textContent = res.data.fields ? t('err_message') : NV.errText(res);
      });
    }
  });

  document.getElementById('logout').addEventListener('click', function () {
    var b = this; NV.busy(b, true);
    NV.api('auth.php', { action: 'logout' }).then(function () { location.href = 'index.html'; });
  });
});
