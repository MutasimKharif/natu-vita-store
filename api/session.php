<?php
/** GET: who is signed in, the CSRF token, live prices/stock and shipping fees. */
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

$products = [];
foreach (db()->query('SELECT id, price, was_price, stock, is_active FROM products') as $p) {
    $products[$p['id']] = [
        'price' => (float)$p['price'],
        'was' => $p['was_price'] !== null ? (float)$p['was_price'] : null,
        'stock' => (int)$p['stock'],
        'active' => (int)$p['is_active'] === 1,
    ];
}
respond([
    'ok' => true,
    'user' => public_user(current_user()),
    'csrf' => csrf_token(),
    'shipping' => ['sameDay' => shipping_fee('sameDay'), 'standard' => shipping_fee('standard')],
    'products' => $products,
]);
