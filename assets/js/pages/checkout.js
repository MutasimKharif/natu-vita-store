/* Checkout page — local demo: validates the form, stores the order in this browser, takes no payment */
(function () {
  var t = NV.t, L = NV.L, esc = NV.esc, ic = NV.ic;
  var crumbs = '<nav class="crumbs" aria-label="breadcrumb"><a href="index.html">' + t('home') + '</a>' + ic('chev', 14, 'flip') +
    '<a href="cart.html">' + t('cartTitle') + '</a>' + ic('chev', 14, 'flip') + '<span aria-current="page">' + t('coTitle') + '</span></nav>';

  if (!NV.cart.items().length) {
    NV.mount({ title: t('coTitle'), body: '<div class="wrap">' + crumbs + '<div class="empty panel" style="margin-top:24px"><i>' + ic('bag', 38) + '</i><h1 style="font-size:22px">' + t('cartEmpty') + '</h1>' +
      '<a class="btn btn--primary" href="shop.html">' + t('startShopping') + '</a></div></div>' });
    return;
  }

  function field(id, label, input, cls, hint) {
    return '<div class="f ' + (cls || '') + '" id="f-' + id + '"><label for="' + id + '">' + label + '</label>' + input +
      (hint ? '<span class="hint" id="' + id + '-hint">' + hint + '</span>' : '') + '<span class="err" id="' + id + '-err" aria-live="polite"></span></div>';
  }
  var cities = ['riyadh', 'jeddah', 'dammam', 'other'];
  var ship = NV.config.shipping;
  function feeText(fee) { return fee === null ? t('shipTbc') : fee === 0 ? t('free') : NV.money(fee); }
  function opt(name, val, title, sub, icon, checked) {
    return '<label class="opt"><input type="radio" name="' + name + '" value="' + val + '"' + (checked ? ' checked' : '') + '>' + (icon ? ic(icon, 22) : '') +
      '<span class="opt__txt"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></label>';
  }

  var body = '<div class="wrap">' + crumbs + '<div class="page-head"><h1>' + t('coTitle') + '</h1></div>' +
    '<div class="notice notice--demo" style="margin-bottom:18px">' + ic('info', 20) + t('demoNote') + '</div>' +
    '<div class="checkout" id="co"><form class="checkout__form" id="form" novalidate>' +
    '<section class="step panel"><h2><i>1</i>' + t('step1') + '</h2><div class="fields">' +
    field('name', t('fullName'), '<input class="input" id="name" name="name" autocomplete="name" required aria-describedby="name-err">', 'field-full') +
    field('mobile', t('mobile'), '<div class="phone"><span>+966</span><input class="input" id="mobile" name="mobile" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="05xxxxxxxx" maxlength="10" required aria-describedby="mobile-hint mobile-err"></div>', '', t('mobileHint')) +
    field('email', t('emailOpt'), '<input class="input" id="email" name="email" type="email" autocomplete="email" dir="ltr" aria-describedby="email-err">') +
    '</div></section>' +
    '<section class="step panel"><h2><i>2</i>' + t('step2') + '</h2><div class="fields">' +
    field('city', t('city'), '<select class="input" id="city" name="city" required aria-describedby="city-err"><option value="">' + t('chooseCity') + '</option>' +
      cities.map(function (c) { return '<option value="' + c + '">' + t(c === 'other' ? 'otherCity' : c) + '</option>'; }).join('') + '</select>') +
    field('cityName', t('cityName'), '<input class="input" id="cityName" name="cityName" autocomplete="address-level2" aria-describedby="cityName-err">', 'is-hidden') +
    field('district', t('district'), '<input class="input" id="district" name="district" required aria-describedby="district-err">') +
    field('street', t('street'), '<input class="input" id="street" name="street" autocomplete="street-address" required aria-describedby="street-err">', 'field-full') +
    field('notes', t('notes'), '<textarea class="input" id="notes" name="notes" rows="2"></textarea>', 'field-full') +
    '</div></section>' +
    '<section class="step panel"><h2><i>3</i>' + t('step3') + '</h2><div class="options" id="ship">' +
    opt('ship', 'sameDay', t('sameDay') + ' · <span id="fee-sameDay">' + feeText(ship.sameDay.fee) + '</span>', t('sameDayS'), 'snow', true) +
    opt('ship', 'standard', t('standard') + ' · <span>' + feeText(ship.standard.fee) + '</span>', t('standardS'), 'truck', false) +
    '</div></section>' +
    '<section class="step panel"><h2><i>4</i>' + t('step4') + '</h2><div class="options">' +
    opt('pay', 'mada', t('mada'), '', 'card', true) + opt('pay', 'applepay', t('applePay'), '', null, false) + opt('pay', 'stcpay', t('stcPay'), '', null, false) + opt('pay', 'card', t('card'), 'VISA · Mastercard', 'card', false) +
    '</div></section>' +
    '<p class="msg msg--bad" id="formerr" role="alert"></p></form>' +
    '<aside class="cart-side"><section class="summary panel" aria-labelledby="h-sum"><h2 id="h-sum">' + t('summary') + '</h2><div class="mini-items">' +
    NV.cart.items().map(function (i) { var p = NV.byId(i.id); return '<div class="mini-item"><img src="' + NV.img(p.img) + '" alt=""><span>' + esc(L(p.name)) + ' <em>×' + i.qty + '</em></span>' + NV.money(p.price * i.qty) + '</div>'; }).join('') +
    '</div><div id="totals"></div><button type="submit" form="form" class="btn btn--primary btn--lg" id="place">' + ic('shield', 20) + t('placeOrder') + '</button>' +
    '<small style="text-align:center">' + t('securePay') + '</small></section></aside></div></div>';

  NV.mount({ title: t('coTitle'), body: body });
  var form = document.getElementById('form');
  document.querySelector('#f-cityName').hidden = true;

  function shipFee() { var m = form.elements.ship.value; return ship[m] ? ship[m].fee : null; }
  function renderTotals() {
    var fee = shipFee(), tot = NV.cart.totals(fee), code = NV.cart.coupon();
    document.getElementById('totals').innerHTML =
      '<div class="row"><span>' + t('subtotal') + '</span>' + NV.money(tot.sub) + '</div>' +
      (tot.discount ? '<div class="row row--disc"><span>' + t('discount') + ' (<span class="lat">' + esc(code) + '</span>)</span><span>−' + NV.money(tot.discount) + '</span></div>' : '') +
      '<div class="row"><span>' + t('shipping') + '</span><span>' + feeText(fee) + '</span></div>' +
      '<div class="row row--total"><span>' + t('total') + '</span>' + NV.money(tot.total) + '</div><small>' + t('vatLine', { v: NV.money(tot.vat) }) + '</small>';
  }
  function updateCity() {
    var c = form.elements.city.value, same = NV.config.sameDayCities.indexOf(c) > -1, sd = form.querySelector('input[value="sameDay"]');
    document.querySelector('#f-cityName').hidden = c !== 'other';
    sd.disabled = !!c && !same;
    sd.closest('.opt').querySelector('small').textContent = sd.disabled ? t('notAvail') : t('sameDayS');
    if (sd.disabled && sd.checked) form.querySelector('input[value="standard"]').checked = true;
    renderTotals();
  }
  form.elements.city.addEventListener('change', updateCity);
  form.addEventListener('change', function (e) { if (e.target.name === 'ship') renderTotals(); });
  renderTotals();

  function setErr(id, msgKey) {
    var f = document.getElementById('f-' + id), el = document.getElementById(id);
    f.classList.toggle('is-bad', !!msgKey); el.setAttribute('aria-invalid', !!msgKey);
    document.getElementById(id + '-err').textContent = msgKey ? t(msgKey) : '';
    return !msgKey;
  }
  function validate() {
    var v = function (n) { return (form.elements[n].value || '').trim(); }, ok = [];
    ok.push(setErr('name', v('name').length < 3 ? 'required' : null));
    var m = v('mobile').replace(/\D/g, '');
    ok.push(setErr('mobile', !m ? 'required' : /^05\d{8}$/.test(m) ? null : 'badMobile'));
    ok.push(setErr('email', v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email')) ? 'badEmail' : null));
    ok.push(setErr('city', !v('city') ? 'required' : null));
    if (v('city') === 'other') ok.push(setErr('cityName', !v('cityName') ? 'required' : null)); else setErr('cityName', null);
    ok.push(setErr('district', !v('district') ? 'required' : null));
    ok.push(setErr('street', !v('street') ? 'required' : null));
    return ok.every(Boolean);
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) {
      document.getElementById('formerr').textContent = t('fixErrors');
      var bad = form.querySelector('[aria-invalid="true"]'); if (bad) bad.focus();
      return;
    }
    var tot = NV.cart.totals(shipFee());
    var order = {
      no: 'NV-' + Date.now().toString().slice(-6), date: new Date().toISOString(), items: NV.cart.items(), total: tot.total,
      city: form.elements.city.value === 'other' ? form.elements.cityName.value.trim() : t(form.elements.city.value), ship: form.elements.ship.value, pay: form.elements.pay.value
    };
    NV.orders.add(order);
    NV.cart.clear();
    document.getElementById('co').outerHTML = '<div class="done panel" role="status"><i>' + ic('check', 44) + '</i><h2 style="font-size:26px">' + t('orderDone') + '</h2>' +
      '<span class="muted">' + t('orderNo') + '</span><span class="orderno">' + order.no + '</span><p class="muted">' + t('orderThanks') + '</p>' +
      '<div style="font-size:22px;color:var(--em9)">' + NV.money(order.total) + '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><a class="btn btn--primary" href="shop.html">' + t('continueShopping') + '</a><a class="btn btn--outline" href="info.html?page=orders">' + t('myOrders') + '</a></div></div>';
    document.querySelector('.notice--demo').remove();
    window.scrollTo(0, 0);
    document.getElementById('main').focus();
  });
})();
