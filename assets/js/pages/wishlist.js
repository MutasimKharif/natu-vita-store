/* Wishlist page */
NV.boot(function () {
  var t = NV.t, ic = NV.ic;
  NV.mount({ title: t('wishTitle'), body: '<div class="wrap"><nav class="crumbs" aria-label="breadcrumb"><a href="index.html">' + t('home') + '</a>' + ic('chev', 14, 'flip') +
    '<span aria-current="page">' + t('wishTitle') + '</span></nav><div class="page-head"><h1>' + t('wishTitle') + '</h1></div><div id="wl"></div></div>' });
  function render() {
    var ids = NV.wish.ids();
    document.getElementById('wl').innerHTML = ids.length ?
      '<div class="grid-products">' + ids.map(function (id) { return NV.cardHTML(NV.byId(id)); }).join('') + '</div>' :
      '<div class="empty panel"><i>' + ic('heart', 38) + '</i><h2>' + t('wishEmpty') + '</h2><p class="muted">' + t('wishEmptyHint') + '</p><a class="btn btn--primary" href="shop.html">' + t('startShopping') + '</a></div>';
  }
  NV.on('wish', render);
  render();
});
