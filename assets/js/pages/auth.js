/* Sign in (login.html) and create account (signup.html) */
NV.boot(function () {
  var t = NV.t, esc = NV.esc, ic = NV.ic, field = NV.field;
  var mode = document.body.dataset.page === 'signup' ? 'signup' : 'login';
  var online = NV.session.online, user = NV.session.user;

  // Only allow going back to a page of this store after signing in.
  function nextUrl(u) {
    var n = NV.param('next') || '';
    var ok = /^(?:admin\/(?:index\.html)?|[a-z0-9_-]+\.html)(?:[?#][^\s]*)?$/i.test(n) && !/^(login|signup)\.html/i.test(n);
    return ok ? n : (u && u.role === 'admin' ? 'admin/' : 'account.html');
  }
  if (user) { location.replace(nextUrl(user)); return; }
  var keepNext = NV.param('next') ? '?next=' + encodeURIComponent(NV.param('next')) : '';

  var brand = '<aside class="auth__brand"><img class="auth__ghost" src="assets/img/logo-mark-light.png" alt="">' +
    '<span class="kicker">NATU VITA · ' + (NV.lang === 'ar' ? 'ناتو فيتا' : 'WELLNESS') + '</span>' +
    '<h2>' + esc(t('signupSub')) + '</h2>' +
    '<ul class="auth__perks">' + [['box', 'perk1'], ['bolt', 'perk2'], ['headset', 'perk3'], ['gift', 'perk4']].map(function (x) {
      return '<li><i>' + ic(x[0], 20) + '</i><span>' + t(x[1]) + '</span></li>';
    }).join('') + '</ul>' +
    '<div class="auth__mission"><span class="mv__k">' + t('missionK') + '</span><p>' + esc(t('missionP')) + '</p></div></aside>';

  var cities = ['riyadh', 'jeddah', 'dammam', 'other'];
  var form;
  if (mode === 'login') {
    form = '<form id="auth" class="auth__form" novalidate>' +
      field('email', t('email'), '<input class="input" id="email" name="email" type="email" autocomplete="email" dir="ltr" required aria-describedby="email-err">') +
      field('password', t('password'), NV.pwInput('password', 'current-password')) +
      '<a class="auth__forgot" href="support.html?topic=account#ticket">' + t('forgotPw') + '</a>' +
      '<p class="msg msg--bad" id="formerr" role="alert"></p>' +
      '<button type="submit" class="btn btn--primary btn--lg btn--block" id="go">' + ic('user', 20) + t('signIn') + '</button></form>' +
      '<p class="auth__switch">' + t('noAccount') + ' <a href="signup.html' + keepNext + '">' + t('signUp') + '</a></p>';
  } else {
    form = '<form id="auth" class="auth__form" novalidate><div class="fields">' +
      field('name', t('fullName'), '<input class="input" id="name" name="name" autocomplete="name" required aria-describedby="name-err">', 'field-full') +
      field('email', t('email'), '<input class="input" id="email" name="email" type="email" autocomplete="email" dir="ltr" required aria-describedby="email-err">', 'field-full') +
      field('mobile', t('mobile'), '<div class="phone"><span>+966</span><input class="input" id="mobile" name="mobile" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="05xxxxxxxx" maxlength="10" required aria-describedby="mobile-hint mobile-err"></div>', 'field-full', t('mobileHint')) +
      field('password', t('password'), NV.pwInput('password', 'new-password', 'password-hint password-err'), 'field-full', t('pwHint')) +
      '</div><details class="auth__more"><summary>' + ic('truck', 18) + t('addressOpt') + ic('chevd', 18, 'auth__chev') + '</summary><div class="fields">' +
      field('city', t('cityOpt'), '<select class="input" id="city" name="city"><option value="">' + t('chooseCity') + '</option>' +
        cities.map(function (c) { return '<option value="' + c + '">' + t(c === 'other' ? 'otherCity' : c) + '</option>'; }).join('') + '</select>') +
      field('cityName', t('cityName'), '<input class="input" id="cityName" name="cityName" autocomplete="address-level2">') +
      field('district', t('district'), '<input class="input" id="district" name="district">') +
      field('street', t('street'), '<input class="input" id="street" name="street" autocomplete="street-address">', 'field-full') +
      '</div></details>' +
      '<div class="f" id="f-terms"><label class="check"><input type="checkbox" id="terms" name="terms" required aria-describedby="terms-err"><span>' +
      t('terms_ok', { t: '<a href="info.html?page=terms" target="_blank">' + t('terms') + '</a>', p: '<a href="info.html?page=privacy" target="_blank">' + t('privacy') + '</a>' }) + '</span></label>' +
      '<span class="err" id="terms-err" aria-live="polite"></span></div>' +
      '<label class="check"><input type="checkbox" name="marketing"><span>' + t('marketingOpt') + '</span></label>' +
      '<p class="msg msg--bad" id="formerr" role="alert"></p>' +
      '<button type="submit" class="btn btn--primary btn--lg btn--block" id="go">' + t('signUp') + '</button></form>' +
      '<p class="auth__switch">' + t('haveAccount') + ' <a href="login.html' + keepNext + '">' + t('signIn') + '</a></p>';
  }

  var title = t(mode === 'login' ? 'loginTitle' : 'signupTitle');
  NV.mount({ title: t(mode === 'login' ? 'signIn' : 'signUp'), band: false, body: '<div class="wrap">' + NV.crumbs([[t(mode === 'login' ? 'signIn' : 'signUp')]]) +
    '<div class="auth"><section class="auth__card panel"><span class="auth__icon">' + ic(mode === 'login' ? 'lock' : 'user', 26) + '</span>' +
    '<h1>' + esc(title) + '</h1><p class="muted">' + esc(t(mode === 'login' ? 'loginSub' : 'signupSub')) + '</p>' +
    (online ? '' : NV.offlineNote()) + form + '</section>' + brand + '</div></div>' });

  var f = document.getElementById('auth'), el = f.elements, errBox = document.getElementById('formerr'), btn = document.getElementById('go');
  if (!online) { Array.prototype.forEach.call(el, function (x) { x.disabled = true; }); btn.disabled = true; return; }

  if (mode === 'signup') {
    var cityName = document.getElementById('f-cityName'); cityName.hidden = true;
    el.city.addEventListener('change', function () { cityName.hidden = el.city.value !== 'other'; });
  }

  function validate() {
    var v = function (n) { return (el[n].value || '').trim(); }, ok = [];
    ok.push(NV.setErr('email', !v('email') ? 'required' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email')) ? null : 'err_email'));
    if (mode === 'login') {
      ok.push(NV.setErr('password', el.password.value ? null : 'required'));
    } else {
      ok.unshift(NV.setErr('name', v('name').length < 3 ? 'err_name' : null));
      ok.push(NV.setErr('mobile', !v('mobile') ? 'required' : NV.normMobile(v('mobile')) ? null : 'err_mobile'));
      ok.push(NV.setErr('password', NV.strongPw(el.password.value) ? null : 'err_password'));
      ok.push(NV.setErr('terms', el.terms.checked ? null : 'err_terms'));
    }
    return ok.every(Boolean);
  }
  // Clear a field's error as soon as it is fixed.
  f.addEventListener('input', function (e) { var box = e.target.closest('.f.is-bad'); if (box) NV.setErr(box.id.slice(2), null); });
  f.addEventListener('change', function (e) { if (e.target.id === 'terms' && e.target.checked) NV.setErr('terms', null); });

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    errBox.textContent = '';
    if (!validate()) { var bad = f.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
    var body = mode === 'login'
      ? { action: 'login', email: el.email.value.trim(), password: el.password.value }
      : { action: 'signup', name: el.name.value.trim(), email: el.email.value.trim(), phone: el.mobile.value.trim(), password: el.password.value,
          terms: el.terms.checked, marketing: el.marketing.checked, lang: NV.lang, city: el.city.value, cityName: el.cityName.value.trim(),
          district: el.district.value.trim(), street: el.street.value.trim() };
    NV.busy(btn, true);
    NV.api('auth.php', body).then(function (res) {
      if (res.ok) { location.replace(nextUrl(res.data.user)); return; }
      NV.busy(btn, false);
      if (res.data.fields) {
        NV.showErrors(f, res.data.fields, { phone: 'mobile' });
        if (res.data.fields.email === 'err_email_taken') {
          document.getElementById('email-err').innerHTML = esc(t('err_email_taken')) + ' — <a href="login.html' + keepNext + '">' + t('signIn') + '</a>';
        }
        return;
      }
      errBox.textContent = NV.errText(res);
      if (mode === 'login') { el.password.value = ''; el.password.focus(); }
    });
  });
});
