/* Product page */
NV.boot(function () {
  var t = NV.t, L = NV.L, esc = NV.esc, ic = NV.ic;
  var p = NV.byId(NV.param('id') || 'mag');

  if (!p) {
    NV.mount({ title: t('notFound'), body: '<div class="wrap"><div class="empty panel" style="margin-top:32px"><i>' + ic('search', 36) + '</i><h1>' + t('notFound') + '</h1>' +
      '<a class="btn btn--primary" href="shop.html">' + t('backShop') + '</a></div></div>' });
    return;
  }

  var goal = NV.goals.find(function (g) { return g.id === p.goals[0]; });
  var max = NV.maxQty(p), out = max === 0;
  var stockLine = out ? '<span class="stock stock--out">' + ic('info', 18) + t('soldOut') + '</span>'
    : typeof p.stock === 'number' && p.stock <= 5 ? '<span class="stock stock--low">' + ic('info', 18) + t('stockLeft', { n: p.stock }) + '</span>'
    : '<span class="stock">' + ic('check', 18) + t('inStock') + '</span>';
  var d = NV.disc(p);
  var offLabel = d ? (NV.lang === 'ar' ? t('off') + ' ' + d + '%' : d + '% ' + t('off')) : '';

  // gallery views
  var views = [{ id: 'photo', label: t('photo'), thumb: '<img src="' + NV.img(p.img) + '" alt="">' }];
  if (p.facts) views.push({ id: 'facts', label: t('tFacts'), thumb: ic('rows', 24) + '<span>' + t('factsShort') + '</span>' });
  if (p.big) views.push({ id: 'big', label: L(p.big.label), thumb: '<span class="n">' + esc(p.big.n) + '</span><span>' + esc(L(p.big.unit) || '') + '</span>' });

  var factsRows = p.facts ? p.facts.rows.map(function (r) {
    return '<div class="row"><span>' + esc(L(r.name)) + '</span><b class="lat" dir="ltr">' + esc(r.amount) + (r.dv && r.dv !== '†' ? ' · ' + esc(r.dv) : '') + '</b></div>';
  }).join('') : '';

  var gallery = '<div class="gallery"><div class="gallery__main" id="gmain">' +
    '<div data-view="photo"><img src="' + NV.img(p.img) + '" alt="' + esc(p.brand + ' — ' + L(p.name)) + '">' + (d ? '<span class="badge-sale gallery__sale">' + offLabel + '</span>' : '') + '</div>' +
    (p.facts ? '<div data-view="facts" class="gallery__facts" hidden><div class="facts-card"><span class="kicker">SUPPLEMENT FACTS</span><h3>' + t('tFacts') + '</h3>' +
      '<div class="row"><span>' + t('servingSize') + '</span><b>' + esc(L(p.facts.serving)) + '</b></div>' +
      (p.facts.servings ? '<div class="row"><span>' + t('servingsPer') + '</span><b class="lat">' + esc(p.facts.servings) + '</b></div>' : '') + factsRows + '</div></div>' : '') +
    (p.big ? '<div data-view="big" class="gallery__big" hidden><span class="n">' + esc(p.big.n) + (L(p.big.unit) ? ' <small>' + esc(L(p.big.unit)) + '</small>' : '') + '</span>' +
      '<b>' + esc(L(p.big.label)) + '</b><hr><p>' + esc(L(p.highlights)[0]) + '</p></div>' : '') +
    '</div>' + (views.length > 1 ? '<div class="thumbs" role="group" aria-label="' + t('photo') + '">' + views.map(function (v, i) {
      return '<button type="button" class="thumb" data-thumb="' + v.id + '" aria-pressed="' + (i === 0) + '" aria-label="' + esc(v.label) + '">' + v.thumb + '</button>';
    }).join('') + '</div>' : '') + '</div>';

  var info = '<div class="info"><div class="info__brand"><a href="shop.html?brand=' + encodeURIComponent(p.brand) + '" dir="ltr">' + esc(p.brand) + '</a>' +
    (goal ? '<span class="muted">· <a class="muted" href="shop.html?goal=' + goal.id + '">' + esc(L(goal.name)) + '</a></span>' : '') + '</div>' +
    '<div><h1>' + esc(L(p.name)) + '</h1><p class="info__latin" dir="ltr" style="text-align:start">' + esc(p.latin) + '</p></div>' +
    stockLine +
    '<div class="pricebox panel"><div class="pricebox__row">' + NV.price(p, true) +
    (p.was ? '<span class="badge-sale">' + t('save') + ' ' + NV.money(p.was - p.price) + '</span>' : '') + '</div><small>' + t('vatIncl') + '</small></div>' +
    (p.badges.length ? '<div class="chips">' + p.badges.map(function (b) { return '<span class="pill">' + ic('check', 15) + esc(L(NV.badges[b])) + '</span>'; }).join('') + '</div>' : '') +
    '<ul class="bullets">' + L(p.highlights).map(function (h) { return '<li>' + ic('leaf', 16) + '<span>' + esc(h) + '</span></li>'; }).join('') + '</ul>' +
    '<div class="buy-bar"><div class="buy"><div class="stepper" role="group" aria-label="' + t('qty') + '">' +
    '<button type="button" id="inc" aria-label="' + t('inc') + '">' + ic('plus', 20) + '</button><output id="qty" aria-live="polite">1</output>' +
    '<button type="button" id="dec" aria-label="' + t('dec') + '" disabled>' + ic('minus', 20) + '</button></div>' +
    (out ? '<button type="button" class="btn btn--outline btn--lg" id="add" disabled>' + t('soldOut') + '<span id="line" hidden></span></button>'
      : '<button type="button" class="btn btn--primary btn--lg" id="add" data-add="' + p.id + '" data-qty="1">' + ic('bagplus', 22) + t('addToCart') + ' · <span id="line">' + NV.money(p.price) + '</span></button>') +
    NV.wishBtn(p.id, 'wish--lg') + '</div></div>' +
    '<button type="button" class="btn btn--dark btn--lg"' + (out ? ' disabled' : ' data-add="' + p.id + '" data-qty="1" data-go="checkout.html"') + ' id="buynow">' + t('buyNow') + '</button>' +
    '<div class="services panel">' + [['snow', 'svc1'], ['truck', 'svc2'], ['shield', 'svc3'], ['info', 'svc4']].map(function (s) {
      return '<div>' + ic(s[0], 22) + '<span>' + t(s[1]) + '</span></div>';
    }).join('') + '</div>' + NV.payChips() + '</div>';

  // tabs
  var factsPanel = p.facts ?
    '<table class="ftable"><caption>' + t('servingSize') + ': ' + esc(L(p.facts.serving)) + (p.facts.servings ? ' · ' + t('servingsPer') + ': ' + esc(p.facts.servings) : '') + '</caption>' +
    '<thead><tr><th scope="col">' + t('ingredient') + '</th><th scope="col">' + t('perServing') + '</th><th scope="col">' + t('dvCol') + '</th></tr></thead><tbody>' +
    p.facts.rows.map(function (r) { return '<tr><td>' + esc(L(r.name)) + '</td><td dir="ltr">' + esc(r.amount) + '</td><td>' + esc(r.dv || '') + '</td></tr>'; }).join('') +
    '</tbody></table>' + (p.facts.rows.some(function (r) { return r.dv === '†'; }) ? '<p class="fine">' + t('dvNote') + '</p>' : '')
    : '<div class="notice">' + ic('info', 20) + t('factsPending') + '</div>';
  var tabs = [
    ['desc', 'tDesc', '<div style="display:flex;flex-wrap:wrap;gap:36px"><p class="read" style="flex:1 1 480px">' + esc(L(p.desc)) + '</p><div class="stats">' +
      '<div><b>' + esc(L(p.spec).split('·')[0].trim()) + '</b><span>' + esc(L(NV.forms[p.form])) + '</span></div>' +
      (p.big ? '<div><b>' + esc(p.big.n) + ' <small style="font-size:14px">' + esc(L(p.big.unit) || '') + '</small></b><span>' + esc(L(p.big.label)) + '</span></div>' : '') +
      '<div><b dir="ltr">' + esc(p.brand.split(' · ')[0]) + '</b><span>' + t('fBrand') + '</span></div>' +
      (goal ? '<div><b style="font-family:var(--ui);font-size:18px">' + esc(L(goal.name)) + '</b><span>' + t('fGoal') + '</span></div>' : '') + '</div></div>'],
    ['facts', 'tFacts', factsPanel],
    ['use', 'tUse', '<div style="display:flex;align-items:center;gap:20px;max-width:760px"><span class="trust__icon" style="width:72px;height:72px">' + ic('clock', 34) + '</span><p class="read" style="font-size:18px">' + esc(L(p.usage)) + '</p></div>'],
    ['warn', 'tWarn', '<ul class="read" style="margin:0;padding-inline-start:22px">' + L(p.warnings).map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>']
  ];
  var tabsHTML = '<section class="ptabs panel" aria-label="' + esc(L(p.name)) + '"><div class="ptabs__list" role="tablist">' + tabs.map(function (tb, i) {
    return '<button type="button" role="tab" id="tab-' + tb[0] + '" aria-controls="panel-' + tb[0] + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + t(tb[1]) + '</button>';
  }).join('') + '</div>' + tabs.map(function (tb, i) {
    return '<div class="ptabs__panel" role="tabpanel" id="panel-' + tb[0] + '" aria-labelledby="tab-' + tb[0] + '"' + (i ? ' hidden' : '') + '>' + tb[2] + '</div>';
  }).join('') + '<div class="ptabs__panel" style="padding-top:0"><p class="fine" style="margin:0">' + esc(t('labelNote')) + '</p></div></section>';

  // routine: this product + two from other goals
  var others = NV.products.filter(function (x) { return x.id !== p.id && x.featured && !x.goals.some(function (g) { return p.goals.indexOf(g) > -1; }); });
  var pref = { sleep: ['calmag', 'bcomplex'], heart: ['mag', 'csilver'], kids: ['redoxon', 'cadults'], women: ['mag', 'cadults'], bones: ['mag', 'cgn'], immunity: ['cgn', 'mag'], energy: ['mag', 'cgn'], fifty: ['cgn', 'calmag'] }[p.goals[0]];
  var routineIds = (pref || []).filter(function (id) { var x = NV.byId(id); return id !== p.id && x && !x.hidden; });
  others.forEach(function (x) { if (routineIds.length < 2 && routineIds.indexOf(x.id) === -1) routineIds.push(x.id); });
  var routine = [p].concat(routineIds.slice(0, 2).map(NV.byId));
  var routineTotal = routine.reduce(function (a, x) { return a + x.price; }, 0);
  var routineHTML = '<section class="routine" aria-labelledby="h-routine"><h2 id="h-routine">' + t('routine') + '</h2><div class="routine__row">' +
    routine.map(function (x, i) {
      return (i ? '<span class="routine__plus">' + ic('plus', 20) + '</span>' : '') + '<a class="routine__item" href="product.html?id=' + x.id + '"><img src="' + NV.img(x.img) + '" alt="" loading="lazy"><b>' + esc(L(x.name)) + '</b>' + NV.money(x.price) + '</a>';
    }).join('') +
    '<div class="routine__total"><span class="muted">' + t('routineTotal') + '</span><span style="font-size:30px;color:var(--em9)">' + NV.money(routineTotal) + '</span>' +
    '<button type="button" class="btn btn--primary" data-add="' + routine.map(function (x) { return x.id; }).join(',') + '">' + t('addAll') + '</button></div></div></section>';

  var reviews = '<section class="reviews panel" aria-labelledby="h-rev"><div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap"><div class="reviews__stars">' + [1, 2, 3, 4, 5].map(function () { return ic('star', 22); }).join('') + '</div>' +
    '<div><h2 id="h-rev" style="font-size:20px">' + t('reviews') + '</h2><p class="muted">' + t('noReviews') + '</p></div></div>' +
    '<button type="button" class="btn btn--outline" id="review">' + t('writeReview') + '</button></section>';

  var related = NV.products.filter(function (x) { return x.id !== p.id && routineIds.slice(0, 2).indexOf(x.id) === -1 && (x.brand === p.brand || x.goals.some(function (g) { return p.goals.indexOf(g) > -1; })); });
  NV.products.forEach(function (x) { if (related.length < 4 && x.id !== p.id && related.indexOf(x) === -1 && x.featured) related.push(x); });
  var relatedHTML = '<section class="section" aria-labelledby="h-rel">' + NV.sectionHead(t('related'), null, t('viewAll'), 'shop.html').replace('<h2>', '<h2 id="h-rel">') +
    '<div class="grid-products">' + related.slice(0, 4).map(function (x) { return NV.cardHTML(x); }).join('') + '</div></section>';

  NV.mount({
    title: L(p.name),
    body: '<div class="wrap"><nav class="crumbs" aria-label="breadcrumb"><a href="index.html">' + t('home') + '</a>' + ic('chev', 14, 'flip') +
      (goal ? '<a href="shop.html?goal=' + goal.id + '">' + esc(L(goal.name)) + '</a>' + ic('chev', 14, 'flip') : '') + '<span aria-current="page">' + esc(L(p.name)) + '</span></nav>' +
      '<div class="pdp">' + gallery + info + '</div>' + tabsHTML + routineHTML + reviews + relatedHTML + '</div>'
  });

  // gallery
  document.querySelectorAll('[data-thumb]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-thumb]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      document.querySelectorAll('#gmain [data-view]').forEach(function (v) { v.hidden = v.dataset.view !== b.dataset.thumb; });
    });
  });
  // quantity
  var qty = 1, qtyOut = document.getElementById('qty'), add = document.getElementById('add'), buy = document.getElementById('buynow');
  function setQty(n) {
    qty = Math.max(1, Math.min(Math.max(max, 1), n)); qtyOut.textContent = qty; add.dataset.qty = qty; buy.dataset.qty = qty;
    document.getElementById('line').innerHTML = NV.money(p.price * qty);
    document.getElementById('dec').disabled = qty === 1; document.getElementById('inc').disabled = qty >= max;
  }
  document.getElementById('inc').addEventListener('click', function () { setQty(qty + 1); });
  setQty(1);
  document.getElementById('dec').addEventListener('click', function () { setQty(qty - 1); });
  // tabs (arrow keys move between tabs)
  var tabBtns = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function selectTab(btn) {
    tabBtns.forEach(function (b) { var on = b === btn; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).hidden = !on; });
    btn.focus();
  }
  tabBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { selectTab(b); });
    b.addEventListener('keydown', function (e) {
      var dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!dir) return;
      if (NV.lang === 'ar') dir = -dir;
      selectTab(tabBtns[(i + dir + tabBtns.length) % tabBtns.length]); e.preventDefault();
    });
  });
  document.getElementById('review').addEventListener('click', function () { NV.toast(t('reviewDemo')); });
});
