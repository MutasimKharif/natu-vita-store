/* Support centre: contact options, quick help, FAQ and a support request form */
NV.boot(function () {
  var t = NV.t, L = NV.L, esc = NV.esc, ic = NV.ic, field = NV.field;
  var online = NV.session.online, user = NV.session.user, c = NV.config.contact;
  var ph = function (s) { return '<span class="ph">' + esc(s) + '</span>'; };
  var isPh = function (s) { return /^\[.*\]$/.test(String(s)); };

  var contacts = [
    ['phone', 'callUs', c.phone, isPh(c.phone) ? null : 'tel:' + String(c.phone).replace(/\s/g, '')],
    ['wa', 'whatsapp', c.whatsapp, isPh(c.whatsapp) ? null : 'https://wa.me/' + String(c.whatsapp).replace(/\D/g, '')],
    ['mail', 'emailUs', c.email, isPh(c.email) ? null : 'mailto:' + c.email],
    ['clock', 'hours', L(c.hours), null]
  ].map(function (x) {
    var val = isPh(x[2]) ? ph(x[2]) : '<span dir="auto">' + esc(x[2]) + '</span>';
    var inner = '<i>' + ic(x[0], 24) + '</i><span class="ccard__t">' + t(x[1]) + '</span><span class="ccard__v">' + val + '</span>';
    return x[3] ? '<a class="ccard panel" href="' + esc(x[3]) + '"' + (x[0] === 'wa' ? ' target="_blank" rel="noopener"' : '') + '>' + inner + '</a>' : '<div class="ccard panel">' + inner + '</div>';
  }).join('');

  var quick = [
    ['box', 'qh_track', user ? 'account.html#orders' : 'login.html?next=account.html%23orders'],
    ['snow', 'qh_delivery', 'info.html?page=shipping'],
    ['refresh', 'qh_returns', 'info.html?page=returns'],
    ['card', 'qh_payment', '#faq-pay'],
    ['flask', 'qh_products', '#faq-use'],
    ['user', 'qh_account', user ? 'account.html#profile' : '#faq-account']
  ].map(function (x) {
    return '<a class="qcard" href="' + x[2] + '"><i>' + ic(x[0], 22) + '</i><span><b>' + t(x[1]) + '</b><small>' + t(x[1] + '_s') + '</small></span>' + ic('arrow', 18, 'flip qcard__go') + '</a>';
  }).join('');

  var FAQ = {
    ar: [
      ['track', 'كيف أتابع طلبي؟', 'سجّل الدخول وافتح «حسابي ← طلباتي» لترى حالة كل طلب خطوة بخطوة: جديد، مؤكد، قيد التجهيز، تم الشحن، تم التوصيل. يظهر رقم التتبع عند شحن الطلب.'],
      ['time', 'متى يصل طلبي؟', 'داخل الرياض وجدة والدمام نوصل في اليوم نفسه للطلبات المؤكدة قبل [وقت آخر طلب]. لباقي المدن نشحن عبر أرامكس وسمسا خلال [عدد الأيام] أيام عمل.'],
      ['cold', 'لماذا التوصيل المبرّد؟', 'الحرارة العالية قد تؤثر في الكبسولات الهلامية مثل أوميغا 3، لذلك نخزّن ونشحن ضمن سلسلة تبريد حتى باب منزلك.'],
      ['pay', 'ما طرق الدفع المتاحة؟', 'مدى و Apple Pay و STC Pay والبطاقات الائتمانية (فيزا وماستركارد). جميع الأسعار تشمل ضريبة القيمة المضافة 15%.'],
      ['return', 'هل يمكنني الاستبدال أو الاسترجاع؟', 'نعم وفق سياسة الاستبدال والاسترجاع. لأسباب صحية قد لا يُقبل إرجاع العبوات المفتوحة. أرسل طلب دعم واختر «استبدال أو استرجاع» مع رقم الطلب.'],
      ['use', 'كيف أعرف الجرعة المناسبة؟', 'اتبع الإرشادات المطبوعة على ملصق المنتج، واستشر طبيبك أو الصيدلي قبل الاستخدام، خصوصاً أثناء الحمل أو الرضاعة أو مع أدوية أخرى. المكملات ليست بديلاً عن الدواء.'],
      ['original', 'هل المنتجات أصلية؟', 'نعم، نوفّر منتجات أصلية من علامات عالمية وموزعين معتمدين فقط.'],
      ['account', 'نسيت كلمة المرور، ماذا أفعل؟', 'أرسل طلب دعم من النموذج أدناه واختر «الحساب»، وسنساعدك في استعادة الدخول بعد التحقق من هويتك.']
    ],
    en: [
      ['track', 'How do I follow my order?', 'Sign in and open “My account → My orders” to see each order step by step: new, confirmed, preparing, shipped, delivered. The tracking number appears once the order ships.'],
      ['time', 'When will my order arrive?', 'In Riyadh, Jeddah and Dammam we deliver the same day for orders confirmed before [cut-off time]. Elsewhere we ship with Aramex and SMSA within [number of] working days.'],
      ['cold', 'Why chilled delivery?', 'High heat can affect softgels such as omega-3, so we store and ship in a cold chain right to your door.'],
      ['pay', 'Which payment methods can I use?', 'mada, Apple Pay, STC Pay and credit cards (VISA and Mastercard). All prices include 15% VAT.'],
      ['return', 'Can I exchange or return an item?', 'Yes, under our exchange and return policy. For health reasons opened packs may not be returnable. Send a support request, choose “Exchange or return” and add your order number.'],
      ['use', 'How do I know the right dose?', 'Follow the directions on the product label and ask your doctor or pharmacist before use, especially if pregnant, nursing or taking other medication. Supplements are not a substitute for medicine.'],
      ['original', 'Are the products genuine?', 'Yes — only genuine products from global brands and approved distributors.'],
      ['account', 'I forgot my password. What do I do?', 'Send a support request below and choose “Account”. We will help you get back in after confirming it is you.']
    ]
  };
  var faq = L(FAQ).map(function (q) {
    var a = esc(q[2]).replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>');
    return '<details class="faq__item" id="faq-' + q[0] + '"><summary>' + esc(q[1]) + ic('plus', 20, 'faq__ic') + '</summary><p>' + a + '</p></details>';
  }).join('');

  var topics = ['order', 'product', 'delivery', 'payment', 'return', 'account', 'other'];
  var ticket = '<section class="ticket panel" id="ticket" aria-labelledby="h-ticket"><div class="ticket__head"><i>' + ic('chat', 26) + '</i><div><h2 id="h-ticket">' + t('ticketTitle') + '</h2>' +
    '<p class="muted">' + esc(t('ticketSub')) + '</p></div></div>' +
    (online ? '' : NV.offlineNote()) +
    (user ? '<div class="notice notice--who">' + ic('user', 20) + '<span>' + esc(user.name) + ' · <span dir="ltr">' + esc(user.email) + '</span></span></div>' : '') +
    '<form id="tk" novalidate><div class="fields">' +
    (user ? '' : field('name', t('fullName'), '<input class="input" id="name" name="name" autocomplete="name" required aria-describedby="name-err">') +
      field('email', t('email'), '<input class="input" id="email" name="email" type="email" autocomplete="email" dir="ltr" required aria-describedby="email-err">') +
      field('phone', t('phoneOpt'), '<div class="phone"><span>+966</span><input class="input" id="phone" name="phone" type="tel" inputmode="numeric" maxlength="10" autocomplete="tel-national" placeholder="05xxxxxxxx" aria-describedby="phone-err"></div>')) +
    field('topic', t('topic'), '<select class="input" id="topic" name="topic" required aria-describedby="topic-err"><option value="">' + t('chooseTopic') + '</option>' +
      topics.map(function (x) { return '<option value="' + x + '">' + t('tp_' + x) + '</option>'; }).join('') + '</select>') +
    field('order_no', t('orderNoOpt'), '<input class="input lat" id="order_no" name="order_no" dir="ltr" placeholder="NV-123456" maxlength="9" aria-describedby="order_no-err">') +
    field('subject', t('subject'), '<input class="input" id="subject" name="subject" maxlength="160" required aria-describedby="subject-err">', 'field-full') +
    field('message', t('message'), '<textarea class="input" id="message" name="message" rows="5" maxlength="4000" required aria-describedby="message-err"></textarea>', 'field-full') +
    '</div><p class="msg msg--bad" id="formerr" role="alert"></p>' +
    '<button type="submit" class="btn btn--primary btn--lg" id="send">' + ic('chat', 20) + t('sendTicket') + '</button></form></section>';

  NV.mount({ title: t('supTitle'), body:
    '<section class="sup-hero"><div class="wrap">' + NV.crumbs([[t('supTitle')]]) + '<div class="sup-hero__in"><div><span class="kicker">' + t('supKicker') + '</span>' +
    '<h1>' + esc(t('supTitle')) + '</h1><p class="read">' + esc(t('supSub')) + '</p>' +
    '<div class="sup-hero__ctas"><a class="btn btn--primary btn--lg" href="#ticket">' + ic('chat', 20) + t('ticketTitle') + '</a>' +
    (user ? '<a class="btn btn--outline btn--lg" href="account.html#tickets">' + t('myTickets') + '</a>' : '') + '</div></div>' +
    '<div class="sup-hero__art" aria-hidden="true"><i>' + ic('headset', 64) + '</i></div></div></div></section>' +
    '<div class="wrap"><div class="ccards">' + contacts + '</div>' +
    '<section class="section" aria-labelledby="h-quick">' + NV.sectionHead(t('quickHelp')).replace('<h2>', '<h2 id="h-quick">') + '<div class="qcards">' + quick + '</div></section>' +
    '<div class="sup-grid section"><section class="faq" id="faq" aria-labelledby="h-faq"><h2 id="h-faq">' + t('faqTitle') + '</h2>' + faq + '</section>' + ticket + '</div></div>' });

  var f = document.getElementById('tk'), el = f.elements, errBox = document.getElementById('formerr'), btn = document.getElementById('send');
  // Pre-fill from links such as "Need help with this order?"
  if (NV.param('topic') && topics.indexOf(NV.param('topic')) > -1) el.topic.value = NV.param('topic');
  if (/^NV-\d{6}$/.test(NV.param('order') || '')) el.order_no.value = NV.param('order');
  if (el.order_no.value && !el.subject.value) el.subject.value = t('orderNo') + ' ' + el.order_no.value;
  // Open a FAQ entry when its link is followed.
  function openHash() { var d = location.hash && document.querySelector('details' + location.hash); if (d) d.open = true; }
  window.addEventListener('hashchange', openHash); openHash();

  f.addEventListener('input', function (e) { var box = e.target.closest('.f.is-bad'); if (box) NV.setErr(box.id.slice(2), null); });

  function validate() {
    var v = function (n) { return el[n] ? (el[n].value || '').trim() : ''; }, ok = [];
    if (!user) {
      ok.push(NV.setErr('name', v('name').length < 3 ? 'err_name' : null));
      ok.push(NV.setErr('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email')) ? null : 'err_email'));
      ok.push(NV.setErr('phone', v('phone') && !NV.normMobile(v('phone')) ? 'err_mobile' : null));
    }
    ok.push(NV.setErr('topic', v('topic') ? null : 'required'));
    ok.push(NV.setErr('order_no', v('order_no') && !/^NV-\d{6}$/i.test(v('order_no')) ? 'err_order_no' : null));
    ok.push(NV.setErr('subject', v('subject').length < 3 ? 'required' : null));
    ok.push(NV.setErr('message', v('message').length < 10 ? 'err_message' : null));
    return ok.every(Boolean);
  }

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    errBox.textContent = '';
    if (!validate()) { var bad = f.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
    if (!online) { errBox.textContent = t('needServer'); return; }
    var body = { action: 'create', topic: el.topic.value, order_no: el.order_no.value.trim().toUpperCase(), subject: el.subject.value.trim(), message: el.message.value.trim() };
    if (!user) { body.name = el.name.value.trim(); body.email = el.email.value.trim(); body.phone = el.phone.value.trim(); }
    NV.busy(btn, true);
    NV.api('support.php', body).then(function (res) {
      NV.busy(btn, false);
      if (res.ok) {
        var box = document.getElementById('ticket');
        box.innerHTML = '<div class="done done--flat" role="status"><i>' + ic('check', 40) + '</i><h2>' + t('ticketDone') + '</h2>' +
          '<span class="muted">' + t('ticketNo') + '</span><span class="orderno">' + esc(res.data.ticket_no) + '</span>' +
          '<p class="muted">' + t('ticketDoneSub', { h: L(c.replyTime) }) + '</p>' +
          (user ? '<a class="btn btn--primary" href="account.html#tickets">' + t('myTickets') + '</a>' : '<a class="btn btn--outline" href="shop.html">' + t('continueShopping') + '</a>') + '</div>';
        box.scrollIntoView({ block: 'start' }); box.setAttribute('tabindex', '-1'); box.focus();
        return;
      }
      if (res.data.fields) { NV.showErrors(f, res.data.fields); return; }
      errBox.textContent = NV.errText(res);
    });
  });
});
