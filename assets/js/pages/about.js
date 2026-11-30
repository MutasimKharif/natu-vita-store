/* About us: story, mission, vision and values */
NV.boot(function () {
  var t = NV.t, L = NV.L, esc = NV.esc, ic = NV.ic;

  var hero = '<section class="wrap">' + NV.crumbs([[t('aboutTitle')]]) + '<div class="ab-hero"><div class="ab-hero__copy">' +
    '<span class="kicker">' + t('aboutKicker') + '</span><h1>' + esc(t('aboutBandTitle')) + '</h1><p class="read">' + esc(t('aboutLead')) + '</p>' +
    '<div class="ab-hero__ctas"><a class="btn btn--primary btn--lg" href="shop.html">' + t('shopNow') + ic('arrow', 20, 'flip') + '</a>' +
    '<a class="btn btn--outline btn--lg" href="support.html">' + ic('headset', 20) + t('support') + '</a></div></div>' +
    '<div class="ab-hero__img"><img src="assets/img/brand-emboss.webp" alt="' + esc(L(NV.config.storeName)) + '"></div></div></section>';

  var mv = '<section class="wrap section" aria-label="' + esc(t('missionT') + ' · ' + t('visionT')) + '"><div class="ab-mv">' +
    '<article class="ab-mv__card ab-mv__card--mission"><i>' + ic('target', 30) + '</i><span class="mv__k">' + t('missionK') + '</span><h2>' + t('missionT') + '</h2><p>' + esc(t('missionP')) + '</p></article>' +
    '<article class="ab-mv__card ab-mv__card--vision"><i>' + ic('eye', 30) + '</i><span class="mv__k">' + t('visionK') + '</span><h2>' + t('visionT') + '</h2><p>' + esc(t('visionP')) + '</p></article>' +
    '</div></section>';

  var story = '<section class="wrap section"><div class="ab-story panel"><div><span class="kicker">OUR STORY</span><h2>' + t('aboutTitle') + '</h2></div>' +
    '<p class="read">' + esc(t('aboutStory')) + '</p></div></section>';

  var values = '<section class="wrap section" aria-labelledby="h-values">' + NV.sectionHead(t('valuesTitle')).replace('<h2>', '<h2 id="h-values">') +
    '<div class="ab-values">' + [['shield', 'v1'], ['flask', 'v2'], ['snow', 'v3'], ['globe', 'v4']].map(function (x, i) {
      return '<article class="ab-value panel"><span class="ab-value__n lat">0' + (i + 1) + '</span><i>' + ic(x[0], 24) + '</i><h3>' + t(x[1]) + '</h3><p>' + esc(t(x[1] + 's')) + '</p></article>';
    }).join('') + '</div></section>';

  var facts = '<section class="wrap section" aria-labelledby="h-facts"><div class="ab-facts"><h2 id="h-facts">' + t('factsTitle') + '</h2><dl>' +
    [[NV.products.length, 'fact1'], [NV.brands.length, 'fact2'], [NV.config.sameDayCities.length, 'fact3'], [4, 'fact4']].map(function (x) {
      return '<div><dt class="lat">' + x[0] + '</dt><dd>' + t(x[1]) + '</dd></div>';
    }).join('') + '</dl></div></section>';

  NV.mount({ title: t('aboutTitle'), band: false, body: hero + mv + story + values + facts });
});
