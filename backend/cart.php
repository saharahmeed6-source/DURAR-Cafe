<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['GET', 'POST', 'PUT', 'DELETE']);
$user = require_login();
require_once __DIR__ . '/db.php';
$userId = (int) $user['id'];

function cart_payload(mysqli $conn, int $userId): array
{
    $stmt = $conn->prepare(
        "SELECT p.id, p.category_id, c.name AS category, p.name, p.description,
                p.price, p.image, p.stock, ci.quantity
         FROM cart_items ci
         JOIN products p ON p.id = ci.product_id
         JOIN categories c ON c.id = p.category_id
         WHERE ci.user_id = ? ORDER BY ci.created_at ASC"
    );
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $items = [];
    $total = 0.0;
    foreach ($stmt->get_result()->fetch_all(MYSQLI_ASSOC) as $row) {
        foreach (['id', 'category_id', 'stock', 'quantity'] as $key) $row[$key] = (int) $row[$key];
        $row['price'] = (float) $row['price'];
        $total += $row['price'] * $row['quantity'];
        $items[] = $row;
    }
    return ['success' => true, 'items' => $items, 'total' => $total];
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    respond(cart_payload($conn, $userId));
}

$data = json_body();
$productId = valid_id($data['product_id'] ?? null);
if (!$productId) {
    fail('معرف المنتج غير صالح');
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $stmt = $conn->prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?');
    $stmt->bind_param('ii', $userId, $productId);
    $stmt->execute();
    respond(cart_payload($conn, $userId) + ['message' => 'تم حذف المنتج من السلة']);
}

$quantity = filter_var($data['quantity'] ?? 1, FILTER_VALIDATE_INT);
if ($quantity === false || $quantity < 0 || $quantity > 99) {
    fail('الكمية غير صالحة');
}
$stmt = $conn->prepare('SELECT stock FROM products WHERE id = ? LIMIT 1');
$stmt->bind_param('i', $productId);
$stmt->execute();
$product = $stmt->get_result()->fetch_assoc();
if (!$product) {
    fail('المنتج غير موجود', 404);
}
$stock = (int) $product['stock'];
if ($stock <= 0) {
    fail('هذا المنتج غير متوفر حالياً', 409);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // إضافة للسلة: تزيد الكمية الحالية إن وجد المنتج.
    $add = max(1, $quantity);
    $stmt = $conn->prepare(
        'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, LEAST(?, ?))
         ON DUPLICATE KEY UPDATE quantity = LEAST(quantity + VALUES(quantity), ?)'
    );
    $stmt->bind_param('iiiii', $userId, $productId, $add, $stock, $stock);
    $stmt->execute();
    respond(cart_payload($conn, $userId) + ['message' => 'تمت الإضافة إلى السلة']);
}

// PUT: تعيين كمية محددة، والصفر يعني الحذف.
if ($quantity === 0) {
    $stmt = $conn->prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?');
    $stmt->bind_param('ii', $userId, $productId);
    $stmt->execute();
} else {
    $quantity = min($quantity, $stock);
    $stmt = $conn->prepare(
        'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)'
    );
    $stmt->bind_param('iii', $userId, $productId, $quantity);
    $stmt->execute();
}
respond(cart_payload($conn, $userId) + ['message' => 'تم تحديث السلة']);
