<?php
declare(strict_types=1);

$config = require dirname(__DIR__) . '/config/config.php';
if (!$config['debug']) {
    ini_set('display_errors', '0');
    ini_set('display_startup_errors', '0');
    ini_set('log_errors', '1');
}

if (session_status() !== PHP_SESSION_ACTIVE) {
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_name('FROSESSID');
    session_set_cookie_params([
        'httponly' => true,
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'samesite' => 'Lax',
        'path' => '/',
    ]);
    session_start();
}
if (!isset($_SESSION['fro_csrf'])) {
    $_SESSION['fro_csrf'] = bin2hex(random_bytes(32));
}

require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/database.php';
