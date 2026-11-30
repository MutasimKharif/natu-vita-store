/* Cart page */
NV.boot(function () {
  var t = NV.t, L = NV.L, esc = NV.esc, ic = NV.ic;

  NV.mount({ title: t('cartTitle'), body: '<div class="wrap"><nav class="crumbs" aria-label="breadcrumb"><a href="index.html">' + t('home') + '</a>' + ic('chev', 14, 'flip') +
    '<span aria-current="page">' + t('cartTitle') + '</span></nav><div class="page-head"><h1>' + t('cartTitle') + ' <span class="muted lat" id="cnt"></span></h1></div><div id="cart"></div></div>' });

  var msg = { text: '', ok: true };

  function render() {
    var items = NV.cart.items(), el = document.getElementById('cart');
    document.getElementById('cnt').textContent = items.length ? '(' + NV.cart.count() + ')' : '';
    if (!items.length) {
      el.innerHTML = '<div class="empty panel"><i>' + ic('bag', 38) + '</i><h2>' + t('cartEmpty') + '</h2><p class="muted">' + t('cartEmptyHint') + '</p>' +
        '<a class="btn btn--primary" href="shop.html">' + t('startShopping') + '</a></div>';
      return;
    }
    var tot = NV.cart.totals(), code = NV.cart.coupon();
    el.innerHTML = '<div class="cart-layout"><div class="cart-items">' +
      '<div class="notice">' + ic('snow', 20) + t('coldPack') + '</div>' +
      items.map(function (i) {
        var p = NV.byId(i.id), href = 'product.html?id=' + p.id;
        return '<div class="citem panel"><a href="' + href + '" tabindex="-1"><img src="' + NV.img(p.img) + '" alt=""></a><div class="citem__body">' +
          '<div class="citem__top"><a href="' + href + '">' + esc(L(p.name)) + '</a><button type="button" class="btn-icon" data-remove="' + p.id + '" aria-label="' + esc(t('remove') + ' — ' + L(p.name)) + '">' + ic('trash', 18) + '</button></div>' +
          '<span class="muted" style="font-size:12.5px"><span dir="ltr">' + esc(p.brand) + '</span> · ' + esc(L(p.spec)) + '</span>' +
          '<div class="citem__bottom">' + NV.money(p.price * i.qty) +
          '<div class="stepper stepper--sm" role="group" aria-label="' + t('qty') + '"><button type="button" data-step="' + p.id + '" data-d="1" aria-label="' + t('inc') + '"' + (i.qty >= NV.maxQty(p) ? ' disabled' : '') + '>' + ic('plus', 16) + '</button>' +
          '<output aria-live="polite">' + i.qty + '</output><button type="button" data-step="' + p.id + '" data-d="-1" aria-label="' + t('dec') + '"' + (i.qty <= 1 ? ' disabled' : '') + '>' + ic('minus', 16) + '</button></div></div></div></div>';
      }).join('') +
      '<a class="link-arrow" href="shop.html" style="align-self:flex-start;margin-top:6px">' + ic('back', 18, 'flip') + t('continueShopping') + '</a></div>' +
      '<aside class="cart-side">' +
      '<form class="coupon" id="coupon" novalidate><label for="code" class="sr-only">' + t('coupon') + '</label><div class="field">' + ic('tag', 18) +
      '<input id="code" type="text" autocomplete="off" placeholder="' + esc(t('couponPh')) + '" value="' + esc(code || '') + '"' + (code ? ' readonly' : '') + '></div>' +
      (code ? '<button type="button" class="btn btn--outline" id="uncode">' + t('couponRemove') + '</button>' : '<button type="submit" class="btn btn--outline">' + t('apply') + '</button>') + '</form>' +
      (msg.text ? '<p class="msg ' + (msg.ok ? 'msg--ok' : 'msg--bad') + '" role="status">' + esc(msg.text) + '</p>' : '') +
      '<section class="summary panel" aria-labelledby="h-sum"><h2 id="h-sum">' + t('summary') + '</h2>' +
      '<div class="row"><span>' + t('subtotal') + '</span>' + NV.money(tot.sub) + '</div>' +
      (tot.discount ? '<div class="row row--disc"><span>' + t('discount') + ' (<span class="lat">' + esc(code) + '</span>)</span><span>−' + NV.money(tot.discount) + '</span></div>' : '') +
      '<div class="row"><span>' + t('shipping') + '</span><span class="muted">' + t('shipLater') + '</span></div>' +
      '<div class="row row--total"><span>' + t('total') + '</span>' + NV.money(tot.total) + '</div>' +
      '<small>' + t('vatLine', { v: NV.money(tot.vat) }) + '</small>' +
      '<a class="btn btn--primary btn--lg" href="checkout.html" style="margin-top:6px">' + ic('shield', 20) + t('checkout') + '</a>' +
      '<small style="text-align:center">' + t('securePay') + '</small></section>' + NV.payChips() + '</aside></div>';

    var form = document.getElementById('coupon');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]'); NV.busy(btn, true);
      NV.cart.setCoupon(document.getElementById('code').value).then(function (ok) {
        msg = { text: t(ok ? 'couponOk' : 'couponBad'), ok: ok }; render();
      });
    });
    var un = document.getElementById('uncode');
    if (un) un.addEventListener('click', function () { NV.cart.clearCoupon(); msg = { text: '', ok: true }; render(); });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-step]');
    if (b) { var it = NV.cart.items().find(function (i) { return i.id === b.dataset.step; }); NV.cart.set(b.dataset.step, it.qty + +b.dataset.d); render();
      var again = document.querySelector('[data-step="' + b.dataset.step + '"][data-d="' + b.dataset.d + '"]'); if (again && !again.disabled) again.focus(); return; }
    var r = e.target.closest('[data-remove]');
    if (r) { NV.cart.remove(r.dataset.remove); render(); document.getElementById('main').focus(); }
  });
  NV.on('cart', function () { if (!document.activeElement || !document.activeElement.closest('#cart')) render(); });
  render();
});
