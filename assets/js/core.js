/* Natu Vita — language, cart, wishlist and helpers (saved in this browser) */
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
  NV.byId = function (id) { return NV.products.find(function (p) { return p.id === id; }); };
  NV.num = function (v) { return (Math.round(v * 100) / 100).toFixed(2).replace(/\.00$/, ''); };
  NV.money = function (v, cls) {
    var n = '<b class="num">' + NV.num(v) + '</b>';
    var c = '<span class="cur">' + NV.L(NV.config.currency) + '</span>';
    return '<span class="money ' + (cls || '') + '">' + (NV.lang === 'ar' ? n + ' ' + c : c + ' ' + n) + '</span>';
  };
  NV.disc = function (p) { return p.was ? Math.round((1 - p.price / p.was) * 100) : 0; };

  // ---- cart -------------------------------------------------------------
  NV.cart = {
    items: function () {
      return read(KEY.cart, []).filter(function (i) { return NV.byId(i.id); });
    },
    save: function (items) { write(KEY.cart, items); NV.emit('cart'); },
    add: function (id, qty) {
      var items = this.items(), it = items.find(function (i) { return i.id === id; });
      if (it) it.qty = Math.min(it.qty + (qty || 1), 20); else items.push({ id: id, qty: Math.min(qty || 1, 20) });
      this.save(items);
    },
    set: function (id, qty) {
      var items = this.items().map(function (i) { return i.id === id ? { id: id, qty: Math.max(1, Math.min(20, qty)) } : i; });
      this.save(items);
    },
    remove: function (id) { this.save(this.items().filter(function (i) { return i.id !== id; })); },
    clear: function () { this.save([]); write(KEY.coupon, null); },
    count: function () { return this.items().reduce(function (a, i) { return a + i.qty; }, 0); },
    subtotal: function () { return this.items().reduce(function (a, i) { return a + NV.byId(i.id).price * i.qty; }, 0); },
    coupon: function () { var c = read(KEY.coupon, null); return c && NV.config.coupons[c] ? c : null; },
    setCoupon: function (code) {
      code = (code || '').trim().toUpperCase();
      if (!code || !NV.config.coupons[code]) return false;
      write(KEY.coupon, code); NV.emit('cart'); return true;
    },
    clearCoupon: function () { write(KEY.coupon, null); NV.emit('cart'); },
    discount: function () {
      var c = this.coupon(); if (!c) return 0;
      var rule = NV.config.coupons[c], sub = this.subtotal();
      return Math.min(sub, rule.type === 'percent' ? sub * rule.value / 100 : rule.value);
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

  // ---- demo orders ------------------------------------------------------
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
