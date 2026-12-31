<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['GET', 'POST']);
$user = require_login();
require_once __DIR__ . '/db.php';
$userId = (int) $user['id'];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // المدير يرى كل الطلبات، والزبون يرى طلباته فقط.
    if (($user['role'] ?? '') === 'admin') {
        $result = $conn->query(
            "SELECT o.id, o.user_id, u.name AS customer_name, u.email AS customer_email,
                    o.total, o.status, o.created_at
             FROM orders o JOIN users u ON u.id = o.user_id
             ORDER BY o.created_at DESC, o.id DESC"
        );
        $orders = $result->fetch_all(MYSQLI_ASSOC);
    } else {
        $stmt = $conn->prepare(
            "SELECT o.id, o.user_id, u.name AS customer_name, u.email AS customer_email,
                    o.total, o.status, o.created_at
             FROM orders o JOIN users u ON u.id = o.user_id
             WHERE o.user_id = ? ORDER BY o.created_at DESC, o.id DESC"
        );
        $stmt->bind_param('i', $userId);
        $stmt->execute();
        $orders = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }
    foreach ($orders as &$order) {
        $order['id'] = (int) $order['id'];
        $order['user_id'] = (int) $order['user_id'];
        $order['total'] = (float) $order['total'];
        $stmt = $conn->prepare(
            'SELECT product_id, product_name, price, quantity FROM order_items WHERE order_id = ? ORDER BY id ASC'
        );
        $stmt->bind_param('i', $order['id']);
        $stmt->execute();
        $order['items'] = array_map(function ($item) {
            $item['product_id'] = $item['product_id'] === null ? null : (int) $item['product_id'];
            $item['price'] = (float) $item['price'];
            $item['quantity'] = (int) $item['quantity'];
            return $item;
        }, $stmt->get_result()->fetch_all(MYSQLI_ASSOC));
    }
    unset($order);
    respond(['success' => true, 'orders' => $orders]);
}

// POST: إنشاء طلب من سلة المستخدم داخل معاملة واحدة (Transaction)
// حتى لا يُخصم المخزون أو تُفرغ السلة إذا فشلت أي خطوة.
$conn->begin_transaction();
try {
    $stmt = $conn->prepare(
        "SELECT p.id, p.name, p.price, p.stock, ci.quantity
         FROM cart_items ci JOIN products p ON p.id = ci.product_id
         WHERE ci.user_id = ? FOR UPDATE"
    );
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $items = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    if (!$items) {
        $conn->rollback();
        fail('السلة فارغة، أضف منتجات قبل إتمام الطلب', 409);
    }
    $total = 0.0;
    foreach ($items as $item) {
        if ((int) $item['quantity'] > (int) $item['stock']) {
            $conn->rollback();
            fail('الكمية المطلوبة من «' . $item['name'] . '» أكبر من المخزون المتوفر', 409);
        }
        $total += (float) $item['price'] * (int) $item['quantity'];
    }
    $stmt = $conn->prepare("INSERT INTO orders (user_id, total, status) VALUES (?, ?, 'pending')");
    $stmt->bind_param('id', $userId, $total);
    $stmt->execute();
    $orderId = (int) $conn->insert_id;

    $insertItem = $conn->prepare(
        'INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES (?, ?, ?, ?, ?)'
    );
    $decrement = $conn->prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
    foreach ($items as $item) {
        $productId = (int) $item['id'];
        $quantity = (int) $item['quantity'];
        $price = (float) $item['price'];
        $insertItem->bind_param('iisdi', $orderId, $productId, $item['name'], $price, $quantity);
        $insertItem->execute();
        $decrement->bind_param('ii', $quantity, $productId);
        $decrement->execute();
    }
    $stmt = $conn->prepare('DELETE FROM cart_items WHERE user_id = ?');
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $conn->commit();
    respond([
        'success' => true,
        'message' => 'تم إنشاء الطلب بنجاح',
        'order' => ['id' => $orderId, 'total' => $total, 'status' => 'pending'],
    ], 201);
} catch (Throwable $e) {
    error_log('DURAR order error: ' . $e->getMessage());
    $conn->rollback();
    fail('تعذر إنشاء الطلب، حاول مرة أخرى', 500);
}
