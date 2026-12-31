<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['POST']);
require_once __DIR__ . '/db.php';

$data = json_body();
$email = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !is_string($password) || $password === '') {
    fail('أدخل البريد وكلمة المرور');
}

$stmt = $conn->prepare('SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1');
$stmt->bind_param('s', $email);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();

// رسالة واحدة عامة حتى لا نكشف هل البريد مسجل أم لا.
if (!$row || !password_verify($password, $row['password_hash'])) {
    fail('البريد أو كلمة المرور غير صحيحة', 401);
}

$user = public_user($row);
session_regenerate_id(true);
$_SESSION['user'] = $user;
respond(['success' => true, 'message' => 'تم تسجيل الدخول', 'user' => $user]);
