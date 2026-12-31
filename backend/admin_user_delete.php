<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['DELETE']);
$admin = require_admin();
require_once __DIR__ . '/db.php';

$id = valid_id(json_body()['id'] ?? null);
if (!$id) {
    fail('معرف المستخدم غير صالح');
}
if ($id === (int) $admin['id']) {
    fail('لا يمكنك حذف حسابك الحالي', 409);
}
$stmt = $conn->prepare('SELECT role FROM users WHERE id = ? LIMIT 1');
$stmt->bind_param('i', $id);
$stmt->execute();
$existing = $stmt->get_result()->fetch_assoc();
if (!$existing) {
    fail('المستخدم غير موجود', 404);
}
if ($existing['role'] === 'admin') {
    $count = (int) $conn->query("SELECT COUNT(*) AS total FROM users WHERE role = 'admin'")->fetch_assoc()['total'];
    if ($count <= 1) {
        fail('لا يمكن حذف آخر مدير في النظام', 409);
    }
}
$stmt = $conn->prepare('DELETE FROM users WHERE id = ?');
$stmt->bind_param('i', $id);
$stmt->execute();
respond(['success' => true, 'message' => 'تم حذف المستخدم']);
