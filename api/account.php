<?php
/**
 * GET  → the signed-in customer's profile, orders and support tickets.
 * POST {action: update_profile | change_password}
 */
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

$u = require_user();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
    $st = db()->prepare('SELECT id, order_no, status, payment_method, payment_status, shipping_method, city, total, tracking_no, created_at FROM orders WHERE user_id = ? ORDER BY id DESC');
    $st->execute([$u['id']]);
    $orders = $st->fetchAll();
    $items = db()->prepare('SELECT product_id, name_ar, name_en, unit_price, qty, line_total FROM order_items WHERE order_id = ?');
    foreach ($orders as &$o) {
        $items->execute([$o['id']]);
        $o['items'] = $items->fetchAll();
        $o['total'] = (float)$o['total'];
        unset($o['id']);
    }
    unset($o);
    $st = db()->prepare('SELECT id, ticket_no, topic, subject, status, order_no, created_at, updated_at FROM tickets WHERE user_id = ? ORDER BY updated_at DESC');
    $st->execute([$u['id']]);
    $tickets = $st->fetchAll();
    $msgs = db()->prepare('SELECT author, body, created_at FROM ticket_messages WHERE ticket_id = ? ORDER BY id');
    foreach ($tickets as &$t) {
        $msgs->execute([$t['id']]);
        $t['messages'] = $msgs->fetchAll();
        unset($t['id']);
    }
    unset($t);
    respond(['ok' => true, 'user' => public_user($u), 'orders' => $orders, 'tickets' => $tickets]);
}

$b = require_post();
$action = $b['action'] ?? '';

if ($action === 'update_profile') {
    $name = str_in($b, 'name', 120);
    $phone = norm_mobile(str_in($b, 'phone', 20));
    $errors = [];
    if (mb_strlen($name) < 3) $errors['name'] = 'err_name';
    if (!$phone) $errors['phone'] = 'err_mobile';
    if ($errors) fail('validation', 422, ['fields' => $errors]);
    db()->prepare('UPDATE users SET name = ?, phone = ?, city = ?, district = ?, street = ?, marketing_opt_in = ?, updated_at = ? WHERE id = ?')
        ->execute([$name, $phone, str_in($b, 'city', 80) ?: null, str_in($b, 'district', 120) ?: null, str_in($b, 'street', 200) ?: null,
                   empty($b['marketing']) ? 0 : 1, now(), $u['id']]);
    $st = db()->prepare('SELECT * FROM users WHERE id = ?');
    $st->execute([$u['id']]);
    respond(['ok' => true, 'user' => public_user($st->fetch())]);
}

if ($action === 'change_password') {
    $cur = is_string($b['current'] ?? null) ? $b['current'] : '';
    $new = is_string($b['password'] ?? null) ? $b['password'] : '';
    $st = db()->prepare('SELECT password_hash FROM users WHERE id = ?');
    $st->execute([$u['id']]);
    if (!password_verify($cur, (string)$st->fetchColumn())) fail('validation', 422, ['fields' => ['current' => 'err_current_password']]);
    if (!strong_password($new)) fail('validation', 422, ['fields' => ['password' => 'err_password']]);
    db()->prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), now(), $u['id']]);
    session_regenerate_id(true);
    respond(['ok' => true]);
}

fail('unknown_action');
