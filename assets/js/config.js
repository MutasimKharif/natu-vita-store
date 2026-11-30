/* =====================================================================
   Natu Vita — store settings
   Edit this file to change store-wide values. No build step needed:
   save, then refresh the browser.
   ===================================================================== */
window.NV = window.NV || {};

NV.config = {
  storeName: { ar: 'ناتو فيتا', en: 'Natu Vita' },
  defaultLang: 'ar',          // 'ar' (right-to-left) or 'en'
  currency: { ar: 'ر.س', en: 'SAR' },
  vatRate: 0.15,              // Saudi VAT. Prices in data.js already INCLUDE VAT.

  // Cities that get same-day chilled delivery (from the feasibility study).
  sameDayCities: ['riyadh', 'jeddah', 'dammam'],

  // Shipping fees in SAR. null = "confirmed at checkout" (no amount shown).
  // Set real numbers once your Salla shipping is configured, e.g. 25.
  shipping: {
    sameDay: { fee: null },   // same-day chilled delivery (3 cities)
    standard: { fee: null }   // Aramex / SMSA to the rest of the Kingdom
  },

  // Discount codes for the local demo only. Real coupons are created in
  // the Salla dashboard. Example (remove the // to enable):
  // coupons: { WELCOME10: { type: 'percent', value: 10 } },
  coupons: {},

  // Contact details shown in the footer. Replace the placeholders.
  contact: {
    phone: '[رقم الهاتف]',
    whatsapp: '[رقم واتساب]',
    email: '[البريد الإلكتروني]',
    hours: { ar: '[ساعات العمل]', en: '[Working hours]' },
    replyTime: { ar: '[مدة الرد، مثل 24 ساعة]', en: '[reply time, e.g. 24 hours]' },  // shown after a support request
    cr: '[رقم السجل التجاري]',
    vat: '[الرقم الضريبي]'
  },

  social: ['Snapchat', 'TikTok', 'Instagram', 'X']
};
