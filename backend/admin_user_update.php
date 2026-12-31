<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['PUT']);
$admin = require_admin();
require_once __DIR__ . '/db.php';

$data = json_body();
$id = valid_id($data['id'] ?? null);
$name = trim($data['name'] ?? '');
$email = strtolower(trim($data['email'] ?? ''));
$role = $data['role'] ?? '';
if (!$id || $name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    !in_array($role, ['admin', 'customer'], true)) {
    fail('تحقق من بيانات المستخدم');
}
if ($id === (int) $admin['id'] && $role !== 'admin') {
    fail('لا يمكنك إزالة صلاحية المدير عن حسابك الحالي', 409);
}
$stmt = $conn->prepare('SELECT role FROM users WHERE id = ? LIMIT 1');
$stmt->bind_param('i', $id);
$stmt->execute();
$existing = $stmt->get_result()->fetch_assoc();
if (!$existing) {
    fail('المستخدم غير موجود', 404);
}
if ($existing['role'] === 'admin' && $role === 'customer') {
    $count = (int) $conn->query("SELECT COUNT(*) AS total FROM users WHERE role = 'admin'")->fetch_assoc()['total'];
    if ($count <= 1) {
        fail('لا يمكن إزالة آخر مدير في النظام', 409);
    }
}
$stmt = $conn->prepare('UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?');
$stmt->bind_param('sssi', $name, $email, $role, $id);
if (!$stmt->execute()) {
    fail($stmt->errno === 1062 ? 'هذا البريد مستخدم من حساب آخر' : 'تعذر تعديل المستخدم', $stmt->errno === 1062 ? 409 : 500);
}
respond(['success' => true, 'message' => 'تم تعديل المستخدم']);
