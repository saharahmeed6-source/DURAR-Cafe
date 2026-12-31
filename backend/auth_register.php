<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['POST']);
require_once __DIR__ . '/db.php';

$data = json_body();
$name = trim($data['name'] ?? '');
$email = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

if ($name === '' || strlen($name) > 300) {
    fail('أدخل الاسم الكامل');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fail('أدخل بريداً إلكترونياً صحيحاً');
}
if (!is_string($password) || strlen($password) < 6) {
    fail('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
}

// التسجيل العام ينشئ زبوناً دائماً؛ لا يمكن اختيار دور المدير من الواجهة.
$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $conn->prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'customer')");
$stmt->bind_param('sss', $name, $email, $hash);

if (!$stmt->execute()) {
    if ($stmt->errno === 1062) {
        fail('هذا البريد مسجل مسبقاً، سجل الدخول بدلاً من ذلك', 409);
    }
    fail('تعذر إنشاء الحساب', 500);
}

$user = ['id' => (int) $conn->insert_id, 'name' => $name, 'email' => $email, 'role' => 'customer'];
session_regenerate_id(true);
$_SESSION['user'] = $user;
respond(['success' => true, 'message' => 'تم إنشاء الحساب وتسجيل الدخول', 'user' => $user], 201);
