<?php
/**
 * Natu Vita — shared start-up for every API endpoint.
 * Database connection, sessions, CSRF protection, JSON helpers and auth checks.
 */
declare(strict_types=1);

date_default_timezone_set('Asia/Riyadh');
error_reporting(E_ALL);
ini_set('display_errors', '0');

const NV_STATUSES = ['new', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'];
const NV_PAYMENTS = ['mada', 'applepay', 'stcpay', 'card'];
const NV_SHIPPING = ['sameDay', 'standard'];
const NV_SAMEDAY_CITIES = ['riyadh', 'jeddah', 'dammam'];
const NV_TOPICS = ['order', 'product', 'delivery', 'payment', 'return', 'account', 'other'];
const NV_TICKET_STATUSES = ['open', 'pending', 'resolved', 'closed'];
const NV_VAT = 0.15;

function nv_config(): array
{
    static $cfg = null;
    if ($cfg === null) {
        $file = __DIR__ . '/config.php';
        $cfg = require (is_file($file) ? $file : __DIR__ . '/config.example.php');
    }
    return $cfg;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $c = nv_config()['db'];
        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $c['host'], $c['port'], $c['name']);
        $pdo = new PDO($dsn, $c['user'], $c['pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        $pdo->exec("SET time_zone = '+03:00'");
    }
    return $pdo;
}

function now(): string
{
    return date('Y-m-d H:i:s');
}

// ---------------------------------------------------------------- responses
function respond(array $data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** Fail with a message key the front end translates (see i18n.js "err_*"). */
function fail(string $code, int $status = 400, array $extra = []): void
{
    respond(['ok' => false, 'error' => $code] + $extra, $status);
}

// ---------------------------------------------------------------- session
function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    session_name('NVSESSID');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $https,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    ini_set('session.use_strict_mode', '1');
    session_start();
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
}

function csrf_token(): string
{
    return $_SESSION['csrf'];
}

/** Every state-changing request must send the session's token in X-CSRF-Token. */
function require_post(): array
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        fail('method', 405);
    }
    $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!is_string($sent) || !hash_equals(csrf_token(), $sent)) {
        fail('csrf', 403);
    }
    $raw = file_get_contents('php://input') ?: '';
    if (strlen($raw) > 100000) {
        fail('too_large', 413);
    }
    $body = json_decode($raw, true);
    if (!is_array($body)) {
        fail('bad_json');
    }
    return $body;
}

// ---------------------------------------------------------------- users
function current_user(): ?array
{
    static $user = false;
    if ($user !== false) {
        return $user;
    }
    $user = null;
    if (!empty($_SESSION['uid'])) {
        $st = db()->prepare('SELECT id, role, name, email, phone, city, district, street, lang, marketing_opt_in, is_active, created_at FROM users WHERE id = ?');
        $st->execute([$_SESSION['uid']]);
        $row = $st->fetch();
        if ($row && (int)$row['is_active'] === 1) {
            $user = $row;
        } else {
            unset($_SESSION['uid']);
        }
    }
    return $user;
}

function public_user(?array $u): ?array
{
    if (!$u) {
        return null;
    }
    return [
        'id' => (int)$u['id'], 'role' => $u['role'], 'name' => $u['name'], 'email' => $u['email'], 'phone' => $u['phone'],
        'city' => $u['city'], 'district' => $u['district'], 'street' => $u['street'],
        'marketing' => (int)$u['marketing_opt_in'] === 1, 'since' => $u['created_at'],
    ];
}

function require_user(): array
{
    $u = current_user();
    if (!$u) {
        fail('auth_required', 401);
    }
    return $u;
}

function require_admin(): array
{
    $u = require_user();
    if ($u['role'] !== 'admin') {
        fail('forbidden', 403);
    }
    return $u;
}

function log_in(int $id): void
{
    session_regenerate_id(true);
    $_SESSION['uid'] = $id;
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
    db()->prepare('UPDATE users SET last_login_at = ? WHERE id = ?')->execute([now(), $id]);
}

// ---------------------------------------------------------------- validation
function str_in(array $b, string $k, int $max = 200): string
{
    $v = $b[$k] ?? '';
    if (!is_string($v) && !is_numeric($v)) {
        return '';
    }
    $v = trim(preg_replace('/\s+/u', ' ', (string)$v) ?? '');
    return mb_substr($v, 0, $max);
}

function valid_email(string $e): bool
{
    return (bool)filter_var($e, FILTER_VALIDATE_EMAIL) && mb_strlen($e) <= 190;
}

/** Saudi mobile: 05XXXXXXXX (also accepts +9665…/9665… and normalises). */
function norm_mobile(string $m): ?string
{
    $d = preg_replace('/\D/', '', strtr($m, ['٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9']));
    if (preg_match('/^(?:00966|966)?0?(5\d{8})$/', (string)$d, $m2)) {
        return '0' . $m2[1];
    }
    return null;
}

function strong_password(string $p): bool
{
    return mb_strlen($p) >= 8 && mb_strlen($p) <= 128 && preg_match('/\p{L}/u', $p) && preg_match('/\d/', $p);
}

function client_ip(): string
{
    return substr((string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'), 0, 45);
}

function setting(string $k): ?string
{
    $st = db()->prepare('SELECT v FROM settings WHERE k = ?');
    $st->execute([$k]);
    $v = $st->fetchColumn();
    return $v === false ? null : $v;
}

/** Shipping fee in SAR, or null when "to be confirmed". */
function shipping_fee(string $method): ?float
{
    $v = setting($method === 'sameDay' ? 'ship_sameday_fee' : 'ship_standard_fee');
    return ($v === null || $v === '') ? null : round((float)$v, 2);
}

function unique_no(string $prefix, string $table, string $col): string
{
    for ($i = 0; $i < 20; $i++) {
        $no = $prefix . random_int(100000, 999999);
        $st = db()->prepare("SELECT 1 FROM {$table} WHERE {$col} = ?");
        $st->execute([$no]);
        if (!$st->fetchColumn()) {
            return $no;
        }
    }
    throw new RuntimeException('Could not create a unique number');
}

function money(float $v): float
{
    return round($v, 2);
}

/** Validate a coupon against today's date; returns the row or null. */
function find_coupon(string $code): ?array
{
    $code = strtoupper(trim($code));
    if ($code === '') {
        return null;
    }
    $st = db()->prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1 AND (expires_on IS NULL OR expires_on >= CURDATE())');
    $st->execute([$code]);
    $row = $st->fetch();
    return $row ?: null;
}

function coupon_discount(?array $c, float $subtotal): float
{
    if (!$c) {
        return 0.0;
    }
    $d = $c['type'] === 'percent' ? $subtotal * (float)$c['value'] / 100 : (float)$c['value'];
    return money(min($subtotal, max(0, $d)));
}

// Uncaught errors become a generic JSON error (details go to the PHP error log only).
set_exception_handler(function (Throwable $e) {
    error_log('[natu-vita] ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    $code = ($e instanceof PDOException) ? 'db_unavailable' : 'server';
    respond(['ok' => false, 'error' => $code], 500);
});

start_session();
