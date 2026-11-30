<?php
/** POST {action: signup | login | logout} */
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

$b = require_post();
$action = $b['action'] ?? '';

if ($action === 'logout') {
    $_SESSION = [];
    session_regenerate_id(true);
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
    respond(['ok' => true, 'csrf' => csrf_token()]);
}

if ($action === 'signup') {
    $name = str_in($b, 'name', 120);
    $email = strtolower(str_in($b, 'email', 190));
    $phone = norm_mobile(str_in($b, 'phone', 20));
    $pass = is_string($b['password'] ?? null) ? $b['password'] : '';
    $errors = [];
    if (mb_strlen($name) < 3) $errors['name'] = 'err_name';
    if (!valid_email($email)) $errors['email'] = 'err_email';
    if (!$phone) $errors['phone'] = 'err_mobile';
    if (!strong_password($pass)) $errors['password'] = 'err_password';
    if (empty($b['terms'])) $errors['terms'] = 'err_terms';
    $city = in_array($b['city'] ?? '', array_merge(NV_SAMEDAY_CITIES, ['other']), true) ? $b['city'] : null;
    if ($city === 'other') $city = str_in($b, 'cityName', 80) ?: null;
    if ($errors) fail('validation', 422, ['fields' => $errors]);

    $st = db()->prepare('SELECT 1 FROM users WHERE email = ?');
    $st->execute([$email]);
    if ($st->fetchColumn()) fail('validation', 422, ['fields' => ['email' => 'err_email_taken']]);

    $t = now();
    db()->prepare('INSERT INTO users (role, name, email, phone, password_hash, city, district, street, lang, marketing_opt_in, created_at, updated_at)
                   VALUES (\'customer\', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        ->execute([$name, $email, $phone, password_hash($pass, PASSWORD_DEFAULT), $city,
                   str_in($b, 'district', 120) ?: null, str_in($b, 'street', 200) ?: null,
                   ($b['lang'] ?? 'ar') === 'en' ? 'en' : 'ar', empty($b['marketing']) ? 0 : 1, $t, $t]);
    log_in((int)db()->lastInsertId());
    respond(['ok' => true, 'user' => public_user(current_user()), 'csrf' => csrf_token()]);
}

if ($action === 'login') {
    $email = strtolower(str_in($b, 'email', 190));
    $pass = is_string($b['password'] ?? null) ? $b['password'] : '';
    $ip = client_ip();
    $since = date('Y-m-d H:i:s', time() - 15 * 60);
    db()->prepare('DELETE FROM login_attempts WHERE created_at < ?')->execute([date('Y-m-d H:i:s', time() - 86400)]);
    $st = db()->prepare('SELECT (SELECT COUNT(*) FROM login_attempts WHERE email = ? AND created_at > ?), (SELECT COUNT(*) FROM login_attempts WHERE ip = ? AND created_at > ?)');
    $st->execute([$email, $since, $ip, $since]);
    [$byEmail, $byIp] = $st->fetch(PDO::FETCH_NUM);
    if ($byEmail >= 5 || $byIp >= 20) fail('too_many_attempts', 429);

    $st = db()->prepare('SELECT id, password_hash, is_active FROM users WHERE email = ?');
    $st->execute([$email]);
    $u = $st->fetch();
    // Same answer for "no such email" and "wrong password" so emails can't be probed.
    if (!$u || !password_verify($pass, $u['password_hash'])) {
        db()->prepare('INSERT INTO login_attempts (email, ip, created_at) VALUES (?, ?, ?)')->execute([$email, $ip, now()]);
        fail('bad_login', 401);
    }
    if ((int)$u['is_active'] !== 1) fail('account_disabled', 403);
    if (password_needs_rehash($u['password_hash'], PASSWORD_DEFAULT)) {
        db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
    }
    db()->prepare('DELETE FROM login_attempts WHERE email = ?')->execute([$email]);
    log_in((int)$u['id']);
    respond(['ok' => true, 'user' => public_user(current_user()), 'csrf' => csrf_token()]);
}

fail('unknown_action');
