<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['GET', 'POST', 'DELETE']);
$user = require_login();
require_once __DIR__ . '/db.php';
$userId = (int) $user['id'];

function favorites_payload(mysqli $conn, int $userId): array
{
    $stmt = $conn->prepare(
        "SELECT p.id, p.category_id, c.name AS category, p.name, p.description,
                p.price, p.image, p.stock
         FROM favorites f
         JOIN products p ON p.id = f.product_id
         JOIN categories c ON c.id = p.category_id
         WHERE f.user_id = ? ORDER BY f.created_at DESC"
    );
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $items = [];
    foreach ($stmt->get_result()->fetch_all(MYSQLI_ASSOC) as $row) {
        foreach (['id', 'category_id', 'stock'] as $key) $row[$key] = (int) $row[$key];
        $row['price'] = (float) $row['price'];
        $items[] = $row;
    }
    return ['success' => true, 'items' => $items];
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    respond(favorites_payload($conn, $userId));
}
$productId = valid_id(json_body()['product_id'] ?? null);
if (!$productId) {
    fail('معرف المنتج غير صالح');
}
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $stmt = $conn->prepare('DELETE FROM favorites WHERE user_id = ? AND product_id = ?');
    $stmt->bind_param('ii', $userId, $productId);
    $stmt->execute();
    respond(favorites_payload($conn, $userId) + ['message' => 'تمت الإزالة من المفضلة']);
}
$stmt = $conn->prepare('SELECT id FROM products WHERE id = ? LIMIT 1');
$stmt->bind_param('i', $productId);
$stmt->execute();
if (!$stmt->get_result()->fetch_assoc()) {
    fail('المنتج غير موجود', 404);
}
$stmt = $conn->prepare('INSERT IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)');
$stmt->bind_param('ii', $userId, $productId);
$stmt->execute();
respond(favorites_payload($conn, $userId) + ['message' => 'تمت الإضافة إلى المفضلة']);
