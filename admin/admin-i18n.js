/* Natu Vita admin panel — Arabic and English text (merged into the store's text) */
(function () {
  var A = {
    ar: {
      a_title: 'لوحة تحكم ناتو فيتا', a_admin: 'الإدارة', a_dash: 'نظرة عامة', a_orders: 'الطلبات', a_customers: 'العملاء', a_products: 'المنتجات والمخزون',
      a_coupons: 'كوبونات الخصم', a_tickets: 'تذاكر الدعم', a_settings: 'الإعدادات', a_viewStore: 'عرض المتجر', a_refresh: 'تحديث', a_menu: 'القائمة',
      a_loginTitle: 'دخول لوحة التحكم', a_loginSub: 'هذه الصفحة مخصّصة لفريق ناتو فيتا.', a_notAdmin: 'أنت مسجّل الدخول بحساب عميل. سجّل الخروج ثم ادخل بحساب الإدارة.',
      a_needServer: 'لوحة التحكم تحتاج تشغيل المتجر على خادم PHP وقاعدة MySQL (مثل WAMP). راجع ملف README.', a_backStore: 'العودة إلى المتجر',
      a_hello: 'مرحباً، {n}', a_loadErr: 'تعذّر تحميل البيانات.', a_retry: 'إعادة المحاولة',
      // dashboard
      a_salesMonth: 'مبيعات هذا الشهر', a_ordersMonth: '{n} طلب هذا الشهر', a_ordersToday: 'طلبات اليوم', a_toHandle: 'طلبات بانتظار التجهيز', a_toHandleS: 'جديد · مؤكد · قيد التجهيز',
      a_openTickets: 'تذاكر مفتوحة', a_openTicketsS: 'بانتظار رد الفريق', a_customersN: 'العملاء المسجّلون', a_newThisMonth: '+{n} هذا الشهر', a_lowStockN: 'منتجات منخفضة المخزون', a_lowStockS: 'عند {n} قطع أو أقل',
      a_sales14: 'المبيعات اليومية — آخر 14 يوماً', a_sales14S: 'بالريال، بدون الطلبات الملغاة', a_chartTable: 'جدول المبيعات اليومية', a_day: 'اليوم', a_sales: 'المبيعات',
      a_recent: 'أحدث الطلبات', a_viewAll: 'عرض الكل', a_lowStock: 'مخزون منخفض', a_lowStockNone: 'كل المنتجات فوق حد التنبيه.', a_left: 'متبقٍ {n}', a_restock: 'تحديث المخزون',
      a_ordersN: '{n} طلب',
      // lists
      a_all: 'الكل', a_activeOrders: 'قيد التنفيذ', a_searchOrders: 'رقم الطلب، الاسم، الجوال أو البريد', a_searchCustomers: 'الاسم، البريد أو الجوال', a_searchTickets: 'رقم التذكرة، الاسم، العنوان أو رقم الطلب',
      a_from: 'من تاريخ', a_to: 'إلى تاريخ', a_apply: 'بحث', a_clear: 'مسح', a_export: 'تصدير CSV', a_customer: 'العميل', a_items: 'القطع', a_payment: 'الدفع', a_status: 'الحالة',
      a_noResults: 'لا توجد نتائج مطابقة.', a_prev: 'السابق', a_next: 'التالي', a_pageOf: 'صفحة {p} من {n}', a_results: '{n} نتيجة',
      // order
      a_back: 'رجوع', a_manage: 'إدارة الطلب', a_orderStatus: 'حالة الطلب', a_payStatus: 'حالة الدفع', a_trackingNo: 'رقم التتبع (أرامكس / سمسا)', a_note: 'ملاحظة داخلية (اختياري)',
      a_noteHint: 'تظهر للفريق فقط في سجل الطلب.', a_save: 'حفظ التغييرات', a_saved: 'تم الحفظ', a_cancelWarn: 'إلغاء الطلب يعيد الكميات إلى المخزون ولا يمكن إعادة فتحه بعد ذلك.',
      a_cancelOrder: 'إلغاء الطلب نهائياً', a_orderCancelled: 'هذا الطلب ملغي ولا يمكن تعديل حالته.', a_history: 'سجل الطلب', a_created: 'تم إنشاء الطلب', a_print: 'طباعة الطلب',
      a_delivery: 'التوصيل', a_contactInfo: 'بيانات العميل', a_payMethod: 'طريقة الدفع', a_shipMethod: 'طريقة الشحن', a_coupon: 'الكوبون', a_unit: 'سعر الوحدة', a_qty: 'الكمية', a_lineTotal: 'الإجمالي',
      a_custOrders: 'عدد الطلبات: {n}', a_itemsTitle: 'منتجات الطلب', a_openCustomer: 'ملف العميل', a_by: 'بواسطة {n}', a_ev_tracking: 'تحديث رقم التتبع', a_ev_note: 'ملاحظة', a_ev_payment: 'الدفع: {s}', a_notesFromCustomer: 'ملاحظات العميل',
      a_printTitle: 'ملخص الطلب', a_printThanks: 'شكراً لتسوقك من ناتو فيتا.', a_vatIncluded: 'شامل ضريبة القيمة المضافة 15%: {v}', a_order_cancelled: 'الطلب ملغي ولا يمكن إعادة فتحه.',
      // customers
      a_spent: 'إجمالي المشتريات', a_lastOrder: 'آخر طلب', a_joined: 'تاريخ التسجيل', a_lastLogin: 'آخر دخول', a_accActive: 'نشط', a_accDisabled: 'موقوف', a_disable: 'إيقاف الحساب', a_enable: 'إعادة تفعيل الحساب',
      a_disableWarn: 'لن يتمكن العميل من تسجيل الدخول حتى تعيد تفعيل الحساب. طلباته السابقة تبقى كما هي.', a_confirmDisable: 'نعم، أوقف الحساب', a_cancel: 'تراجع', a_address: 'العنوان',
      a_marketing: 'يقبل الرسائل التسويقية', a_yes: 'نعم', a_no: 'لا', a_noOrdersYet: 'لا توجد طلبات.', a_noTicketsYet: 'لا توجد تذاكر.',
      // products
      a_product: 'المنتج', a_price: 'السعر', a_was: 'قبل الخصم', a_stock: 'المخزون', a_visible: 'ظاهر', a_sold: 'المبيعات', a_lowOnly: 'المخزون المنخفض فقط', a_searchProducts: 'ابحث باسم المنتج أو العلامة',
      a_productsNote: 'الأسماء والصور والأوصاف في الملف assets/js/data.js. هنا تتحكم بالسعر والمخزون والظهور في المتجر.', a_err_price: 'السعر أكبر من صفر، والسعر قبل الخصم أعلى من السعر أو فارغ.',
      a_hidden: 'مخفي', a_wasHint: 'فارغ = بدون خصم',
      // coupons
      a_newCoupon: 'كوبون جديد', a_editCoupon: 'تعديل الكوبون {c}', a_code: 'الكود', a_type: 'النوع', a_percent: 'نسبة مئوية %', a_fixed: 'مبلغ ثابت (ر.س)', a_value: 'القيمة',
      a_expires: 'تاريخ الانتهاء (اختياري)', a_used: 'مرات الاستخدام', a_edit: 'تعديل', a_delete: 'حذف', a_confirmDelete: 'تأكيد الحذف', a_noCoupons: 'لا توجد كوبونات بعد. أنشئ أول كوبون من النموذج.',
      a_err_coupon_rules: 'الكود من 3 إلى 40 حرفاً لاتينياً أو رقماً، والقيمة أكبر من صفر (النسبة 90% كحد أقصى).', a_err_coupon_taken: 'هذا الكود مستخدم في كوبون آخر.', a_noExpiry: 'بدون انتهاء',
      a_expired: 'منتهي', a_activeOpt: 'مفعّل', a_deleted: 'تم الحذف', a_newShort: 'جديد',
      // tickets
      a_awaiting: 'بانتظار ردنا', a_topic: 'الموضوع', a_updated: 'آخر تحديث', a_guest: 'زائر (بدون حساب)', a_replyTitle: 'الرد على العميل', a_afterReply: 'الحالة بعد الرد',
      a_sendReply: 'إرسال الرد', a_markResolved: 'تحديد كمحلولة', a_closeTicket: 'إغلاق', a_reopen: 'إعادة فتح', a_customerSays: 'العميل', a_teamSays: 'فريق ناتو فيتا',
      a_replyHint: 'يظهر ردك للعميل في صفحة حسابه. للزوار، تواصل أيضاً عبر البريد.', a_order: 'الطلب',
      // settings
      a_shipping: 'الشحن والمخزون', a_shipHint: 'اتركه فارغاً ليظهر للعميل «يُحدد عند الدفع».', a_sameFee: 'رسوم التوصيل المبرّد في نفس اليوم (ر.س)', a_stdFee: 'رسوم الشحن العادي (ر.س)',
      a_lowAlert: 'حد تنبيه المخزون المنخفض (قطعة)', a_admins: 'فريق الإدارة', a_addAdmin: 'إضافة مدير جديد', a_addAdminBtn: 'إضافة المدير', a_adminAdded: 'تمت إضافة المدير',
      a_newsletter: 'مشتركو النشرة البريدية', a_subscribers: '{n} مشترك', a_exports: 'تصدير البيانات (CSV)', a_exportsHint: 'ملفات تفتح في Excel وتدعم العربية.', a_exp_orders: 'كل الطلبات',
      a_exp_customers: 'العملاء', a_exp_news: 'النشرة البريدية', a_err_number: 'أدخل رقماً صحيحاً (0 أو أكثر).', a_email: 'البريد', a_since: 'منذ', a_noSubscribers: 'لا يوجد مشتركون بعد.', a_never: '—'
    },
    en: {
      a_title: 'Natu Vita admin', a_admin: 'Admin', a_dash: 'Overview', a_orders: 'Orders', a_customers: 'Customers', a_products: 'Products & stock',
      a_coupons: 'Discount codes', a_tickets: 'Support tickets', a_settings: 'Settings', a_viewStore: 'View store', a_refresh: 'Refresh', a_menu: 'Menu',
      a_loginTitle: 'Admin sign in', a_loginSub: 'This area is for the Natu Vita team.', a_notAdmin: 'You are signed in with a customer account. Sign out, then sign in with an admin account.',
      a_needServer: 'The admin panel needs the store running on PHP with a MySQL database (such as WAMP). See README.', a_backStore: 'Back to the store',
      a_hello: 'Hi, {n}', a_loadErr: 'Could not load the data.', a_retry: 'Try again',
      a_salesMonth: 'Sales this month', a_ordersMonth: '{n} orders this month', a_ordersToday: 'Orders today', a_toHandle: 'Orders to prepare', a_toHandleS: 'New · confirmed · preparing',
      a_openTickets: 'Open tickets', a_openTicketsS: 'Waiting for the team', a_customersN: 'Registered customers', a_newThisMonth: '+{n} this month', a_lowStockN: 'Low-stock products', a_lowStockS: 'At {n} units or fewer',
      a_sales14: 'Daily sales — last 14 days', a_sales14S: 'In SAR, cancelled orders excluded', a_chartTable: 'Daily sales table', a_day: 'Day', a_sales: 'Sales',
      a_recent: 'Latest orders', a_viewAll: 'View all', a_lowStock: 'Low stock', a_lowStockNone: 'Every product is above the alert level.', a_left: '{n} left', a_restock: 'Update stock',
      a_ordersN: '{n} orders',
      a_all: 'All', a_activeOrders: 'In progress', a_searchOrders: 'Order no., name, mobile or email', a_searchCustomers: 'Name, email or mobile', a_searchTickets: 'Ticket no., name, subject or order no.',
      a_from: 'From', a_to: 'To', a_apply: 'Search', a_clear: 'Clear', a_export: 'Export CSV', a_customer: 'Customer', a_items: 'Items', a_payment: 'Payment', a_status: 'Status',
      a_noResults: 'Nothing matches.', a_prev: 'Previous', a_next: 'Next', a_pageOf: 'Page {p} of {n}', a_results: '{n} results',
      a_back: 'Back', a_manage: 'Manage order', a_orderStatus: 'Order status', a_payStatus: 'Payment status', a_trackingNo: 'Tracking no. (Aramex / SMSA)', a_note: 'Internal note (optional)',
      a_noteHint: 'Only the team sees this, in the order history.', a_save: 'Save changes', a_saved: 'Saved', a_cancelWarn: 'Cancelling puts the items back in stock and the order cannot be reopened.',
      a_cancelOrder: 'Cancel this order', a_orderCancelled: 'This order is cancelled; its status can no longer change.', a_history: 'Order history', a_created: 'Order placed', a_print: 'Print order',
      a_delivery: 'Delivery', a_contactInfo: 'Customer details', a_payMethod: 'Payment method', a_shipMethod: 'Shipping', a_coupon: 'Coupon', a_unit: 'Unit price', a_qty: 'Qty', a_lineTotal: 'Total',
      a_custOrders: 'Orders: {n}', a_itemsTitle: 'Items', a_openCustomer: 'Customer profile', a_by: 'by {n}', a_ev_tracking: 'Tracking number updated', a_ev_note: 'Note', a_ev_payment: 'Payment: {s}', a_notesFromCustomer: 'Customer notes',
      a_printTitle: 'Order summary', a_printThanks: 'Thank you for shopping with Natu Vita.', a_vatIncluded: 'Includes 15% VAT: {v}', a_order_cancelled: 'The order is cancelled and cannot be reopened.',
      a_spent: 'Total spent', a_lastOrder: 'Last order', a_joined: 'Joined', a_lastLogin: 'Last sign-in', a_accActive: 'Active', a_accDisabled: 'Disabled', a_disable: 'Disable account', a_enable: 'Re-enable account',
      a_disableWarn: 'The customer will not be able to sign in until you re-enable the account. Past orders stay as they are.', a_confirmDisable: 'Yes, disable it', a_cancel: 'Keep it', a_address: 'Address',
      a_marketing: 'Accepts marketing email', a_yes: 'Yes', a_no: 'No', a_noOrdersYet: 'No orders.', a_noTicketsYet: 'No tickets.',
      a_product: 'Product', a_price: 'Price', a_was: 'Was', a_stock: 'Stock', a_visible: 'Visible', a_sold: 'Sold', a_lowOnly: 'Low stock only', a_searchProducts: 'Search by product or brand',
      a_productsNote: 'Names, photos and descriptions live in assets/js/data.js. Here you control price, stock and whether a product shows in the store.', a_err_price: 'Price must be above zero, and “was” higher than the price or empty.',
      a_hidden: 'Hidden', a_wasHint: 'Empty = no discount',
      a_newCoupon: 'New discount code', a_editCoupon: 'Edit {c}', a_code: 'Code', a_type: 'Type', a_percent: 'Percentage %', a_fixed: 'Fixed amount (SAR)', a_value: 'Value',
      a_expires: 'Expires on (optional)', a_used: 'Times used', a_edit: 'Edit', a_delete: 'Delete', a_confirmDelete: 'Confirm delete', a_noCoupons: 'No discount codes yet. Create the first one with the form.',
      a_err_coupon_rules: 'Code: 3–40 Latin letters or digits. Value above zero (90% at most for percentages).', a_err_coupon_taken: 'Another discount code already uses this code.', a_noExpiry: 'No expiry',
      a_expired: 'Expired', a_activeOpt: 'Active', a_deleted: 'Deleted', a_newShort: 'New',
      a_awaiting: 'Waiting for us', a_topic: 'Topic', a_updated: 'Updated', a_guest: 'Guest (no account)', a_replyTitle: 'Reply to the customer', a_afterReply: 'Status after replying',
      a_sendReply: 'Send reply', a_markResolved: 'Mark resolved', a_closeTicket: 'Close', a_reopen: 'Reopen', a_customerSays: 'Customer', a_teamSays: 'Natu Vita team',
      a_replyHint: 'Customers see your reply in their account. For guests, also follow up by email.', a_order: 'Order',
      a_shipping: 'Shipping & stock', a_shipHint: 'Leave empty to show “confirmed at checkout” to customers.', a_sameFee: 'Same-day chilled delivery fee (SAR)', a_stdFee: 'Standard shipping fee (SAR)',
      a_lowAlert: 'Low-stock alert level (units)', a_admins: 'Admin team', a_addAdmin: 'Add an admin', a_addAdminBtn: 'Add admin', a_adminAdded: 'Admin added',
      a_newsletter: 'Newsletter subscribers', a_subscribers: '{n} subscribers', a_exports: 'Export data (CSV)', a_exportsHint: 'Files open in Excel and keep Arabic text intact.', a_exp_orders: 'All orders',
      a_exp_customers: 'Customers', a_exp_news: 'Newsletter', a_err_number: 'Enter a valid number (0 or more).', a_email: 'Email', a_since: 'Since', a_noSubscribers: 'No subscribers yet.', a_never: '—'
    }
  };
  Object.assign(NV.strings.ar, A.ar);
  Object.assign(NV.strings.en, A.en);
})();
