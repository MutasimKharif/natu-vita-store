<?php
/** POST {email}: join the newsletter. */
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

$b = require_post();
$email = strtolower(str_in($b, 'email', 190));
if (!valid_email($email)) fail('validation', 422, ['fields' => ['email' => 'err_email']]);
db()->prepare('INSERT IGNORE INTO newsletter (email, created_at) VALUES (?, ?)')->execute([$email, now()]);
respond(['ok' => true]);
