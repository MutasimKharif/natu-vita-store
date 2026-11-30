-- Natu Vita store — starting data (safe to run more than once)
-- Prices are PROPOSED launch prices in SAR incl. VAT; change them in the admin panel.

INSERT IGNORE INTO products (id, brand, name_ar, name_en, price, was_price, stock, is_active, updated_at) VALUES
  ('mag', 'NOW Foods', 'مغنيسيوم جلايسينات عالي الامتصاص', 'Magnesium Glycinate — High Absorption', 119.00, 145.00, 50, 1, NOW()),
  ('cgn', 'California Gold Nutrition', 'أوميغا 3 زيت سمك ممتاز', 'Omega-3 Premium Fish Oil', 109.00, 129.00, 50, 1, NOW()),
  ('folic', 'NOW Foods', 'حمض الفوليك 800 مكغ مع فيتامين B12', 'Folic Acid 800 mcg with Vitamin B-12', 45.00, NULL, 50, 1, NOW()),
  ('selenium', 'NOW Foods', 'سيلينيوم 100 مكغ خالٍ من الخميرة', 'Selenium 100 mcg, Yeast-Free', 52.00, NULL, 50, 1, NOW()),
  ('bcomplex', '21st Century', 'فيتامين B المركّب مع فيتامين C', 'B-Complex plus Vitamin C', 35.00, 42.00, 50, 1, NOW()),
  ('calmag', '21st Century', 'كالسيوم ومغنيسيوم وزنك مع فيتامين D3', 'Calcium Magnesium Zinc + D3', 32.00, NULL, 50, 1, NOW()),
  ('csilver', 'Centrum', 'سنتروم سيلفر للبالغين +50 مع اللوتين', 'Centrum Silver Adults 50+ with Lutein', 34.00, NULL, 50, 1, NOW()),
  ('cadults', 'Centrum', 'سنتروم للبالغين متعدد الفيتامينات مع اللوتين', 'Centrum Adults Multivitamin with Lutein', 30.00, NULL, 50, 1, NOW()),
  ('redoxon', 'Redoxon', 'ريدوكسون فيتامين C ‏1000 ملغ بنكهة البرتقال', 'Redoxon Vitamin C 1000 mg, Orange', 19.00, NULL, 50, 1, NOW()),
  ('jp', 'JP · Jamjoom Pharma', 'جي بي أوميغا 3 زيت السمك 567 ملغ', 'JP Omega-3 Fish Oil 567 mg', 89.00, 126.50, 50, 1, NOW()),
  ('afsyrup', 'Argivit', 'أرجيفيت فوكس شراب للأطفال', 'Argivit Focus Syrup for Kids', 79.00, 105.00, 50, 1, NOW()),
  ('assyrup', 'Argivit', 'أرجيفيت سمارت شراب للأطفال', 'Argivit Smart Syrup for Kids', 75.00, 100.00, 50, 1, NOW()),
  ('aftabs', 'Argivit', 'أرجيفيت فوكس أقراص لليافعين', 'Argivit Focus Tablets for Teens', 79.00, 105.00, 50, 1, NOW());

INSERT IGNORE INTO settings (k, v) VALUES
  ('ship_sameday_fee', ''),
  ('ship_standard_fee', ''),
  ('low_stock_alert', '10');
