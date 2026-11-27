/* Home page */
(function () {
  var t = NV.t, L = NV.L, esc = NV.esc, ic = NV.ic;
  var P = function (id) { return NV.byId(id); };

  var PICK_TABS = [
    { id: 'all', label: { ar: 'الكل', en: 'All' }, ids: NV.products.filter(function (p) { return p.featured; }).map(function (p) { return p.id; }) },
    { id: 'omega', label: { ar: 'أوميغا 3', en: 'Omega-3' }, ids: ['cgn', 'jp'] },
    { id: 'minerals', label: { ar: 'المعادن', en: 'Minerals' }, ids: ['mag', 'selenium', 'calmag'] },
    { id: 'vitamins', label: { ar: 'الفيتامينات', en: 'Vitamins' }, ids: ['csilver', 'cadults', 'bcomplex', 'redoxon', 'folic'] },
    { id: 'kids', label: { ar: 'الأطفال', en: 'Kids' }, ids: ['afsyrup', 'assyrup', 'aftabs'] }
  ];

  var mag = P('mag');
  var hero = '<section class="wrap hero" aria-label="' + esc(t('tagline')) + '"><div class="hero__box">' +
    '<div class="hero__copy"><span class="kicker">' + t('heroKicker') + '</span>' +
    '<h1>' + esc(t('heroTitle1')) + '<span>' + esc(t('heroTitle2')) + '</span></h1>' +
    '<p class="read">' + esc(t('heroText')) + '</p>' +
    '<div class="hero__ctas"><a class="btn btn--primary btn--lg" href="shop.html">' + t('shopNow') + ic('arrow', 20, 'flip') + '</a>' +
    '<a class="btn btn--outline btn--lg" href="#goals">' + t('byGoal') + '</a></div>' +
    '<div class="hero__mini"><span>' + ic('shield', 18) + t('t_original') + '</span><span>' + ic('snow', 18) + t('t_cold') + '</span><span>' + ic('card', 18) + t('t_pay') + '</span></div></div>' +
    '<div class="hero__art"><img class="hero__ghost" src="assets/img/logo-mark-light.png" alt="">' +
    '<div class="hero__label"><b>CURATED IN KSA</b><span>' + (NV.lang === 'ar' ? 'مختارة لأجلك' : 'Selected for you') + '</span></div>' +
    '<div class="arch"><div class="arch__in"><div class="arch__mark"><img src="assets/img/logo-mark.png" alt=""><span>NATU VITA</span></div>' +
    '<div class="arch__row"><img class="s1" src="' + NV.img(P('bcomplex').img) + '" alt="' + esc(P('bcomplex').brand + ' ' + L(P('bcomplex').name)) + '">' +
    '<img class="s2" src="' + NV.img(mag.img) + '" alt="' + esc(mag.brand + ' ' + L(mag.name)) + '">' +
    '<img class="s3" src="' + NV.img(P('cgn').img) + '" alt="' + esc(P('cgn').brand + ' ' + L(P('cgn').name)) + '"></div></div></div>' +
    '<a class="float-card" href="product.html?id=mag"><span class="float-card__txt"><small>NOW FOODS</small>' + esc(NV.lang === 'ar' ? 'مغنيسيوم جلايسينات' : 'Magnesium Glycinate') + NV.money(mag.price) + '</span>' +
    '<span class="float-card__go">' + ic('arrow', 18, 'flip') + '</span></a></div></div></section>';

  var trust = '<section class="wrap" aria-label="' + esc(t('tagline')) + '"><div class="trust">' +
    [['shield', 'trust1'], ['snow', 'trust2'], ['truck', 'trust3'], ['card', 'trust4']].map(function (x) {
      return '<div class="trust__item"><span class="trust__icon">' + ic(x[0], 24) + '</span><div><b>' + t(x[1]) + '</b><span>' + t(x[1] + 's') + '</span></div></div>';
    }).join('') + '</div></section>';

  var goals = '<section class="wrap section" id="goals" aria-labelledby="h-goals">' +
    NV.sectionHead(t('goalsTitle'), t('goalsSub'), t('allCats'), 'shop.html').replace('<h2>', '<h2 id="h-goals">') +
    '<div class="goals">' + NV.goals.map(function (g) {
      return '<a class="goal" href="shop.html?goal=' + g.id + '"><span class="goal__icon">' + ic(g.icon, 28) + '</span><b>' + esc(L(g.name)) + '</b><span>' + esc(L(g.sub)) + '</span></a>';
    }).join('') + '</div></section>';

  var picks = '<section class="wrap section" aria-labelledby="h-picks">' +
    NV.sectionHead(t('picksTitle'), t('picksSub'), t('viewAll'), 'shop.html').replace('<h2>', '<h2 id="h-picks">') +
    '<div class="tabs-chips" role="group" aria-label="' + esc(t('picksTitle')) + '">' + PICK_TABS.map(function (tab, i) {
      return '<button type="button" class="chip-btn" data-pick="' + tab.id + '" aria-pressed="' + (i === 0) + '">' + esc(L(tab.label)) + '</button>';
    }).join('') + '</div><div class="grid-products" id="picks"></div></section>';

  var promos = '<section class="wrap section"><div class="promos">' +
    '<div class="promo"><div class="promo__copy"><small>' + t('kidsKicker') + '</small><h3>' + esc(t('kidsTitle')) + '</h3><p class="read">' + esc(t('kidsText')) + '</p>' +
    '<a class="btn btn--dark" href="shop.html?goal=kids">' + t('kidsCta') + ic('arrow', 18, 'flip') + '</a></div>' +
    '<div class="promo__art"><div class="promo__window"><img src="' + NV.img(P('afsyrup').img) + '" alt="Argivit Focus"></div></div></div>' +
    '<div class="promo promo--em"><div class="promo__copy"><small>' + t('omegaKicker') + '</small><h3>' + esc(t('omegaTitle')) + '</h3><p class="read">' + esc(t('omegaText')) + '</p>' +
    '<a class="btn btn--cream" href="shop.html?goal=heart">' + t('omegaCta') + ic('arrow', 18, 'flip') + '</a></div>' +
    '<div class="promo__art"><div class="promo__window"><img src="' + NV.img(P('cgn').img) + '" alt="California Gold Nutrition Omega-3"><img src="' + NV.img(P('jp').img) + '" alt="JP Omega-3"></div></div></div>' +
    '</div></section>';

  var saleItems = NV.products.filter(function (p) { return p.was; }).sort(function (a, b) { return NV.disc(b) - NV.disc(a); }).slice(0, 4);
  var offers = '<section class="wrap section" aria-labelledby="h-offers">' +
    NV.sectionHead(t('offersTitle'), t('offersSub'), t('allOffers'), 'shop.html?sale=1').replace('<h2>', '<h2 id="h-offers">') +
    '<div class="offers">' + saleItems.map(function (p) {
      var d = NV.disc(p);
      return '<a class="offer" href="product.html?id=' + p.id + '"><img src="' + NV.img(p.img) + '" alt="" loading="lazy"><span class="offer__txt">' +
        '<span class="badge-sale">' + (NV.lang === 'ar' ? t('off') + ' ' + d + '%' : d + '% ' + t('off')) + '</span><b>' + esc(L(p.name)) + '</b>' + NV.price(p) + '</span></a>';
    }).join('') + '</div></section>';

  var brands = '<section class="wrap section" aria-labelledby="h-brands">' + NV.sectionHead(t('brandsTitle')).replace('<h2>', '<h2 id="h-brands">') +
    '<div class="brands">' + NV.brands.map(function (b) { return '<a href="shop.html?brand=' + encodeURIComponent(b) + '" dir="ltr">' + esc(b) + '</a>'; }).join('') + '</div></section>';

  var story = '<section class="wrap section" aria-labelledby="h-story"><div class="story"><div class="story__copy">' +
    '<span class="kicker">' + t('storyKicker') + '</span><h2 id="h-story">' + esc(t('storyTitle')) + '</h2><p class="read">' + esc(t('storyText')) + '</p>' +
    '<div class="story__pts">' + [['leaf', 'story1'], ['flask', 'story2'], ['snow', 'story3']].map(function (x) {
      return '<div class="story__pt"><i>' + ic(x[0], 22) + '</i><div><b>' + t(x[1]) + '</b><span>' + t(x[1] + 's') + '</span></div></div>';
    }).join('') + '</div><a class="btn btn--gold" href="info.html?page=about">' + t('aboutCta') + ic('arrow', 18, 'flip') + '</a></div>' +
    '<div class="story__img"><img src="assets/img/brand-emboss.webp" alt="' + esc(L(NV.config.storeName)) + '" loading="lazy"></div></div></section>';

  var news = '<section class="wrap section" aria-labelledby="h-news"><div class="newsletter"><div class="newsletter__intro"><i>' + ic('gift', 28) + '</i><div><h2 id="h-news">' + esc(t('nlTitle')) + '</h2><p class="muted">' + esc(t('nlText')) + '</p></div></div>' +
    '<form id="nl-form" novalidate><label for="nl" class="sr-only">' + t('email') + '</label><input id="nl" class="input input--pill" type="email" required placeholder="' + esc(t('emailPh')) + '" autocomplete="email">' +
    '<button type="submit" class="btn btn--primary">' + t('subscribe') + '</button><p class="msg msg--ok" id="nl-msg" role="status" style="flex-basis:100%"></p></form></div></section>';

  NV.mount({ body: hero + trust + goals + picks + promos + offers + brands + story + news });

  function renderPicks(id) {
    var tab = PICK_TABS.find(function (x) { return x.id === id; });
    document.getElementById('picks').innerHTML = tab.ids.map(function (pid) { return NV.cardHTML(NV.byId(pid)); }).join('');
    document.querySelectorAll('[data-pick]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.pick === id); });
  }
  renderPicks('all');
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-pick]'); if (b) renderPicks(b.dataset.pick); });

  document.getElementById('nl-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var inp = document.getElementById('nl'), msg = document.getElementById('nl-msg');
    if (!inp.checkValidity() || !inp.value) { msg.className = 'msg msg--bad'; msg.textContent = t('badEmail'); inp.focus(); return; }
    msg.className = 'msg msg--ok'; msg.textContent = t('subscribed'); inp.value = '';
  });
})();
