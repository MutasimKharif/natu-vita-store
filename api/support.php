<?php
/**
 * POST {action: create}  — open a support ticket (guests and customers)
 * POST {action: reply}   — customer adds a message to one of their own tickets
 */
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

$b = require_post();
$u = current_user();
$action = $b['action'] ?? '';

if ($action === 'create') {
    // Light flood control: at most 5 new tickets per session per hour.
    $_SESSION['tickets'] = array_values(array_filter($_SESSION['tickets'] ?? [], fn($t) => $t > time() - 3600));
    if (count($_SESSION['tickets']) >= 5) fail('too_many_attempts', 429);

    $name = $u ? $u['name'] : str_in($b, 'name', 120);
    $email = $u ? $u['email'] : strtolower(str_in($b, 'email', 190));
    $phone = str_in($b, 'phone', 20);
    $topic = in_array($b['topic'] ?? '', NV_TOPICS, true) ? $b['topic'] : '';
    $subject = str_in($b, 'subject', 160);
    $message = trim(mb_substr((string)($b['message'] ?? ''), 0, 4000));
    $orderNo = strtoupper(str_in($b, 'order_no', 20));
    $errors = [];
    if (mb_strlen($name) < 3) $errors['name'] = 'err_name';
    if (!valid_email($email)) $errors['email'] = 'err_email';
    if ($phone !== '' && !norm_mobile($phone)) $errors['phone'] = 'err_mobile';
    if ($topic === '') $errors['topic'] = 'required';
    if (mb_strlen($subject) < 3) $errors['subject'] = 'required';
    if (mb_strlen($message) < 10) $errors['message'] = 'err_message';
    if ($orderNo !== '' && !preg_match('/^NV-\d{6}$/', $orderNo)) $errors['order_no'] = 'err_order_no';
    if ($errors) fail('validation', 422, ['fields' => $errors]);

    $no = unique_no('T-', 'tickets', 'ticket_no');
    $t = now();
    db()->prepare('INSERT INTO tickets (ticket_no, user_id, name, email, phone, order_no, topic, subject, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, \'open\', ?, ?)')
        ->execute([$no, $u ? $u['id'] : null, $name, $email, $phone !== '' ? norm_mobile($phone) : null, $orderNo ?: null, $topic, $subject, $t, $t]);
    $tid = (int)db()->lastInsertId();
    db()->prepare('INSERT INTO ticket_messages (ticket_id, author, body, created_at) VALUES (?, \'customer\', ?, ?)')->execute([$tid, $message, $t]);
    $_SESSION['tickets'][] = time();
    respond(['ok' => true, 'ticket_no' => $no]);
}

if ($action === 'reply') {
    $u = require_user();
    $no = str_in($b, 'ticket_no', 20);
    $message = trim(mb_substr((string)($b['message'] ?? ''), 0, 4000));
    if (mb_strlen($message) < 2) fail('validation', 422, ['fields' => ['message' => 'err_message']]);
    $st = db()->prepare('SELECT id, status FROM tickets WHERE ticket_no = ? AND user_id = ?');
    $st->execute([$no, $u['id']]);
    $tk = $st->fetch();
    if (!$tk) fail('not_found', 404);
    $t = now();
    db()->prepare('INSERT INTO ticket_messages (ticket_id, author, body, created_at) VALUES (?, \'customer\', ?, ?)')->execute([$tk['id'], $message, $t]);
    db()->prepare('UPDATE tickets SET status = \'open\', updated_at = ? WHERE id = ?')->execute([$t, $tk['id']]);
    respond(['ok' => true]);
}

fail('unknown_action');
