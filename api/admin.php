<?php
/**
 * Natu Vita — admin API. Every call needs a signed-in user with role "admin".
 * GET  ?action=dashboard | orders | order | customers | customer | products | coupons
 *              | tickets | ticket | settings | admins | newsletter | export
 * POST {action: order_update | customer_active | product_save | coupon_save | coupon_delete
 *              | ticket_reply | ticket_status | settings_save | admin_create}
 */
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

$admin = require_admin();
$pdo = db();
$isGet = ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET';
$b = $isGet ? $_GET : require_post();
$action = (string)($b['action'] ?? '');

function page_args(array $b): array
{
    $page = max(1, (int)($b['page'] ?? 1));
    return [$page, 20, ($page - 1) * 20];
}
function like(string $q): string
{
    return '%' . addcslashes($q, '%_\\') . '%';
}
function scalar(string $sql, array $p = [])
{
    $s = db()->prepare($sql);
    $s->execute($p);
    return $s->fetchColumn();
}
function num_or_null($v): ?float
{
    if ($v === null || $v === '') return null;
    if (!is_numeric($v) || (float)$v < 0 || (float)$v > 100000) fail('validation', 422, ['fields' => ['number' => 'err_number']]);
    return round((float)$v, 2);
}

// ======================================================================= GET
if ($isGet) {
    switch ($action) {
        case 'dashboard':
            $today = date('Y-m-d');
            $month = date('Y-m-01');
            $low = (int)(setting('low_stock_alert') ?? 10);
            $sales = $pdo->prepare("SELECT DATE(created_at) d, COUNT(*) n, COALESCE(SUM(total),0) s FROM orders WHERE status <> 'cancelled' AND created_at >= ? GROUP BY DATE(created_at)");
            $sales->execute([date('Y-m-d', strtotime('-13 days'))]);
            $byDay = [];
            foreach ($sales->fetchAll() as $r) $byDay[$r['d']] = ['n' => (int)$r['n'], 's' => (float)$r['s']];
            $days = [];
            for ($i = 13; $i >= 0; $i--) { $d = date('Y-m-d', strtotime("-$i days")); $days[] = ['date' => $d, 'orders' => $byDay[$d]['n'] ?? 0, 'sales' => $byDay[$d]['s'] ?? 0]; }
            $lowSt = $pdo->prepare('SELECT id, name_ar, name_en, stock FROM products WHERE is_active = 1 AND stock <= ? ORDER BY stock');
            $lowSt->execute([$low]);
            respond(['ok' => true, 'stats' => [
                'ordersToday' => (int)scalar("SELECT COUNT(*) FROM orders WHERE created_at >= ?", [$today]),
                'ordersMonth' => (int)scalar("SELECT COUNT(*) FROM orders WHERE created_at >= ? AND status <> 'cancelled'", [$month]),
                'salesMonth' => (float)scalar("SELECT COALESCE(SUM(total),0) FROM orders WHERE created_at >= ? AND status <> 'cancelled'", [$month]),
                'toHandle' => (int)scalar("SELECT COUNT(*) FROM orders WHERE status IN ('new','confirmed','preparing')"),
                'openTickets' => (int)scalar("SELECT COUNT(*) FROM tickets WHERE status = 'open'"),
                'customers' => (int)scalar("SELECT COUNT(*) FROM users WHERE role = 'customer'"),
                'newCustomersMonth' => (int)scalar("SELECT COUNT(*) FROM users WHERE role = 'customer' AND created_at >= ?", [$month]),
            ], 'days' => $days, 'lowStock' => $lowSt->fetchAll(), 'lowStockAlert' => $low,
               'recent' => $pdo->query('SELECT id, order_no, customer_name, city, status, payment_status, total, created_at FROM orders ORDER BY id DESC LIMIT 8')->fetchAll()]);

        case 'orders':
            [$page, $per, $off] = page_args($b);
            $where = ['1=1']; $p = [];
            if (in_array($b['status'] ?? '', NV_STATUSES, true)) { $where[] = 'status = ?'; $p[] = $b['status']; }
            if (($b['active'] ?? '') === '1') { $where[] = "status IN ('new','confirmed','preparing','shipped')"; }
            if (($q = str_in($b, 'q', 100)) !== '') { $where[] = '(order_no LIKE ? OR customer_name LIKE ? OR phone LIKE ? OR email LIKE ?)'; array_push($p, like($q), like($q), like($q), like($q)); }
            if (preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($b['from'] ?? ''))) { $where[] = 'created_at >= ?'; $p[] = $b['from']; }
            if (preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($b['to'] ?? ''))) { $where[] = 'created_at < DATE_ADD(?, INTERVAL 1 DAY)'; $p[] = $b['to']; }
            $w = implode(' AND ', $where);
            $c = $pdo->prepare("SELECT COUNT(*) FROM orders WHERE $w"); $c->execute($p);
            $s = $pdo->prepare("SELECT id, order_no, customer_name, phone, city, status, payment_method, payment_status, shipping_method, total, created_at,
                                (SELECT SUM(qty) FROM order_items i WHERE i.order_id = orders.id) items FROM orders WHERE $w ORDER BY id DESC LIMIT $per OFFSET $off");
            $s->execute($p);
            respond(['ok' => true, 'rows' => $s->fetchAll(), 'total' => (int)$c->fetchColumn(), 'page' => $page, 'per' => $per]);

        case 'order':
            $s = $pdo->prepare('SELECT * FROM orders WHERE id = ? OR order_no = ?');
            $s->execute([(int)($b['id'] ?? 0), (string)($b['id'] ?? '')]);
            $o = $s->fetch();
            if (!$o) fail('not_found', 404);
            $it = $pdo->prepare('SELECT product_id, name_ar, name_en, unit_price, qty, line_total FROM order_items WHERE order_id = ?'); $it->execute([$o['id']]);
            $ev = $pdo->prepare('SELECT e.status, e.note, e.created_at, u.name admin FROM order_events e LEFT JOIN users u ON u.id = e.admin_id WHERE e.order_id = ? ORDER BY e.id'); $ev->execute([$o['id']]);
            $cu = $pdo->prepare('SELECT id, name, email, phone, created_at, (SELECT COUNT(*) FROM orders WHERE user_id = users.id) orders FROM users WHERE id = ?'); $cu->execute([$o['user_id']]);
            respond(['ok' => true, 'order' => $o, 'items' => $it->fetchAll(), 'events' => $ev->fetchAll(), 'customer' => $cu->fetch()]);

        case 'customers':
            [$page, $per, $off] = page_args($b);
            $where = "u.role = 'customer'"; $p = [];
            if (($q = str_in($b, 'q', 100)) !== '') { $where .= ' AND (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)'; array_push($p, like($q), like($q), like($q)); }
            $c = $pdo->prepare("SELECT COUNT(*) FROM users u WHERE $where"); $c->execute($p);
            $s = $pdo->prepare("SELECT u.id, u.name, u.email, u.phone, u.city, u.is_active, u.created_at, u.last_login_at,
                                COUNT(o.id) orders, COALESCE(SUM(CASE WHEN o.status <> 'cancelled' THEN o.total END),0) spent, MAX(o.created_at) last_order
                                FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE $where GROUP BY u.id ORDER BY u.id DESC LIMIT $per OFFSET $off");
            $s->execute($p);
            respond(['ok' => true, 'rows' => $s->fetchAll(), 'total' => (int)$c->fetchColumn(), 'page' => $page, 'per' => $per]);

        case 'customer':
            $s = $pdo->prepare("SELECT id, name, email, phone, city, district, street, marketing_opt_in, is_active, created_at, last_login_at FROM users WHERE id = ? AND role = 'customer'");
            $s->execute([(int)($b['id'] ?? 0)]);
            $cu = $s->fetch();
            if (!$cu) fail('not_found', 404);
            $o = $pdo->prepare('SELECT id, order_no, status, total, created_at FROM orders WHERE user_id = ? ORDER BY id DESC'); $o->execute([$cu['id']]);
            $t = $pdo->prepare('SELECT id, ticket_no, subject, status, created_at FROM tickets WHERE user_id = ? ORDER BY id DESC'); $t->execute([$cu['id']]);
            respond(['ok' => true, 'customer' => $cu, 'orders' => $o->fetchAll(), 'tickets' => $t->fetchAll()]);

        case 'products':
            respond(['ok' => true, 'rows' => $pdo->query('SELECT p.*, (SELECT COALESCE(SUM(i.qty),0) FROM order_items i JOIN orders o ON o.id = i.order_id WHERE i.product_id = p.id AND o.status <> \'cancelled\') sold FROM products p ORDER BY p.brand, p.name_en')->fetchAll(),
                     'lowStockAlert' => (int)(setting('low_stock_alert') ?? 10)]);

        case 'coupons':
            respond(['ok' => true, 'rows' => $pdo->query('SELECT * FROM coupons ORDER BY id DESC')->fetchAll()]);

        case 'tickets':
            [$page, $per, $off] = page_args($b);
            $where = '1=1'; $p = [];
            if (in_array($b['status'] ?? '', NV_TICKET_STATUSES, true)) { $where .= ' AND status = ?'; $p[] = $b['status']; }
            if (($q = str_in($b, 'q', 100)) !== '') { $where .= ' AND (ticket_no LIKE ? OR name LIKE ? OR email LIKE ? OR subject LIKE ? OR order_no LIKE ?)'; array_push($p, like($q), like($q), like($q), like($q), like($q)); }
            $c = $pdo->prepare("SELECT COUNT(*) FROM tickets WHERE $where"); $c->execute($p);
            $s = $pdo->prepare("SELECT id, ticket_no, name, email, topic, subject, status, order_no, created_at, updated_at,
                                (SELECT author FROM ticket_messages m WHERE m.ticket_id = tickets.id ORDER BY m.id DESC LIMIT 1) last_author
                                FROM tickets WHERE $where ORDER BY FIELD(status,'open','pending','resolved','closed'), updated_at DESC LIMIT $per OFFSET $off");
            $s->execute($p);
            respond(['ok' => true, 'rows' => $s->fetchAll(), 'total' => (int)$c->fetchColumn(), 'page' => $page, 'per' => $per]);

        case 'ticket':
            $s = $pdo->prepare('SELECT * FROM tickets WHERE id = ?'); $s->execute([(int)($b['id'] ?? 0)]);
            $tk = $s->fetch();
            if (!$tk) fail('not_found', 404);
            $m = $pdo->prepare('SELECT m.author, m.body, m.created_at, u.name admin FROM ticket_messages m LEFT JOIN users u ON u.id = m.admin_id WHERE m.ticket_id = ? ORDER BY m.id'); $m->execute([$tk['id']]);
            respond(['ok' => true, 'ticket' => $tk, 'messages' => $m->fetchAll()]);

        case 'settings':
            respond(['ok' => true, 'settings' => ['ship_sameday_fee' => setting('ship_sameday_fee'), 'ship_standard_fee' => setting('ship_standard_fee'), 'low_stock_alert' => setting('low_stock_alert')]]);

        case 'admins':
            respond(['ok' => true, 'rows' => $pdo->query("SELECT id, name, email, phone, created_at, last_login_at FROM users WHERE role = 'admin' ORDER BY id")->fetchAll()]);

        case 'newsletter':
            respond(['ok' => true, 'rows' => $pdo->query('SELECT email, created_at FROM newsletter ORDER BY id DESC')->fetchAll()]);

        case 'export':
            $type = $b['type'] ?? 'orders';
            if ($type === 'customers') {
                $rows = $pdo->query("SELECT u.id, u.name, u.email, u.phone, u.city, u.created_at, COUNT(o.id) orders, COALESCE(SUM(CASE WHEN o.status <> 'cancelled' THEN o.total END),0) spent FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE u.role = 'customer' GROUP BY u.id ORDER BY u.id")->fetchAll();
            } elseif ($type === 'newsletter') {
                $rows = $pdo->query('SELECT email, created_at FROM newsletter ORDER BY id')->fetchAll();
            } else {
                $type = 'orders';
                $rows = $pdo->query('SELECT order_no, created_at, customer_name, phone, email, city, district, street, status, payment_method, payment_status, shipping_method, subtotal, discount, coupon_code, shipping_fee, total, vat, tracking_no FROM orders ORDER BY id')->fetchAll();
            }
            header('Content-Type: text/csv; charset=utf-8');
            header('Content-Disposition: attachment; filename="natuvita-' . $type . '-' . date('Ymd') . '.csv"');
            header('Cache-Control: no-store');
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            if ($rows) fputcsv($out, array_keys($rows[0]));
            foreach ($rows as $r) {
                // Stop spreadsheet formula injection from customer-typed text.
                fputcsv($out, array_map(fn($v) => is_string($v) && preg_match('/^[=+\-@\t\r]/', $v) ? "'" . $v : $v, $r));
            }
            exit;
    }
    fail('unknown_action');
}

// ====================================================================== POST
switch ($action) {
    case 'order_update':
        $pdo->beginTransaction();
        $s = $pdo->prepare('SELECT * FROM orders WHERE id = ? FOR UPDATE'); $s->execute([(int)($b['id'] ?? 0)]);
        $o = $s->fetch();
        if (!$o) { $pdo->rollBack(); fail('not_found', 404); }
        $status = (string)($b['status'] ?? $o['status']);
        $pay = (string)($b['payment_status'] ?? $o['payment_status']);
        if (!in_array($status, NV_STATUSES, true) || !in_array($pay, ['pending', 'paid', 'refunded'], true)) { $pdo->rollBack(); fail('validation', 422); }
        if ($o['status'] === 'cancelled' && $status !== 'cancelled') { $pdo->rollBack(); fail('order_cancelled', 409); }
        $note = str_in($b, 'note', 500);
        $tracking = str_in($b, 'tracking_no', 60);
        $t = now();
        $pdo->prepare('UPDATE orders SET status = ?, payment_status = ?, tracking_no = ?, updated_at = ? WHERE id = ?')
            ->execute([$status, $pay, $tracking !== '' ? $tracking : null, $t, $o['id']]);
        if ($status === 'cancelled' && $o['status'] !== 'cancelled') {
            // Put the items back into stock.
            $it = $pdo->prepare('SELECT product_id, qty FROM order_items WHERE order_id = ?'); $it->execute([$o['id']]);
            $up = $pdo->prepare('UPDATE products SET stock = stock + ?, updated_at = ? WHERE id = ?');
            foreach ($it->fetchAll() as $r) $up->execute([$r['qty'], $t, $r['product_id']]);
        }
        $changes = [];
        if ($status !== $o['status']) $changes[] = $status;
        if ($pay !== $o['payment_status']) $changes[] = 'payment:' . $pay;
        if ($tracking !== (string)$o['tracking_no']) $changes[] = 'tracking';
        if ($changes || $note !== '') {
            $pdo->prepare('INSERT INTO order_events (order_id, status, note, admin_id, created_at) VALUES (?, ?, ?, ?, ?)')
                ->execute([$o['id'], $changes ? implode(',', $changes) : 'note', $note !== '' ? $note : null, $admin['id'], $t]);
        }
        $pdo->commit();
        respond(['ok' => true]);

    case 'customer_active':
        $id = (int)($b['id'] ?? 0);
        $pdo->prepare("UPDATE users SET is_active = ?, updated_at = ? WHERE id = ? AND role = 'customer'")->execute([empty($b['active']) ? 0 : 1, now(), $id]);
        respond(['ok' => true]);

    case 'product_save':
        $id = (string)($b['id'] ?? '');
        $price = num_or_null($b['price'] ?? null);
        $was = num_or_null($b['was'] ?? null);
        $stock = filter_var($b['stock'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 100000]]);
        if ($price === null || $price <= 0 || $stock === false || ($was !== null && $was <= $price)) fail('validation', 422, ['fields' => ['price' => 'err_price']]);
        $s = $pdo->prepare('UPDATE products SET price = ?, was_price = ?, stock = ?, is_active = ?, updated_at = ? WHERE id = ?');
        $s->execute([$price, $was, $stock, empty($b['active']) ? 0 : 1, now(), $id]);
        respond(['ok' => true]);

    case 'coupon_save':
        $code = strtoupper(str_in($b, 'code', 40));
        $type = ($b['type'] ?? '') === 'fixed' ? 'fixed' : 'percent';
        $value = num_or_null($b['value'] ?? null);
        $exp = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($b['expires_on'] ?? '')) ? $b['expires_on'] : null;
        if (!preg_match('/^[A-Z0-9_-]{3,40}$/', $code) || $value === null || $value <= 0 || ($type === 'percent' && $value > 90)) fail('validation', 422, ['fields' => ['code' => 'err_coupon_rules']]);
        $id = (int)($b['id'] ?? 0);
        try {
            if ($id) {
                $pdo->prepare('UPDATE coupons SET code = ?, type = ?, value = ?, is_active = ?, expires_on = ? WHERE id = ?')->execute([$code, $type, $value, empty($b['active']) ? 0 : 1, $exp, $id]);
            } else {
                $pdo->prepare('INSERT INTO coupons (code, type, value, is_active, expires_on, created_at) VALUES (?, ?, ?, ?, ?, ?)')->execute([$code, $type, $value, empty($b['active']) ? 0 : 1, $exp, now()]);
            }
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') fail('validation', 422, ['fields' => ['code' => 'err_coupon_taken']]);
            throw $e;
        }
        respond(['ok' => true]);

    case 'coupon_delete':
        $pdo->prepare('DELETE FROM coupons WHERE id = ?')->execute([(int)($b['id'] ?? 0)]);
        respond(['ok' => true]);

    case 'ticket_reply':
        $id = (int)($b['id'] ?? 0);
        $msg = trim(mb_substr((string)($b['message'] ?? ''), 0, 4000));
        $status = in_array($b['status'] ?? '', NV_TICKET_STATUSES, true) ? $b['status'] : 'pending';
        if (mb_strlen($msg) < 2) fail('validation', 422, ['fields' => ['message' => 'err_message']]);
        $s = $pdo->prepare('SELECT id FROM tickets WHERE id = ?'); $s->execute([$id]);
        if (!$s->fetchColumn()) fail('not_found', 404);
        $t = now();
        $pdo->prepare('INSERT INTO ticket_messages (ticket_id, author, admin_id, body, created_at) VALUES (?, \'admin\', ?, ?, ?)')->execute([$id, $admin['id'], $msg, $t]);
        $pdo->prepare('UPDATE tickets SET status = ?, updated_at = ? WHERE id = ?')->execute([$status, $t, $id]);
        respond(['ok' => true]);

    case 'ticket_status':
        $status = (string)($b['status'] ?? '');
        if (!in_array($status, NV_TICKET_STATUSES, true)) fail('validation', 422);
        $pdo->prepare('UPDATE tickets SET status = ?, updated_at = ? WHERE id = ?')->execute([$status, now(), (int)($b['id'] ?? 0)]);
        respond(['ok' => true]);

    case 'settings_save':
        $vals = [
            'ship_sameday_fee' => num_or_null($b['ship_sameday_fee'] ?? null),
            'ship_standard_fee' => num_or_null($b['ship_standard_fee'] ?? null),
            'low_stock_alert' => max(0, min(1000, (int)($b['low_stock_alert'] ?? 10))),
        ];
        $del = $pdo->prepare('DELETE FROM settings WHERE k = ?');
        $ins = $pdo->prepare('INSERT INTO settings (k, v) VALUES (?, ?)');
        foreach ($vals as $k => $v) { $del->execute([$k]); $ins->execute([$k, $v === null ? '' : (string)$v]); }
        respond(['ok' => true]);

    case 'admin_create':
        $name = str_in($b, 'name', 120);
        $email = strtolower(str_in($b, 'email', 190));
        $phone = norm_mobile(str_in($b, 'phone', 20));
        $pass = is_string($b['password'] ?? null) ? $b['password'] : '';
        $errors = [];
        if (mb_strlen($name) < 3) $errors['name'] = 'err_name';
        if (!valid_email($email)) $errors['email'] = 'err_email';
        if (!$phone) $errors['phone'] = 'err_mobile';
        if (!strong_password($pass)) $errors['password'] = 'err_password';
        if ($errors) fail('validation', 422, ['fields' => $errors]);
        $s = $pdo->prepare('SELECT 1 FROM users WHERE email = ?'); $s->execute([$email]);
        if ($s->fetchColumn()) fail('validation', 422, ['fields' => ['email' => 'err_email_taken']]);
        $t = now();
        $pdo->prepare("INSERT INTO users (role, name, email, phone, password_hash, created_at, updated_at) VALUES ('admin', ?, ?, ?, ?, ?, ?)")
            ->execute([$name, $email, $phone, password_hash($pass, PASSWORD_DEFAULT), $t, $t]);
        respond(['ok' => true]);
}
fail('unknown_action');
