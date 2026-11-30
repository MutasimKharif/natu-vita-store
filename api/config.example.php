<?php
/*
 * Natu Vita — database settings.
 * These defaults match a fresh WAMP Server install (user "root", no password).
 * To change them, copy this file to config.php (same folder) and edit the copy.
 * config.php is ignored by git, so your real password never reaches GitHub.
 */
return [
    'db' => [
        'host' => '127.0.0.1',
        'port' => 3306,          // WAMP's MariaDB may use 3307 — check the WAMP tray menu
        'name' => 'natuvita',
        'user' => 'root',
        'pass' => '',
    ],
];
