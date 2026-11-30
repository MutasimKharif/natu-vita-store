<?php
/** POST {code}: check a discount code (the order endpoint checks it again). */
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

$b = require_post();
$c = find_coupon(str_in($b, 'code', 40));
if (!$c) fail('err_coupon', 404);
respond(['ok' => true, 'coupon' => ['code' => $c['code'], 'type' => $c['type'], 'value' => (float)$c['value']]]);
