<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['PUT']);
$user = require_login();
require_once __DIR__ . '/db.php';

$data = json_body();
$orderId = valid_id($data['id'] ?? null);
$status = $data['status'] ?? '';
if (!$orderId || !in_array($status, ['pending', 'preparing', 'completed', 'cancelled'], true)) {
    fail('بيانات حالة الطلب غير صالحة');
}
$stmt = $conn->prepare('SELECT id, user_id, status FROM orders WHERE id = ? LIMIT 1');
$stmt->bind_param('i', $orderId);
$stmt->execute();
$order = $stmt->get_result()->fetch_assoc();
if (!$order) {
    fail('الطلب غير موجود', 404);
}
$isAdmin = ($user['role'] ?? '') === 'admin';
$isOwner = (int) $order['user_id'] === (int) $user['id'];
// الزبون يستطيع فقط إلغاء طلبه وهو قيد الانتظار؛ باقي الحالات للمدير.
if (!$isAdmin && !($isOwner && $status === 'cancelled' && $order['status'] === 'pending')) {
    fail('لا تملك صلاحية تغيير حالة هذا الطلب', 403);
}
if ($order['status'] === 'cancelled') {
    fail('هذا الطلب ملغي مسبقاً ولا يمكن تغيير حالته', 409);
}
if ($order['status'] === $status) {
    respond(['success' => true, 'message' => 'حالة الطلب كما هي']);
}

$conn->begin_transaction();
try {
    if ($status === 'cancelled') {
        // إعادة الكميات إلى المخزون عند الإلغاء.
        $stmt = $conn->prepare(
            'SELECT product_id, quantity FROM order_items WHERE order_id = ? AND product_id IS NOT NULL'
        );
        $stmt->bind_param('i', $orderId);
        $stmt->execute();
        $orderItems = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        $restore = $conn->prepare('UPDATE products SET stock = stock + ? WHERE id = ?');
        foreach ($orderItems as $item) {
            $quantity = (int) $item['quantity'];
            $productId = (int) $item['product_id'];
            $restore->bind_param('ii', $quantity, $productId);
            $restore->execute();
        }
    }
    $stmt = $conn->prepare('UPDATE orders SET status = ? WHERE id = ?');
    $stmt->bind_param('si', $status, $orderId);
    $stmt->execute();
    $conn->commit();
    respond(['success' => true, 'message' => 'تم تحديث حالة الطلب']);
} catch (Throwable $e) {
    error_log('DURAR order error: ' . $e->getMessage());
    $conn->rollback();
    fail('تعذر تحديث حالة الطلب', 500);
}
