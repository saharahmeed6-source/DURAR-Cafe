<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['DELETE']);
require_admin();
require_once __DIR__ . '/db.php';

$id = valid_id(json_body()['id'] ?? null);
if (!$id) {
    fail('معرف التصنيف غير صالح');
}
$stmt = $conn->prepare('SELECT COUNT(*) AS total FROM products WHERE category_id = ?');
$stmt->bind_param('i', $id);
$stmt->execute();
if ((int) $stmt->get_result()->fetch_assoc()['total'] > 0) {
    fail('لا يمكن حذف تصنيف يحتوي على منتجات؛ انقل المنتجات أو احذفها أولاً', 409);
}
$stmt = $conn->prepare('DELETE FROM categories WHERE id = ?');
$stmt->bind_param('i', $id);
$stmt->execute();
if ($stmt->affected_rows === 0) {
    fail('التصنيف غير موجود', 404);
}
respond(['success' => true, 'message' => 'تم حذف التصنيف']);
