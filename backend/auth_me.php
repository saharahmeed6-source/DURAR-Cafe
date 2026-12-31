<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['GET']);
require_once __DIR__ . '/db.php';

$sessionUser = require_login();
// نعيد قراءة المستخدم من قاعدة البيانات حتى ينعكس أي تغيير في الدور فوراً.
$stmt = $conn->prepare('SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1');
$stmt->bind_param('i', $sessionUser['id']);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();
if (!$row) {
    $_SESSION = [];
    session_destroy();
    fail('انتهت الجلسة، سجل الدخول من جديد', 401);
}
$user = public_user($row);
$_SESSION['user'] = $user;
respond(['success' => true, 'user' => $user]);
