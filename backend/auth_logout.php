<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['POST']);

$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'] ?? '', $params['secure'] ?? false, $params['httponly'] ?? true);
}
session_destroy();
respond(['success' => true, 'message' => 'تم تسجيل الخروج']);
