<?php
/**
 * Natu Vita — one-time setup.
 * Open http://localhost/natu-vita-store/install.php once: it creates the database
 * tables, loads the starting products and lets you create the first admin account.
 * It stops working as soon as an admin exists, and only answers on this computer.
 */
declare(strict_types=1);
date_default_timezone_set('Asia/Riyadh');
session_name('NVSESSID');
session_start();
if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));

$cfgFile = __DIR__ . '/api/config.php';
$cfg = require (is_file($cfgFile) ? $cfgFile : __DIR__ . '/api/config.example.php');
$c = $cfg['db'];
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
$local = in_array($ip, ['127.0.0.1', '::1'], true) || PHP_SAPI === 'cli';

$step = []; $error = null; $done = false; $hasAdmin = false; $fieldErr = [];
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');

if (!$local) {
    $error = 'Setup can only be run on the computer hosting the store (localhost). · يمكن تشغيل الإعداد من الجهاز المستضيف فقط.';
} else {
    try {
        $server = new PDO(sprintf('mysql:host=%s;port=%d;charset=utf8mb4', $c['host'], $c['port']), $c['user'], $c['pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        $server->exec('CREATE DATABASE IF NOT EXISTS `' . str_replace('`', '', $c['name']) . '` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        $step[] = 'Database “' . $c['name'] . '” ready';
        $pdo = new PDO(sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $c['host'], $c['port'], $c['name']), $c['user'], $c['pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
        foreach (['schema.sql', 'seed.sql'] as $f) {
            $sql = preg_replace('/^\s*--.*$/m', '', (string)file_get_contents(__DIR__ . '/database/' . $f));
            foreach (array_filter(array_map('trim', preg_split('/;\s*$/m', $sql))) as $stmt) $pdo->exec($stmt);
        }
        $step[] = 'Tables and starting products ready (' . $pdo->query('SELECT COUNT(*) FROM products')->fetchColumn() . ' products)';
        $hasAdmin = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role = 'admin'")->fetchColumn() > 0;

        if (!$hasAdmin && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
            if (!hash_equals($_SESSION['csrf'], (string)($_POST['csrf'] ?? ''))) throw new RuntimeException('Form expired — reload the page.');
            $name = trim((string)($_POST['name'] ?? ''));
            $email = strtolower(trim((string)($_POST['email'] ?? '')));
            $phone = preg_replace('/\D/', '', (string)($_POST['phone'] ?? ''));
            $pass = (string)($_POST['password'] ?? '');
            if (mb_strlen($name) < 3) $fieldErr['name'] = 'At least 3 characters · ٣ أحرف على الأقل';
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $fieldErr['email'] = 'Enter a valid email · أدخل بريداً صحيحاً';
            if (!preg_match('/^05\d{8}$/', $phone)) $fieldErr['phone'] = '05xxxxxxxx';
            if (mb_strlen($pass) < 10 || !preg_match('/\p{L}/u', $pass) || !preg_match('/\d/', $pass)) $fieldErr['password'] = '10+ characters with letters and numbers · ١٠ أحرف على الأقل بحروف وأرقام';
            if ($pass !== (string)($_POST['password2'] ?? '')) $fieldErr['password2'] = 'Passwords don’t match · كلمتا المرور غير متطابقتين';
            if (!$fieldErr) {
                $t = date('Y-m-d H:i:s');
                $pdo->prepare("INSERT INTO users (role, name, email, phone, password_hash, created_at, updated_at) VALUES ('admin', ?, ?, ?, ?, ?, ?)")
                    ->execute([$name, $email, $phone, password_hash($pass, PASSWORD_DEFAULT), $t, $t]);
                $hasAdmin = true; $done = true;
            }
        }
    } catch (Throwable $e) {
        $error = $e instanceof PDOException
            ? 'Could not connect to MySQL with the settings in api/config.php (host ' . $c['host'] . ', port ' . $c['port'] . ', user ' . $c['user'] . '). Is WAMP running (green icon)? · تعذّر الاتصال بقاعدة البيانات. تأكد أن WAMP يعمل.'
            : $e->getMessage();
        error_log('[natu-vita install] ' . $e->getMessage());
    }
}
?><!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>إعداد ناتو فيتا · Natu Vita setup</title>
<link rel="icon" href="assets/img/favicon.png">
<link rel="stylesheet" href="assets/css/fonts.css"><link rel="stylesheet" href="assets/css/styles.css">
<style>.setup{max-width:620px;margin:48px auto;padding:32px}.setup h1{font-size:26px;margin:16px 0 6px}.steps{list-style:none;padding:0;margin:18px 0}.steps li{display:flex;gap:8px;padding:6px 0;color:var(--em7);font-weight:600}.setup form{display:grid;gap:14px;margin-top:18px}.bad{color:var(--sale);font-size:13px;font-weight:600}</style>
</head>
<body>
<main class="wrap"><div class="panel setup">
<a class="logo" href="index.html"><img src="assets/img/logo-mark.png" alt="" width="48" height="48"><span class="logo__text"><span class="logo__ar">ناتو فيتا</span><span class="logo__en">NATU VITA</span></span></a>
<h1>إعداد المتجر · Store setup</h1>
<?php if ($error): ?>
  <div class="notice notice--demo" role="alert"><?= $h($error) ?></div>
<?php else: ?>
  <ul class="steps"><?php foreach ($step as $s): ?><li>✓ <?= $h($s) ?></li><?php endforeach; ?></ul>
  <?php if ($hasAdmin): ?>
    <div class="notice"><?= $done ? 'تم إنشاء حساب المدير. · Admin account created.' : 'المتجر مُعدّ مسبقاً ويوجد حساب مدير. · Already set up — an admin account exists.' ?></div>
    <p style="margin-top:16px">للأمان، احذف هذا الملف أو أعد تسميته الآن. · For safety, delete or rename <b>install.php</b> now.</p>
    <p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><a class="btn btn--primary" href="admin/">لوحة التحكم · Admin panel</a><a class="btn btn--outline" href="index.html">المتجر · Store</a></p>
  <?php else: ?>
    <p>أنشئ حساب المدير الأول. · Create the first admin account.</p>
    <form method="post" novalidate>
      <input type="hidden" name="csrf" value="<?= $h($_SESSION['csrf']) ?>">
      <?php foreach ([['name', 'الاسم · Name', 'text', 'name'], ['email', 'البريد الإلكتروني · Email', 'email', 'email'], ['phone', 'رقم الجوال · Mobile (05xxxxxxxx)', 'tel', 'tel'], ['password', 'كلمة المرور · Password', 'password', 'new-password'], ['password2', 'تأكيد كلمة المرور · Confirm password', 'password', 'new-password']] as [$n, $l, $t, $ac]): ?>
        <div class="f"><label for="<?= $n ?>"><?= $l ?></label><input class="input" id="<?= $n ?>" name="<?= $n ?>" type="<?= $t ?>" autocomplete="<?= $ac ?>" required value="<?= in_array($n, ['password', 'password2'], true) ? '' : $h($_POST[$n] ?? '') ?>"<?= in_array($t, ['email', 'tel'], true) ? ' dir="ltr"' : '' ?>>
        <?php if (isset($fieldErr[$n])): ?><span class="bad"><?= $h($fieldErr[$n]) ?></span><?php endif; ?></div>
      <?php endforeach; ?>
      <button class="btn btn--primary btn--lg" type="submit">إنشاء حساب المدير · Create admin</button>
    </form>
  <?php endif; ?>
<?php endif; ?>
</div></main>
</body>
</html>
