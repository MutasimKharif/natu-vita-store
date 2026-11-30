<?php
/**
 * POST: place an order for the signed-in customer.
 * Prices, stock, discounts and totals are always recalculated here from the
 * database — whatever the browser sends for prices is ignored.
 */
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

$u = require_user();
$b = require_post();

$items = $b['items'] ?? null;
if (!is_array($items) || !$items || count($items) > 50) fail('cart_empty');

$qty = [];
foreach ($items as $it) {
    $id = is_array($it) ? (string)($it['id'] ?? '') : '';
    $q = is_array($it) ? (int)($it['qty'] ?? 0) : 0;
    if (!preg_match('/^[a-z0-9_-]{1,32}$/', $id) || $q < 1 || $q > 20) fail('bad_item');
    $qty[$id] = min(20, ($qty[$id] ?? 0) + $q);
}

$name = str_in($b, 'name', 120);
$phone = norm_mobile(str_in($b, 'phone', 20));
$email = strtolower(str_in($b, 'email', 190)) ?: $u['email'];
$cityKey = (string)($b['city'] ?? '');
$city = in_array($cityKey, NV_SAMEDAY_CITIES, true) ? $cityKey : ($cityKey === 'other' ? str_in($b, 'cityName', 80) : '');
$district = str_in($b, 'district', 120);
$street = str_in($b, 'street', 200);
$ship = (string)($b['shipping'] ?? '');
$pay = (string)($b['payment'] ?? '');

$errors = [];
if (mb_strlen($name) < 3) $errors['name'] = 'err_name';
if (!$phone) $errors['mobile'] = 'err_mobile';
if (!valid_email($email)) $errors['email'] = 'err_email';
if ($city === '') $errors[$cityKey === 'other' ? 'cityName' : 'city'] = 'required';
if ($district === '') $errors['district'] = 'required';
if ($street === '') $errors['street'] = 'required';
if (!in_array($ship, NV_SHIPPING, true)) $errors['ship'] = 'required';
if ($ship === 'sameDay' && !in_array($cityKey, NV_SAMEDAY_CITIES, true)) $errors['ship'] = 'err_sameday_city';
if (!in_array($pay, NV_PAYMENTS, true)) $errors['pay'] = 'required';
if ($errors) fail('validation', 422, ['fields' => $errors]);

$pdo = db();
$pdo->beginTransaction();
try {
    $in = implode(',', array_fill(0, count($qty), '?'));
    $st = $pdo->prepare("SELECT id, name_ar, name_en, price, stock, is_active FROM products WHERE id IN ($in) FOR UPDATE");
    $st->execute(array_keys($qty));
    $rows = [];
    foreach ($st->fetchAll() as $r) $rows[$r['id']] = $r;

    $lines = [];
    $subtotal = 0.0;
    $problems = [];
    foreach ($qty as $id => $q) {
        $p = $rows[$id] ?? null;
        if (!$p || (int)$p['is_active'] !== 1) { $problems[$id] = 'unavailable'; continue; }
        if ((int)$p['stock'] < $q) { $problems[$id] = 'stock:' . (int)$p['stock']; continue; }
        $line = money((float)$p['price'] * $q);
        $subtotal += $line;
        $lines[] = [$id, $p['name_ar'], $p['name_en'], (float)$p['price'], $q, $line];
    }
    if ($problems) { $pdo->rollBack(); fail('stock', 409, ['items' => $problems]); }

    $subtotal = money($subtotal);
    $coupon = null;
    $code = str_in($b, 'coupon', 40);
    if ($code !== '') {
        $coupon = find_coupon($code);
        if (!$coupon) { $pdo->rollBack(); fail('validation', 422, ['fields' => ['coupon' => 'err_coupon']]); }
    }
    $discount = coupon_discount($coupon, $subtotal);
    $fee = shipping_fee($ship);
    $total = money(max(0, $subtotal - $discount) + ($fee ?? 0));
    $vat = money($total * NV_VAT / (1 + NV_VAT));
    $orderNo = unique_no('NV-', 'orders', 'order_no');
    $t = now();

    $pdo->prepare('INSERT INTO orders (order_no, user_id, status, payment_method, payment_status, shipping_method, customer_name, phone, email, city, district, street, notes,
                   subtotal, discount, coupon_code, shipping_fee, total, vat, created_at, updated_at)
                   VALUES (?, ?, \'new\', ?, \'pending\', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        ->execute([$orderNo, $u['id'], $pay, $ship, $name, $phone, $email, $city, $district, $street, str_in($b, 'notes', 500) ?: null,
                   $subtotal, $discount, $coupon ? $coupon['code'] : null, $fee, $total, $vat, $t, $t]);
    $oid = (int)$pdo->lastInsertId();
    $ins = $pdo->prepare('INSERT INTO order_items (order_id, product_id, name_ar, name_en, unit_price, qty, line_total) VALUES (?, ?, ?, ?, ?, ?, ?)');
    $dec = $pdo->prepare('UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ?');
    foreach ($lines as [$id, $ar, $en, $price, $q, $line]) {
        $ins->execute([$oid, $id, $ar, $en, $price, $q, $line]);
        $dec->execute([$q, $t, $id]);
    }
    $pdo->prepare('INSERT INTO order_events (order_id, status, note, created_at) VALUES (?, \'new\', NULL, ?)')->execute([$oid, $t]);
    if ($coupon) $pdo->prepare('UPDATE coupons SET times_used = times_used + 1 WHERE id = ?')->execute([$coupon['id']]);

    // Keep the customer's saved delivery details up to date (they ticked "save to my account").
    if (!empty($b['saveAddress'])) {
        $pdo->prepare('UPDATE users SET phone = ?, city = ?, district = ?, street = ?, updated_at = ? WHERE id = ?')
            ->execute([$phone, $city, $district, $street, $t, $u['id']]);
    }
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    throw $e;
}

respond(['ok' => true, 'order' => ['order_no' => $orderNo, 'total' => $total, 'vat' => $vat, 'subtotal' => $subtotal, 'discount' => $discount, 'shipping_fee' => $fee]]);
