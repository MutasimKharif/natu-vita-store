/* =====================================================================
   Natu Vita — catalogue
   Prices are in SAR and INCLUDE 15% VAT. They are PROPOSED launch prices
   (benchmarked against Saudi pharmacies, Nov 2026) — replace with your own.
   "was" = crossed-out price. Leave it out when there is no real offer.
   Product claims follow the manufacturer labels; * = label claim.
   ===================================================================== */
window.NV = window.NV || {};

NV.goals = [
  { id: 'immunity', icon: 'shield', name: { ar: 'المناعة', en: 'Immunity' }, sub: { ar: 'فيتامين C · سيلينيوم', en: 'Vitamin C · Selenium' } },
  { id: 'heart', icon: 'drop', name: { ar: 'القلب والدماغ', en: 'Heart & Brain' }, sub: { ar: 'أوميغا 3', en: 'Omega-3' } },
  { id: 'bones', icon: 'figure', name: { ar: 'العظام والمفاصل', en: 'Bones & Joints' }, sub: { ar: 'كالسيوم · D3', en: 'Calcium · D3' } },
  { id: 'sleep', icon: 'moon', name: { ar: 'النوم والاسترخاء', en: 'Sleep & Relax' }, sub: { ar: 'مغنيسيوم', en: 'Magnesium' } },
  { id: 'energy', icon: 'bolt', name: { ar: 'الطاقة والحيوية', en: 'Energy & Vitality' }, sub: { ar: 'فيتامينات B', en: 'B vitamins' } },
  { id: 'kids', icon: 'spark', name: { ar: 'الأطفال', en: 'Kids' }, sub: { ar: 'شراب وأقراص', en: 'Syrups & tablets' } },
  { id: 'women', icon: 'flower', name: { ar: 'صحة المرأة', en: "Women's Health" }, sub: { ar: 'حمض الفوليك', en: 'Folic acid' } },
  { id: 'fifty', icon: 'sun', name: { ar: '+50 عاماً', en: 'Age 50+' }, sub: { ar: 'متعدد الفيتامينات', en: 'Multivitamins' } }
];

NV.forms = {
  tablets: { ar: 'أقراص', en: 'Tablets' },
  softgels: { ar: 'كبسولات هلامية', en: 'Softgels' },
  syrup: { ar: 'شراب', en: 'Syrup' },
  effervescent: { ar: 'أقراص فوارة', en: 'Effervescent' }
};

NV.badges = {
  vegan: { ar: 'نباتي', en: 'Vegan' },
  halal: { ar: 'حلال', en: 'Halal' },
  nongmo: { ar: 'خالٍ من المعدّل وراثياً', en: 'Non-GMO' },
  gmp: { ar: 'جودة GMP', en: 'GMP quality' },
  yeastfree: { ar: 'خالٍ من الخميرة', en: 'Yeast-free' },
  fishgel: { ar: 'جيلاتين سمك', en: 'Fish gelatin' },
  distilled: { ar: 'مقطّر جزيئياً', en: 'Molecularly distilled' },
  lutein: { ar: 'مع اللوتين', en: 'With lutein' },
  kids: { ar: 'للأطفال', en: 'For kids' },
  teens: { ar: '+11 سنة', en: '11+ years' },
  fifty: { ar: '+50', en: '50+' }
};

const LABEL_DOSE = {
  ar: 'اتبع الجرعة الموصى بها على عبوة المنتج، أو حسب توجيهات الطبيب أو الصيدلي.',
  en: 'Follow the recommended dose on the pack, or as directed by your doctor or pharmacist.'
};
const STD_WARN = {
  ar: ['لا تتجاوز الجرعة اليومية الموصى بها.', 'استشر الطبيب قبل الاستخدام في حال الحمل أو الرضاعة أو تناول أدوية أو وجود حالة صحية.', 'يُحفظ بعيداً عن متناول الأطفال، في مكان بارد وجاف.'],
  en: ['Do not exceed the recommended daily dose.', 'Consult a doctor before use if pregnant, nursing, taking medication or managing a medical condition.', 'Keep out of reach of children. Store in a cool, dry place.']
};

NV.products = [
  {
    id: 'mag', brand: 'NOW Foods', img: 'now-magnesium-glycinate.webp', price: 119, was: 145,
    form: 'tablets', goals: ['sleep'], badges: ['vegan', 'halal', 'nongmo', 'gmp'], featured: true,
    name: { ar: 'مغنيسيوم جلايسينات عالي الامتصاص', en: 'Magnesium Glycinate — High Absorption' },
    latin: 'Magnesium Glycinate · 180 Tablets · 100 mg per tablet',
    spec: { ar: '180 قرص · 100 ملغ للقرص', en: '180 tablets · 100 mg per tablet' },
    big: { n: '100', unit: { ar: 'ملغ', en: 'mg' }, label: { ar: 'مغنيسيوم في كل قرص', en: 'magnesium per tablet' } },
    highlights: {
      ar: ['شكل مغنيسيوم عالي الامتصاص (جلايسينات)', 'يدعم صحة العضلات والأعصاب ووظائف القلب*', 'يدعم الجهاز العصبي*'],
      en: ['Highly absorbable glycinate form', 'Supports healthy muscle, nerve and heart functions*', 'Nervous system support*']
    },
    desc: {
      ar: 'يقدّم مغنيسيوم جلايسينات من NOW Foods المغنيسيوم مرتبطاً بالحمض الأميني جلايسين (بيسجلايسينات Albion™)، وهو شكل معروف بامتصاصه الجيد ولطفه على الجهاز الهضمي. أقراص نباتية حاصلة على شهادة حلال، خالية من المكونات المعدّلة وراثياً، ومصنّعة في منشأة معتمدة وفق ممارسات التصنيع الجيدة GMP.',
      en: 'NOW Foods Magnesium Glycinate delivers magnesium bound to the amino acid glycine (Albion™ bisglycinate), a form known for good absorption and for being gentle on the stomach. Vegan, halal-certified and non-GMO tablets made in a GMP-certified facility.'
    },
    facts: {
      serving: { ar: 'قرصان', en: '2 tablets' }, servings: '90',
      rows: [{ name: { ar: 'المغنيسيوم (عنصري) — من بيسجلايسينات المغنيسيوم Albion™', en: 'Magnesium (elemental) — from Albion™ magnesium bisglycinate' }, amount: '200 mg', dv: '48%' }]
    },
    usage: { ar: 'تناول قرصين مرة إلى مرتين يومياً مع الطعام.', en: 'Take 2 tablets 1 to 2 times daily with food.' },
    warnings: {
      ar: ['للبالغين فقط.', 'استشر الطبيب قبل الاستخدام في حال الحمل أو الرضاعة أو تناول أدوية أو وجود حالة صحية.', 'يُحفظ بعيداً عن متناول الأطفال.', 'قد يختلف لون الأقراص اختلافاً طبيعياً.', 'يُحفظ في مكان بارد وجاف بعد الفتح.'],
      en: ['For adult use only.', 'Consult a physician if pregnant/nursing, taking medication or have a medical condition.', 'Keep out of reach of children.', 'Natural color variation may occur.', 'Store in a cool, dry place after opening.']
    }
  },
  {
    id: 'cgn', brand: 'California Gold Nutrition', img: 'cgn-omega3-240.webp', price: 109, was: 129,
    form: 'softgels', goals: ['heart'], badges: ['fishgel', 'distilled'], featured: true,
    name: { ar: 'أوميغا 3 زيت سمك ممتاز', en: 'Omega-3 Premium Fish Oil' },
    latin: 'Omega-3 Premium Fish Oil · 240 Fish Gelatin Softgels',
    spec: { ar: '240 كبسولة هلامية · 180 EPA / 120 DHA', en: '240 softgels · 180 EPA / 120 DHA' },
    big: { n: '240', unit: { ar: 'كبسولة', en: 'softgels' }, label: { ar: 'في كل عبوة', en: 'in every bottle' } },
    highlights: {
      ar: ['180 ملغ EPA و120 ملغ DHA في كل كبسولة', 'زيت سمك مقطّر جزيئياً', 'كبسولات من جيلاتين السمك'],
      en: ['180 mg EPA and 120 mg DHA per softgel', 'Molecularly distilled fish oil', 'Fish-gelatin softgels']
    },
    desc: {
      ar: 'زيت سمك مركّز من California Gold Nutrition بكبسولات هلامية مصنوعة من جيلاتين السمك. يوفّر الحمضين الدهنيين EPA و DHA من أوميغا 3، ويُقطّر جزيئياً لتنقيته.',
      en: 'Concentrated fish oil from California Gold Nutrition in fish-gelatin softgels, providing the omega-3 fatty acids EPA and DHA. Molecularly distilled for purity.'
    },
    facts: {
      serving: { ar: 'كبسولة واحدة', en: '1 softgel' }, servings: null,
      rows: [{ name: { ar: 'EPA (حمض الإيكوسابنتاينويك)', en: 'EPA (eicosapentaenoic acid)' }, amount: '180 mg', dv: '†' },
             { name: { ar: 'DHA (حمض الدوكوساهيكسانويك)', en: 'DHA (docosahexaenoic acid)' }, amount: '120 mg', dv: '†' }]
    },
    usage: LABEL_DOSE, warnings: STD_WARN
  },
  {
    id: 'folic', brand: 'NOW Foods', img: 'now-folic-acid.webp', price: 45,
    form: 'tablets', goals: ['women'], badges: ['vegan', 'nongmo'],
    name: { ar: 'حمض الفوليك 800 مكغ مع فيتامين B12', en: 'Folic Acid 800 mcg with Vitamin B-12' },
    latin: 'Folic Acid 800 mcg with Vitamin B-12 · 250 Tablets',
    spec: { ar: '250 قرص', en: '250 tablets' },
    big: { n: '800', unit: { ar: 'مكغ', en: 'mcg' }, label: { ar: 'حمض الفوليك', en: 'folic acid' } },
    highlights: {
      ar: ['حمض الفوليك (فيتامين B9) مع فيتامين B12', 'يدعم الاستقلاب الصحي للهوموسيستين*', 'أقراص نباتية خالية من المعدّل وراثياً'],
      en: ['Folic acid (vitamin B9) with vitamin B12', 'Supports healthy homocysteine metabolism*', 'Vegan, non-GMO tablets']
    },
    desc: {
      ar: 'يجمع حمض الفوليك (فيتامين B9) مع فيتامين B12 في قرص واحد. يُنصح عادةً بحمض الفوليك قبل الحمل وخلاله — استشيري طبيبتك لتحديد الجرعة المناسبة لك.',
      en: 'Folic acid (vitamin B9) together with vitamin B12 in one tablet. Folic acid is commonly advised before and during pregnancy — ask your doctor about the right dose for you.'
    },
    usage: LABEL_DOSE, warnings: STD_WARN
  },
  {
    id: 'selenium', brand: 'NOW Foods', img: 'now-selenium.webp', price: 52,
    form: 'tablets', goals: ['immunity'], badges: ['vegan', 'yeastfree', 'nongmo'],
    name: { ar: 'سيلينيوم 100 مكغ خالٍ من الخميرة', en: 'Selenium 100 mcg, Yeast-Free' },
    latin: 'Selenium 100 mcg · Yeast Free · 100 Tablets',
    spec: { ar: '100 قرص', en: '100 tablets' },
    big: { n: '100', unit: { ar: 'مكغ', en: 'mcg' }, label: { ar: 'سيلينيوم في كل قرص', en: 'selenium per tablet' } },
    highlights: {
      ar: ['معدن أساسي بتركيز 100 مكغ', 'خالٍ من الخميرة', 'أقراص نباتية'],
      en: ['Essential mineral, 100 mcg', 'Yeast-free', 'Vegan tablets']
    },
    desc: {
      ar: 'السيلينيوم معدن نادر أساسي يحتاجه الجسم بكميات صغيرة. تركيبة NOW Foods خالية من الخميرة ومناسبة للنباتيين.',
      en: 'Selenium is an essential trace mineral the body needs in small amounts. This NOW Foods formula is yeast-free and suitable for vegans.'
    },
    usage: LABEL_DOSE, warnings: STD_WARN
  },
  {
    id: 'bcomplex', brand: '21st Century', img: '21st-b-complex-c.webp', price: 35, was: 42,
    form: 'tablets', goals: ['energy', 'immunity'], badges: [], featured: true,
    name: { ar: 'فيتامين B المركّب مع فيتامين C', en: 'B-Complex plus Vitamin C' },
    latin: 'B-Complex plus Vitamin C · 100 Tablets',
    spec: { ar: '100 قرص', en: '100 tablets' },
    big: { n: '100', unit: { ar: 'قرص', en: 'tablets' }, label: { ar: 'في كل عبوة', en: 'in every bottle' } },
    highlights: {
      ar: ['مجموعة فيتامينات B مع فيتامين C', 'دعم الطاقة*'],
      en: ['B vitamins together with vitamin C', 'Energy support*']
    },
    desc: {
      ar: 'تركيبة من 21st Century تجمع فيتامينات B الأساسية مع فيتامين C في قرص يومي واحد.',
      en: 'A 21st Century formula combining the essential B vitamins with vitamin C in one daily tablet.'
    },
    usage: LABEL_DOSE, warnings: STD_WARN
  },
  {
    id: 'calmag', brand: '21st Century', img: '21st-cal-mag-zinc-d3.webp', price: 32,
    form: 'tablets', goals: ['bones'], badges: [], featured: true,
    name: { ar: 'كالسيوم ومغنيسيوم وزنك مع فيتامين D3', en: 'Calcium Magnesium Zinc + D3' },
    latin: 'Calcium Magnesium Zinc + D3 · 90 Tablets',
    spec: { ar: '90 قرص', en: '90 tablets' },
    big: { n: '3+1', unit: { ar: '', en: '' }, label: { ar: 'ثلاثة معادن مع فيتامين D3', en: 'three minerals plus vitamin D3' } },
    highlights: {
      ar: ['ثلاثي المعادن المهم مع فيتامين D3', 'لدعم صحة العظام*'],
      en: ['The important trio of minerals plus vitamin D3', 'For bone health support*']
    },
    desc: {
      ar: 'يجمع الكالسيوم والمغنيسيوم والزنك مع فيتامين D3 في قرص واحد لدعم صحة العظام.',
      en: 'Calcium, magnesium and zinc with vitamin D3 in one tablet, for bone health support.'
    },
    usage: LABEL_DOSE, warnings: STD_WARN
  },
  {
    id: 'csilver', brand: 'Centrum', img: 'centrum-silver-50.webp', price: 34,
    form: 'tablets', goals: ['fifty', 'energy'], badges: ['fifty', 'lutein'], featured: true,
    name: { ar: 'سنتروم سيلفر للبالغين +50 مع اللوتين', en: 'Centrum Silver Adults 50+ with Lutein' },
    latin: 'Centrum Silver Adults 50+ · 30 Tablets',
    spec: { ar: '30 قرصاً', en: '30 tablets' },
    big: { n: 'A–Zn', unit: { ar: '', en: '' }, label: { ar: 'متكامل من A إلى الزنك', en: 'complete from A to Zinc' } },
    highlights: {
      ar: ['مصمم خصيصاً للبالغين فوق 50 عاماً', 'متكامل من فيتامين A إلى الزنك، مع اللوتين', 'لإطلاق الطاقة وصحة العظام والعين ووظائف القلب*'],
      en: ['Specially formulated for adults 50+', 'Complete from A to Zinc, with lutein', 'Energy release, bone, eye health and heart function*']
    },
    desc: {
      ar: 'مكمّل متعدد الفيتامينات والمعادن من سنتروم مصمم لاحتياجات البالغين فوق سن الخمسين، ويحتوي على اللوتين.',
      en: 'A Centrum multivitamin and multimineral formulated for the needs of adults over 50, with lutein.'
    },
    usage: LABEL_DOSE, warnings: STD_WARN
  },
  {
    id: 'cadults', brand: 'Centrum', img: 'centrum-adults.webp', price: 30,
    form: 'tablets', goals: ['immunity', 'energy'], badges: ['lutein'],
    name: { ar: 'سنتروم للبالغين متعدد الفيتامينات مع اللوتين', en: 'Centrum Adults Multivitamin with Lutein' },
    latin: 'Centrum Adults · 30 Tablets',
    spec: { ar: '30 قرصاً', en: '30 tablets' },
    big: { n: 'A–Zn', unit: { ar: '', en: '' }, label: { ar: 'متكامل من A إلى الزنك', en: 'complete from A to Zinc' } },
    highlights: {
      ar: ['مصمم خصيصاً للبالغين', 'متكامل من فيتامين A إلى الزنك، مع اللوتين', 'لإطلاق الطاقة ودعم المناعة وصحة العين*'],
      en: ['Specially formulated for adults', 'Complete from A to Zinc, with lutein', 'Energy release, immunity support and eye health*']
    },
    desc: {
      ar: 'مكمّل يومي متعدد الفيتامينات والمعادن من سنتروم للبالغين، يحتوي على اللوتين.',
      en: 'A daily Centrum multivitamin and multimineral for adults, with lutein.'
    },
    usage: LABEL_DOSE, warnings: STD_WARN
  },
  {
    id: 'redoxon', brand: 'Redoxon', img: 'redoxon-vitc-1000.webp', price: 19,
    form: 'effervescent', goals: ['immunity'], badges: [], featured: true,
    name: { ar: 'ريدوكسون فيتامين C ‏1000 ملغ بنكهة البرتقال', en: 'Redoxon Vitamin C 1000 mg, Orange' },
    latin: 'Redoxon Vitamin C 1000 mg · 15 Effervescent Tablets',
    spec: { ar: '15 قرصاً فواراً', en: '15 effervescent tablets' },
    big: { n: '1000', unit: { ar: 'ملغ', en: 'mg' }, label: { ar: 'فيتامين C في كل قرص', en: 'vitamin C per tablet' } },
    highlights: {
      ar: ['1000 ملغ فيتامين C في كل قرص', 'أقراص فوارة تذوب في الماء', 'بنكهة البرتقال'],
      en: ['1000 mg vitamin C per tablet', 'Effervescent — dissolves in water', 'Orange flavour']
    },
    desc: {
      ar: 'أقراص ريدوكسون الفوارة بتركيز 1000 ملغ من فيتامين C وبنكهة البرتقال. يذاب القرص في كوب من الماء.',
      en: 'Redoxon effervescent tablets with 1000 mg vitamin C in orange flavour. Dissolve a tablet in a glass of water.'
    },
    usage: { ar: 'أذب قرصاً واحداً في كوب من الماء. اتبع الجرعة الموصى بها على العبوة.', en: 'Dissolve one tablet in a glass of water. Follow the recommended dose on the pack.' },
    warnings: STD_WARN
  },
  {
    id: 'jp', brand: 'JP · Jamjoom Pharma', img: 'jp-omega3-567.webp', price: 89, was: 126.5,
    form: 'softgels', goals: ['heart'], badges: [], featured: true,
    name: { ar: 'جي بي أوميغا 3 زيت السمك 567 ملغ', en: 'JP Omega-3 Fish Oil 567 mg' },
    latin: 'JP Omega-3 Fish Oil 567 mg · 60 Capsules',
    spec: { ar: '60 كبسولة هلامية', en: '60 softgel capsules' },
    big: { n: '567', unit: { ar: 'ملغ', en: 'mg' }, label: { ar: 'زيت سمك في كل كبسولة', en: 'fish oil per capsule' } },
    highlights: {
      ar: ['567 ملغ زيت سمك أوميغا 3 في كل كبسولة', 'لا يقل عن 170 ملغ EPA و85 ملغ DHA', 'كبسولة واحدة للحصة'],
      en: ['567 mg omega-3 fish oil per capsule', 'At least 170 mg EPA and 85 mg DHA', 'One capsule per serving']
    },
    desc: {
      ar: 'أوميغا 3 من جمجوم فارما بتركيز 567 ملغ من زيت السمك في كل كبسولة، تحتوي على ما لا يقل عن 170 ملغ EPA و85 ملغ DHA.',
      en: 'Omega-3 from Jamjoom Pharma with 567 mg fish oil per capsule, providing at least 170 mg EPA and 85 mg DHA.'
    },
    facts: {
      serving: { ar: 'كبسولة واحدة', en: '1 capsule' }, servings: '60',
      rows: [{ name: { ar: 'زيت السمك أوميغا 3', en: 'Omega-3 fish oil' }, amount: '567 mg', dv: '†' },
             { name: { ar: 'EPA (حد أدنى)', en: 'EPA (minimum)' }, amount: '170 mg', dv: '†' },
             { name: { ar: 'DHA (حد أدنى)', en: 'DHA (minimum)' }, amount: '85 mg', dv: '†' }]
    },
    usage: LABEL_DOSE, warnings: STD_WARN
  },
  {
    id: 'afsyrup', brand: 'Argivit', img: 'argivit-focus-syrup.webp', price: 79, was: 105,
    form: 'syrup', goals: ['kids'], badges: ['kids'], featured: true,
    name: { ar: 'أرجيفيت فوكس شراب للأطفال', en: 'Argivit Focus Syrup for Kids' },
    latin: 'Argivit Focus · 150 ml',
    spec: { ar: '150 مل', en: '150 ml' },
    big: { n: '150', unit: { ar: 'مل', en: 'ml' }, label: { ar: 'شراب للأطفال', en: 'syrup for kids' } },
    highlights: {
      ar: ['فوسفاتيديل سيرين وإل-أرجينين', 'فيتامينات ومعادن متعددة', 'شراب سائل محلّى'],
      en: ['Phosphatidylserine and L-arginine', 'Multivitamins and minerals', 'Sweetened liquid syrup']
    },
    desc: {
      ar: 'شراب أرجيفيت فوكس للأطفال يجمع الفوسفاتيديل سيرين وإل-أرجينين مع فيتامينات ومعادن متعددة.',
      en: 'Argivit Focus syrup for children combines phosphatidylserine and L-arginine with multiple vitamins and minerals.'
    },
    usage: { ar: 'اتبع الجرعة المناسبة لعمر الطفل كما هي مدونة على العبوة، أو حسب توجيهات الطبيب أو الصيدلي.', en: "Follow the dose for the child's age printed on the pack, or as directed by a doctor or pharmacist." },
    warnings: STD_WARN
  },
  {
    id: 'assyrup', brand: 'Argivit', img: 'argivit-smart-syrup.webp', price: 75, was: 100,
    form: 'syrup', goals: ['kids'], badges: ['kids'],
    name: { ar: 'أرجيفيت سمارت شراب للأطفال', en: 'Argivit Smart Syrup for Kids' },
    latin: 'Argivit Smart · 150 ml',
    spec: { ar: '150 مل', en: '150 ml' },
    big: { n: '150', unit: { ar: 'مل', en: 'ml' }, label: { ar: 'شراب للأطفال', en: 'syrup for kids' } },
    highlights: {
      ar: ['فوسفاتيديل سيرين وكولين', 'إل-كارنيتين وإل-أرجينين', 'فيتامينات ومعادن'],
      en: ['Phosphatidylserine and choline', 'L-carnitine and L-arginine', 'Vitamins and minerals']
    },
    desc: {
      ar: 'شراب أرجيفيت سمارت للأطفال يحتوي على الفوسفاتيديل سيرين والكولين وإل-كارنيتين وإل-أرجينين مع الفيتامينات والمعادن.',
      en: 'Argivit Smart syrup for children with phosphatidylserine, choline, L-carnitine and L-arginine, plus vitamins and minerals.'
    },
    usage: { ar: 'اتبع الجرعة المناسبة لعمر الطفل كما هي مدونة على العبوة، أو حسب توجيهات الطبيب أو الصيدلي.', en: "Follow the dose for the child's age printed on the pack, or as directed by a doctor or pharmacist." },
    warnings: STD_WARN
  },
  {
    id: 'aftabs', brand: 'Argivit', img: 'argivit-focus-tablets.webp', price: 79, was: 105,
    form: 'tablets', goals: ['kids'], badges: ['teens'],
    name: { ar: 'أرجيفيت فوكس أقراص لليافعين', en: 'Argivit Focus Tablets for Teens' },
    latin: 'Argivit Focus · 30 Tablets',
    spec: { ar: '30 قرصاً · من 11 سنة', en: '30 tablets · 11+ years' },
    big: { n: '11+', unit: { ar: '', en: '' }, label: { ar: 'سنة فما فوق', en: 'years and older' } },
    highlights: {
      ar: ['فوسفاتيديل سيرين وإل-أرجينين', 'فيتامينات ومعادن متعددة', 'قرص واحد يومياً من عمر 11 سنة'],
      en: ['Phosphatidylserine and L-arginine', 'Multivitamins and minerals', 'One tablet a day from age 11']
    },
    desc: {
      ar: 'أقراص أرجيفيت فوكس لليافعين والبالغين من عمر 11 سنة فما فوق، بتركيبة الفوسفاتيديل سيرين وإل-أرجينين مع الفيتامينات والمعادن.',
      en: 'Argivit Focus tablets for teens and adults aged 11 and over, with phosphatidylserine and L-arginine plus vitamins and minerals.'
    },
    usage: { ar: 'قرص واحد يومياً للبالغين واليافعين من عمر 11 سنة فما فوق، أو حسب توجيهات الطبيب.', en: 'One tablet daily for adults and children aged 11 and over, or as directed by a doctor.' },
    warnings: STD_WARN
  }
];

NV.brands = ['NOW Foods', 'California Gold Nutrition', '21st Century', 'Centrum', 'Redoxon', 'Argivit', 'JP · Jamjoom Pharma'];
