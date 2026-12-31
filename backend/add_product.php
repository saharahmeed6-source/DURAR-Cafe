<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['POST']);
require_admin();
require_once __DIR__ . '/db.php';

function product_input(array $data, mysqli $conn): array
{
    $name = trim($data['name'] ?? '');
    $description = trim($data['description'] ?? '');
    $image = trim($data['image'] ?? '');
    $categoryId = valid_id($data['category_id'] ?? null);
    $price = $data['price'] ?? null;
    $stock = filter_var($data['stock'] ?? null, FILTER_VALIDATE_INT);

    if ($name === '' || strlen($name) > 450 || !$categoryId ||
        !is_numeric($price) || (float) $price < 0 ||
        $stock === false || $stock < 0 || strlen($image) > 255) {
        fail('تحقق من بيانات المنتج: الاسم والتصنيف والسعر والمخزون مطلوبة وصحيحة');
    }
    $check = $conn->prepare('SELECT id FROM categories WHERE id = ? LIMIT 1');
    $check->bind_param('i', $categoryId);
    $check->execute();
    if (!$check->get_result()->fetch_assoc()) {
        fail('التصنيف المختار غير موجود');
    }
    return [$categoryId, $name, $description, (float) $price, $image, $stock];
}

[$categoryId, $name, $description, $price, $image, $stock] = product_input(json_body(), $conn);
$stmt = $conn->prepare(
    'INSERT INTO products (category_id, name, description, price, image, stock) VALUES (?, ?, ?, ?, ?, ?)'
);
$stmt->bind_param('issdsi', $categoryId, $name, $description, $price, $image, $stock);
if (!$stmt->execute()) {
    fail('تعذر إضافة المنتج', 500);
}
respond(['success' => true, 'message' => 'تمت إضافة المنتج', 'id' => (int) $conn->insert_id], 201);
