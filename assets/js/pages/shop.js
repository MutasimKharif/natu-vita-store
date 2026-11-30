/* Shop / category page with working filters, search and sorting */
NV.boot(function () {
  var t = NV.t, L = NV.L, esc = NV.esc, ic = NV.ic;
  var qp = new URLSearchParams(location.search);
  var list = function (k) { return (qp.get(k) || '').split(',').filter(Boolean); };
  var state = {
    q: qp.get('q') || '', goal: list('goal'), brand: list('brand'), form: list('form'),
    sale: qp.get('sale') === '1', min: qp.get('min') || '', max: qp.get('max') || '', sort: qp.get('sort') || 'rel'
  };

  function norm(s) {
    return String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْ‏]/g, '');
  }
  function haystack(p) {
    return norm([p.brand, p.name.ar, p.name.en, p.spec.ar, p.spec.en, p.latin].concat(p.goals.map(function (g) {
      var G = NV.goals.find(function (x) { return x.id === g; }); return G.name.ar + ' ' + G.name.en + ' ' + G.sub.ar + ' ' + G.sub.en;
    })).join(' '));
  }
  function matches(p, skip) {
    if (state.q && norm(state.q).split(/\s+/).some(function (w) { return haystack(p).indexOf(w) === -1; })) return false;
    if (skip !== 'goal' && state.goal.length && !p.goals.some(function (g) { return state.goal.indexOf(g) > -1; })) return false;
    if (skip !== 'brand' && state.brand.length && state.brand.indexOf(p.brand) === -1) return false;
    if (skip !== 'form' && state.form.length && state.form.indexOf(p.form) === -1) return false;
    if (state.sale && !p.was) return false;
    if (state.min !== '' && p.price < +state.min) return false;
    if (state.max !== '' && p.price > +state.max) return false;
    return true;
  }
  function results() {
    var r = NV.products.filter(function (p) { return matches(p); });
    var by = {
      low: function (a, b) { return a.price - b.price; }, high: function (a, b) { return b.price - a.price; },
      disc: function (a, b) { return NV.disc(b) - NV.disc(a); }, name: function (a, b) { return L(a.name).localeCompare(L(b.name), NV.lang); }
    }[state.sort];
    return by ? r.slice().sort(by) : r;
  }
  function count(key, val) { return NV.products.filter(function (p) { return matches(p, key) && (key === 'brand' ? p.brand === val : key === 'form' ? p.form === val : p.goals.indexOf(val) > -1); }).length; }

  function heading() {
    if (state.q) return { h: t('resultsFor') + ' «' + state.q + '»', p: '' };
    if (state.sale) return { h: t('offersPage'), p: t('offersSub') };
    if (state.goal.length === 1) { var g = NV.goals.find(function (x) { return x.id === state.goal[0]; }); if (g) return { h: L(g.name), p: L(g.sub) }; }
    if (state.brand.length === 1 && !state.goal.length) return { h: state.brand[0], p: t('shopSub') };
    return { h: t('shopTitle'), p: t('shopSub') };
  }

  function checks(name, items) {
    return items.map(function (it) {
      var id = name + '-' + it.v.replace(/\W/g, '');
      return '<label class="check" for="' + id + '"><input id="' + id + '" type="checkbox" name="' + name + '" value="' + esc(it.v) + '"' + (state[name].indexOf(it.v) > -1 ? ' checked' : '') + '>' +
        '<span' + (it.lat ? ' class="lat"' : '') + '>' + esc(it.label) + '</span><small data-count="' + name + ':' + esc(it.v) + '"></small></label>';
    }).join('');
  }

  var H = heading();
  var prices = NV.products.map(function (p) { return p.price; });
  var body = '<div class="wrap">' +
    '<nav class="crumbs" aria-label="breadcrumb"><a href="index.html">' + t('home') + '</a>' + ic('chev', 14, 'flip') + '<span aria-current="page">' + esc(H.h) + '</span></nav>' +
    '<div class="page-head"><h1>' + esc(H.h) + '</h1>' + (H.p ? '<p>' + esc(H.p) + '</p>' : '') + '</div>' +
    '<div class="shop">' +
    '<aside class="filters panel" id="filters" aria-label="' + t('filters') + '"><form id="ff" onsubmit="return false">' +
    '<div class="filters__head"><b>' + ic('filter', 20) + t('filters') + '</b><span><button type="button" class="linkbtn" id="clear">' + t('clearAll') + '</button> ' +
    '<button type="button" class="btn-icon filters__close" id="fclose" aria-label="' + t('close') + '">' + ic('x', 22) + '</button></span></div>' +
    '<fieldset class="fgroup"><legend>' + t('fGoal') + '</legend>' + checks('goal', NV.goals.map(function (g) { return { v: g.id, label: L(g.name) }; })) + '</fieldset>' +
    '<fieldset class="fgroup"><legend>' + t('fBrand') + '</legend>' + checks('brand', NV.brands.map(function (b) { return { v: b, label: b, lat: true }; })) + '</fieldset>' +
    '<fieldset class="fgroup"><legend>' + t('fForm') + '</legend>' + checks('form', Object.keys(NV.forms).map(function (f) { return { v: f, label: L(NV.forms[f]) }; })) + '</fieldset>' +
    '<fieldset class="fgroup"><legend>' + t('fPrice') + ' (' + L(NV.config.currency) + ')</legend><div class="prices">' +
    '<label>' + t('from') + '<input class="input" type="number" inputmode="numeric" min="0" name="min" placeholder="' + Math.min.apply(null, prices) + '" value="' + esc(state.min) + '"></label>' +
    '<label>' + t('to') + '<input class="input" type="number" inputmode="numeric" min="0" name="max" placeholder="' + Math.max.apply(null, prices) + '" value="' + esc(state.max) + '"></label></div></fieldset>' +
    '<label class="check fgroup" for="sale"><input id="sale" type="checkbox" name="sale"' + (state.sale ? ' checked' : '') + '><span><b>' + t('onSaleOnly') + '</b></span></label>' +
    '<button type="button" class="btn btn--primary btn--block filters__apply" id="fapply" style="position:fixed;bottom:16px;left:16px;right:16px;width:auto"></button>' +
    '</form></aside>' +
    '<div class="shop__main"><div class="toolbar panel"><button type="button" class="btn btn--outline btn--sm filters-toggle" id="fopen">' + ic('filter', 18) + t('showFilters') + '</button>' +
    '<span id="showing" class="muted" aria-live="polite"></span><div class="toolbar__sort"><label for="sort">' + t('sortBy') + '</label>' +
    '<select id="sort" class="input">' + [['rel', 'sRel'], ['low', 'sLow'], ['high', 'sHigh'], ['disc', 'sDisc'], ['name', 'sName']].map(function (o) {
      return '<option value="' + o[0] + '"' + (state.sort === o[0] ? ' selected' : '') + '>' + t(o[1]) + '</option>';
    }).join('') + '</select></div></div>' +
    '<div class="active-chips" id="chips"></div><div class="grid-products" id="grid"></div></div></div>' +
    '<section class="seo-text panel"><h2>' + t('catAboutTitle') + '</h2><p class="read">' + esc(t('catAbout')) + '</p></section></div>';

  NV.mount({ title: H.h, body: body });

  function syncURL() {
    var p = {};
    if (state.q) p.q = state.q;
    ['goal', 'brand', 'form'].forEach(function (k) { if (state[k].length) p[k] = state[k].join(','); });
    if (state.sale) p.sale = '1';
    if (state.min !== '') p.min = state.min;
    if (state.max !== '') p.max = state.max;
    if (state.sort !== 'rel') p.sort = state.sort;
    history.replaceState(null, '', NV.url('shop.html', p));
  }

  function render() {
    var r = results();
    document.getElementById('grid').innerHTML = r.length ? r.map(function (p) { return NV.cardHTML(p); }).join('') :
      '<div class="empty panel" style="grid-column:1/-1"><i>' + ic('search', 36) + '</i><h2>' + t('noResults') + '</h2><p class="muted">' + t('noResultsHint') + '</p>' +
      '<button type="button" class="btn btn--outline" data-clear>' + t('clearAll') + '</button></div>';
    document.getElementById('showing').innerHTML = t('showing', { n: '<b class="num">' + r.length + '</b>', t: '<b class="num">' + NV.products.length + '</b>' });
    document.getElementById('fapply').textContent = t('showing', { n: r.length, t: NV.products.length });
    document.querySelectorAll('[data-count]').forEach(function (el) { var k = el.dataset.count.split(':'); el.textContent = count(k[0], k.slice(1).join(':')); });
    var chips = [];
    if (state.q) chips.push(['q', '', '«' + state.q + '»']);
    state.goal.forEach(function (g) { var G = NV.goals.find(function (x) { return x.id === g; }); if (G) chips.push(['goal', g, L(G.name)]); });
    state.brand.forEach(function (b) { chips.push(['brand', b, b]); });
    state.form.forEach(function (f) { if (NV.forms[f]) chips.push(['form', f, L(NV.forms[f])]); });
    if (state.sale) chips.push(['sale', '', t('onSaleOnly')]);
    if (state.min !== '' || state.max !== '') chips.push(['price', '', (state.min || '0') + ' – ' + (state.max || '∞') + ' ' + L(NV.config.currency)]);
    document.getElementById('chips').innerHTML = chips.map(function (c) {
      return '<button type="button" data-chip="' + c[0] + '" data-val="' + esc(c[1]) + '">' + esc(c[2]) + ic('x', 14) + '</button>';
    }).join('');
    syncURL();
  }

  var form = document.getElementById('ff');
  form.addEventListener('change', function (e) {
    var el = e.target;
    if (el.type === 'checkbox' && el.name !== 'sale') state[el.name] = Array.prototype.map.call(form.querySelectorAll('input[name="' + el.name + '"]:checked'), function (x) { return x.value; });
    if (el.name === 'sale') state.sale = el.checked;
    render();
  });
  form.addEventListener('input', function (e) { if (e.target.name === 'min' || e.target.name === 'max') { state[e.target.name] = e.target.value; render(); } });
  document.getElementById('sort').addEventListener('change', function (e) { state.sort = e.target.value; render(); });

  function clearAll() {
    state = { q: '', goal: [], brand: [], form: [], sale: false, min: '', max: '', sort: state.sort };
    form.reset(); form.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.checked = false; });
    form.querySelectorAll('input[type=number]').forEach(function (c) { c.value = ''; });
    var q = document.getElementById('q'); if (q) q.value = '';
    render();
  }
  document.getElementById('clear').addEventListener('click', clearAll);
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-clear]')) clearAll();
    var c = e.target.closest('[data-chip]'); if (!c) return;
    var k = c.dataset.chip, v = c.dataset.val;
    if (k === 'q') { state.q = ''; document.getElementById('q').value = ''; }
    else if (k === 'sale') { state.sale = false; document.getElementById('sale').checked = false; }
    else if (k === 'price') { state.min = state.max = ''; form.elements.min.value = form.elements.max.value = ''; }
    else { state[k] = state[k].filter(function (x) { return x !== v; }); var box = form.querySelector('input[name="' + k + '"][value="' + v.replace(/"/g, '\\"') + '"]'); if (box) box.checked = false; }
    render();
  });
  var panel = document.getElementById('filters');
  document.getElementById('fopen').addEventListener('click', function () { panel.classList.add('is-open'); document.getElementById('fclose').focus(); });
  ['fclose', 'fapply'].forEach(function (id) { document.getElementById(id).addEventListener('click', function () { panel.classList.remove('is-open'); document.getElementById('fopen').focus(); }); });
  render();
});
