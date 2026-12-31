<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['DELETE']);
require_admin();
require_once __DIR__ . '/db.php';

$id = valid_id(json_body()['id'] ?? null);
if (!$id) {
    fail('معرف المنتج غير صالح');
}
$stmt = $conn->prepare('DELETE FROM products WHERE id = ?');
$stmt->bind_param('i', $id);
$stmt->execute();
if ($stmt->affected_rows === 0) {
    fail('المنتج غير موجود', 404);
}
respond(['success' => true, 'message' => 'تم حذف المنتج']);
