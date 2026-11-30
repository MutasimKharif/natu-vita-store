/* Natu Vita — language, cart, wishlist, server connection and helpers */
window.NV = window.NV || {};

(function () {
  var KEY = { lang: 'nv_lang', cart: 'nv_cart', wish: 'nv_wish', orders: 'nv_orders', coupon: 'nv_coupon' };

  function read(k, fallback) {
    try { var v = localStorage.getItem(k); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
  }
  function write(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable: keep working in memory */ }
  }

  NV.lang = read(KEY.lang, NV.config.defaultLang) === 'en' ? 'en' : 'ar';
  NV.setLang = function (l) { write(KEY.lang, l); location.reload(); };
  NV.t = function (k, vars) {
    var s = (NV.strings[NV.lang] && NV.strings[NV.lang][k]) || NV.strings.ar[k] || k;
    if (vars) Object.keys(vars).forEach(function (v) { s = s.replace('{' + v + '}', vars[v]); });
    return s;
  };
  NV.L = function (obj) { return obj ? (obj[NV.lang] !== undefined ? obj[NV.lang] : obj.ar) : ''; };

  NV.esc = function (s) {
    return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  NV.param = function (k) { return new URLSearchParams(location.search).get(k); };
  // NV.products = what the shop lists; NV.allProducts also keeps items an admin hid (shown as sold out).
  NV.byId = function (id) { return (NV.allProducts || NV.products).find(function (p) { return p.id === id; }); };
  NV.num = function (v) { return (Math.round(v * 100) / 100).toFixed(2).replace(/\.00$/, ''); };
  NV.money = function (v, cls) {
    var n = '<b class="num">' + NV.num(v) + '</b>';
    var c = '<span class="cur">' + NV.L(NV.config.currency) + '</span>';
    return '<span class="money ' + (cls || '') + '">' + (NV.lang === 'ar' ? n + ' ' + c : c + ' ' + n) + '</span>';
  };
  NV.disc = function (p) { return p.was ? Math.round((1 - p.price / p.was) * 100) : 0; };
  NV.date = function (s, withTime) {
    if (!s) return '';
    var d = new Date(String(s).replace(' ', 'T'));
    if (isNaN(d)) return s;
    var o = { year: 'numeric', month: 'short', day: 'numeric' };
    if (withTime) { o.hour = '2-digit'; o.minute = '2-digit'; }
    return d.toLocaleString(NV.lang === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB', o);
  };
  // Saudi mobile → 05XXXXXXXX (accepts Arabic digits and +966). Same rule as the server.
  NV.normMobile = function (s) {
    var d = String(s || '').replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/\D/g, '');
    var m = /^(?:00966|966)?0?(5\d{8})$/.exec(d);
    return m ? '0' + m[1] : '';
  };
  NV.strongPw = function (p) { return p.length >= 8 && p.length <= 128 && /\p{L}/u.test(p) && /\d/.test(p); };
  // How many of a product can still be bought (20 per line at most).
  NV.maxQty = function (p) { return p && typeof p.stock === 'number' ? Math.max(0, Math.min(20, p.stock)) : 20; };
  NV.soldOut = function (p) { return NV.maxQty(p) === 0; };

  // ---- server connection (PHP + MySQL) -----------------------------------
  // When the store runs on WAMP the pages talk to the api/ folder. When it is
  // opened from the Node preview server or straight from disk, there is no PHP,
  // so NV.session.online stays false and the store keeps working as a demo.
  NV.apiBase = (document.body && document.body.dataset.api) || 'api/';
  NV.session = { online: false, user: null, csrf: '' };

  NV.api = function (path, body) {
    var opts = { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } };
    if (body !== undefined) {
      opts.method = 'POST';
      opts.headers['Content-Type'] = 'application/json';
      opts.headers['X-CSRF-Token'] = NV.session.csrf;
      opts.body = JSON.stringify(body);
    }
    return fetch(NV.apiBase + path, opts).then(function (r) {
      return r.text().then(function (txt) {
        var data; try { data = JSON.parse(txt); } catch (e) { data = { ok: false, error: 'server' }; }
        if (data.csrf) NV.session.csrf = data.csrf;
        return { ok: r.ok && data.ok !== false, status: r.status, data: data };
      });
    }, function () { return { ok: false, status: 0, data: { ok: false, error: 'offline' } }; });
  };
  // Turn an API error code into a message for the shopper.
  NV.errText = function (res) {
    var code = res && res.data && res.data.error ? res.data.error : 'server';
    var k = 'e_' + code;
    return NV.t(NV.strings.ar[k] ? k : NV.strings.ar[code] ? code : 'e_server');
  };

  function applySession(d) {
    NV.session.online = true;
    NV.session.user = d.user || null;
    NV.session.csrf = d.csrf || '';
    if (d.shipping) {
      NV.config.shipping.sameDay.fee = d.shipping.sameDay;
      NV.config.shipping.standard.fee = d.shipping.standard;
    }
    var live = d.products || {};
    NV.allProducts = NV.products;
    NV.products.forEach(function (p) {
      var x = live[p.id];
      if (!x) return;
      p.price = x.price;
      p.was = x.was && x.was > x.price ? x.was : undefined;
      p.stock = x.active ? x.stock : 0;
      p.hidden = !x.active;
    });
    NV.products = NV.products.filter(function (p) { return !p.hidden; });
  }

  // Load the session, then draw the page. Every page script runs through this.
  NV.boot = function (fn) {
    var run = function () { try { fn(); } catch (e) { if (window.console) console.error(e); } };
    if (location.protocol === 'file:') { run(); return; }
    var timer, done = false;
    var finish = function () { if (!done) { done = true; clearTimeout(timer); run(); } };
    timer = setTimeout(finish, 4000);
    fetch(NV.apiBase + 'session.php', { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.ok && !done) applySession(d); }, function () {})
      .then(finish);
  };

  // ---- cart -------------------------------------------------------------
  function couponRule() {
    var c = read(KEY.coupon, null);
    if (!c) return null;
    if (typeof c === 'string') c = NV.config.coupons[c] ? { code: c, type: NV.config.coupons[c].type, value: NV.config.coupons[c].value } : null;
    return c && c.code ? c : null;
  }
  NV.cart = {
    items: function () {
      return read(KEY.cart, []).filter(function (i) { var p = NV.byId(i.id); return p && !NV.soldOut(p); })
        .map(function (i) { return { id: i.id, qty: Math.min(i.qty, NV.maxQty(NV.byId(i.id))) }; });
    },
    save: function (items) { write(KEY.cart, items); NV.emit('cart'); },
    // Returns how many were actually added (0 when sold out or at the limit).
    add: function (id, qty) {
      var p = NV.byId(id), max = NV.maxQty(p); if (!p || !max) return 0;
      var items = this.items(), it = items.find(function (i) { return i.id === id; }), before = it ? it.qty : 0;
      if (it) it.qty = Math.min(it.qty + (qty || 1), max); else items.push({ id: id, qty: Math.min(qty || 1, max) });
      this.save(items);
      return (it ? it.qty : Math.min(qty || 1, max)) - before;
    },
    set: function (id, qty) {
      var max = NV.maxQty(NV.byId(id));
      var items = this.items().map(function (i) { return i.id === id ? { id: id, qty: Math.max(1, Math.min(max, qty)) } : i; });
      this.save(items);
    },
    remove: function (id) { this.save(this.items().filter(function (i) { return i.id !== id; })); },
    clear: function () { this.save([]); write(KEY.coupon, null); },
    count: function () { return this.items().reduce(function (a, i) { return a + i.qty; }, 0); },
    subtotal: function () { return this.items().reduce(function (a, i) { return a + NV.byId(i.id).price * i.qty; }, 0); },
    coupon: function () { var r = couponRule(); return r ? r.code : null; },
    // Resolves to true when the code is valid. Online, the server decides.
    setCoupon: function (code) {
      code = (code || '').trim().toUpperCase();
      if (!code) return Promise.resolve(false);
      if (NV.session.online) {
        return NV.api('coupon.php', { code: code }).then(function (res) {
          if (!res.ok) return false;
          write(KEY.coupon, res.data.coupon); NV.emit('cart'); return true;
        });
      }
      if (!NV.config.coupons[code]) return Promise.resolve(false);
      write(KEY.coupon, code); NV.emit('cart'); return Promise.resolve(true);
    },
    clearCoupon: function () { write(KEY.coupon, null); NV.emit('cart'); },
    discount: function () {
      var r = couponRule(); if (!r) return 0;
      var sub = this.subtotal();
      return Math.min(sub, r.type === 'percent' ? sub * r.value / 100 : r.value);
    },
    totals: function (shipFee) {
      var sub = this.subtotal(), d = this.discount(), ship = typeof shipFee === 'number' ? shipFee : 0;
      var total = Math.max(0, sub - d) + ship;
      return { sub: sub, discount: d, ship: ship, total: total, vat: total * NV.config.vatRate / (1 + NV.config.vatRate) };
    }
  };

  // ---- wishlist ---------------------------------------------------------
  NV.wish = {
    ids: function () { return read(KEY.wish, []).filter(function (id) { return NV.byId(id); }); },
    has: function (id) { return this.ids().indexOf(id) > -1; },
    toggle: function (id) {
      var ids = this.ids(), on = ids.indexOf(id) === -1;
      write(KEY.wish, on ? ids.concat(id) : ids.filter(function (x) { return x !== id; }));
      NV.emit('wish'); return on;
    }
  };

  // ---- demo orders (preview mode only, when there is no PHP server) -------
  NV.orders = {
    all: function () { return read(KEY.orders, []); },
    add: function (o) { var a = this.all(); a.unshift(o); write(KEY.orders, a); }
  };
  NV.resetDemo = function () { [KEY.cart, KEY.wish, KEY.orders, KEY.coupon].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); NV.emit('cart'); NV.emit('wish'); };

  // ---- tiny event bus ---------------------------------------------------
  var subs = {};
  NV.on = function (ev, fn) { (subs[ev] = subs[ev] || []).push(fn); };
  NV.emit = function (ev) { (subs[ev] || []).forEach(function (fn) { fn(); }); };
  window.addEventListener('storage', function () { NV.emit('cart'); NV.emit('wish'); });

  // ---- page language & direction ---------------------------------------
  document.documentElement.lang = NV.lang;
  document.documentElement.dir = NV.lang === 'ar' ? 'rtl' : 'ltr';
})();
