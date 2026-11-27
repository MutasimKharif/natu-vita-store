/* Information pages: about, shipping, returns, FAQ, privacy, terms, account, orders.
   Text in [brackets] is a placeholder to replace with your own policy. */
(function () {
  var t = NV.t, L = NV.L, esc = NV.esc, ic = NV.ic;
  var ph = function (s) { return '<span class="ph">' + s + '</span>'; };

  var PAGES = {
    about: { title: 'about', html: {
      ar: '<h2>من نحن</h2><p>ناتو فيتا متجر رقمي سعودي متخصص في الفيتامينات والمكملات الغذائية والتركيبات الطبيعية الموثوقة، يخدم المملكة العربية السعودية انطلاقاً من مفهوم «الحيوية الطبيعية تلتقي بعلم الصحة الحديث».</p>' +
        '<h2>ما الذي نقدمه</h2><ul><li>مكملات أصلية من علامات عالمية موثوقة.</li><li>تخزين وتوصيل مبرّد يحافظ على جودة الكبسولات الهلامية.</li><li>دفع محلي آمن: مدى وApple Pay وSTC Pay والبطاقات.</li><li>توصيل في نفس اليوم داخل الرياض وجدة والدمام.</li></ul>',
      en: '<h2>About us</h2><p>Natu Vita is a Saudi digital-first store for vitamins, dietary supplements and trusted natural formulations, serving the Kingdom around one idea: “Natural Vitality meets Modern Health Science”.</p>' +
        '<h2>What we offer</h2><ul><li>Genuine supplements from trusted global brands.</li><li>Chilled storage and delivery that protect softgel quality.</li><li>Secure local payment: mada, Apple Pay, STC Pay and cards.</li><li>Same-day delivery in Riyadh, Jeddah and Dammam.</li></ul>' } },
    shipping: { title: 'shippingPol', html: {
      ar: '<h2>التوصيل في نفس اليوم</h2><p>داخل الرياض وجدة والدمام نوصل الطلبات المؤكدة قبل ' + ph('[وقت آخر طلب]') + ' في اليوم نفسه، بعبوة مبرّدة.</p>' +
        '<h2>باقي مدن المملكة</h2><p>نشحن عبر أرامكس وسمسا خلال ' + ph('[عدد الأيام]') + ' أيام عمل.</p><h2>رسوم الشحن</h2><p>' + ph('[أضف رسوم الشحن وحد الشحن المجاني إن وجد]') + '</p>',
      en: '<h2>Same-day delivery</h2><p>In Riyadh, Jeddah and Dammam, orders confirmed before ' + ph('[cut-off time]') + ' are delivered the same day in a chilled pack.</p>' +
        '<h2>Rest of the Kingdom</h2><p>We ship with Aramex and SMSA within ' + ph('[number of]') + ' working days.</p><h2>Shipping fees</h2><p>' + ph('[Add your shipping fees and any free-shipping threshold]') + '</p>' } },
    returns: { title: 'returnsPol', html: {
      ar: '<h2>الاستبدال والاسترجاع</h2><p>' + ph('[اكتب سياسة الاستبدال والاسترجاع هنا، مثل مدة الطلب وحالة المنتج المقبولة وطريقة استرداد المبلغ]') + '</p><p>لأسباب صحية، قد لا يُقبل إرجاع المنتجات المفتوحة. ' + ph('[أكّد هذا الشرط]') + '</p>',
      en: '<h2>Exchanges & returns</h2><p>' + ph('[Write your exchange and return policy here: time window, accepted condition and how refunds are made]') + '</p><p>For health reasons, opened products may not be returnable. ' + ph('[Confirm this condition]') + '</p>' } },
    faq: { title: 'faq', html: {
      ar: '<h2>هل المنتجات أصلية؟</h2><p>نعم، نوفّر منتجات أصلية من علامات عالمية وموزعين معتمدين.</p><h2>لماذا التوصيل المبرّد؟</h2><p>الحرارة العالية قد تؤثر في الكبسولات الهلامية مثل أوميغا 3، لذلك نخزّن ونشحن ضمن سلسلة تبريد.</p>' +
        '<h2>ما طرق الدفع المتاحة؟</h2><p>مدى وApple Pay وSTC Pay والبطاقات الائتمانية.</p><h2>هل أحتاج لاستشارة طبية؟</h2><p>المكملات ليست بديلاً عن الدواء. استشر طبيبك أو الصيدلي قبل الاستخدام، خصوصاً أثناء الحمل أو الرضاعة أو مع أدوية أخرى.</p>',
      en: '<h2>Are the products genuine?</h2><p>Yes — genuine products from global brands and approved distributors.</p><h2>Why chilled delivery?</h2><p>High heat can affect softgels such as omega-3, so we store and ship them in a cold chain.</p>' +
        '<h2>Which payment methods can I use?</h2><p>mada, Apple Pay, STC Pay and credit cards.</p><h2>Do I need medical advice?</h2><p>Supplements are not a substitute for medicine. Ask your doctor or pharmacist before use, especially if pregnant, nursing or taking other medication.</p>' } },
    privacy: { title: 'privacy', html: {
      ar: '<h2>سياسة الخصوصية</h2><p>' + ph('[اكتب سياسة الخصوصية: البيانات التي تُجمع، وسبب جمعها، ومدة الاحتفاظ بها، وحقوق العميل، وفق نظام حماية البيانات الشخصية في المملكة]') + '</p>',
      en: '<h2>Privacy policy</h2><p>' + ph('[Write your privacy policy: data collected, why, how long it is kept and customer rights, in line with the Saudi Personal Data Protection Law]') + '</p>' } },
    terms: { title: 'terms', html: {
      ar: '<h2>الشروط والأحكام</h2><p>' + ph('[اكتب الشروط والأحكام الخاصة بالمتجر]') + '</p>',
      en: '<h2>Terms & conditions</h2><p>' + ph('[Write the store terms and conditions]') + '</p>' } },
    account: { title: 'accountTitle', html: null },
    orders: { title: 'myOrders', html: null }
  };

  var key = PAGES[NV.param('page')] ? NV.param('page') : 'about', pg = PAGES[key];
  var content;
  if (key === 'account') {
    content = '<p class="read">' + esc(t('accountText')) + '</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><a class="btn btn--primary" href="info.html?page=orders">' + t('myOrders') + '</a>' +
      '<a class="btn btn--outline" href="wishlist.html">' + t('wishlist') + '</a><button type="button" class="btn btn--outline" id="reset">' + t('resetDemo') + '</button></div>';
  } else if (key === 'orders') {
    var orders = NV.orders.all();
    content = orders.length ? '<div style="overflow-x:auto"><table class="orders-table"><thead><tr><th>' + t('orderNo') + '</th><th>' + t('date') + '</th><th>' + t('city') + '</th><th>' + t('items') + '</th><th>' + t('total') + '</th></tr></thead><tbody>' +
      orders.map(function (o) {
        return '<tr><td class="lat"><b>' + esc(o.no) + '</b></td><td class="lat">' + esc(new Date(o.date).toLocaleDateString(NV.lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB')) + '</td><td>' + esc(o.city) + '</td>' +
          '<td class="lat">' + o.items.reduce(function (a, i) { return a + i.qty; }, 0) + '</td><td>' + NV.money(o.total) + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="fine">' + t('demoNote') + '</p>' : '<p class="muted">' + t('noOrders') + '</p><a class="btn btn--primary" href="shop.html" style="margin-top:16px">' + t('startShopping') + '</a>';
  } else {
    content = L(pg.html);
  }

  var nav = ['about', 'shipping', 'returns', 'faq', 'privacy', 'terms'].map(function (k) {
    return '<a class="chip-btn' + (k === key ? ' is-active' : '') + '" href="info.html?page=' + k + '"' + (k === key ? ' aria-current="page"' : '') + '>' + t(PAGES[k].title) + '</a>';
  }).join('');

  NV.mount({ title: t(pg.title), body: '<div class="wrap"><nav class="crumbs" aria-label="breadcrumb"><a href="index.html">' + t('home') + '</a>' + ic('chev', 14, 'flip') +
    '<span aria-current="page">' + t(pg.title) + '</span></nav><div class="page-head"><h1>' + t(pg.title) + '</h1></div>' +
    '<div class="tabs-chips" style="margin:0 0 20px">' + nav + '</div><article class="prose panel">' + content + '</article></div>' });

  var r = document.getElementById('reset');
  if (r) r.addEventListener('click', function () { NV.resetDemo(); NV.toast(t('resetDone')); });
})();
