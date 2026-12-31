<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['POST', 'PUT']);
require_admin();
require_once __DIR__ . '/db.php';

$data = json_body();
$name = trim($data['name'] ?? '');
if ($name === '' || strlen($name) > 300) {
    fail('أدخل اسم التصنيف');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $stmt = $conn->prepare('INSERT INTO categories (name) VALUES (?)');
    $stmt->bind_param('s', $name);
    if (!$stmt->execute()) {
        fail($stmt->errno === 1062 ? 'هذا التصنيف موجود مسبقاً' : 'تعذر إضافة التصنيف', $stmt->errno === 1062 ? 409 : 500);
    }
    respond(['success' => true, 'message' => 'تمت إضافة التصنيف', 'id' => (int) $conn->insert_id], 201);
}

$id = valid_id($data['id'] ?? null);
if (!$id) {
    fail('معرف التصنيف غير صالح');
}
$stmt = $conn->prepare('UPDATE categories SET name = ? WHERE id = ?');
$stmt->bind_param('si', $name, $id);
if (!$stmt->execute()) {
    fail($stmt->errno === 1062 ? 'هذا التصنيف موجود مسبقاً' : 'تعذر تعديل التصنيف', $stmt->errno === 1062 ? 409 : 500);
}
respond(['success' => true, 'message' => 'تم تعديل التصنيف']);
