<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['GET']);
require_admin();
require_once __DIR__ . '/db.php';

function scalar(mysqli $conn, string $sql)
{
    return $conn->query($sql)->fetch_assoc()['value'];
}
respond([
    'success' => true,
    'stats' => [
        'products' => (int) scalar($conn, 'SELECT COUNT(*) AS value FROM products'),
        'categories' => (int) scalar($conn, 'SELECT COUNT(*) AS value FROM categories'),
        'users' => (int) scalar($conn, 'SELECT COUNT(*) AS value FROM users'),
        'orders' => (int) scalar($conn, 'SELECT COUNT(*) AS value FROM orders'),
        'pending_orders' => (int) scalar($conn, "SELECT COUNT(*) AS value FROM orders WHERE status = 'pending'"),
        'stock' => (int) scalar($conn, 'SELECT COALESCE(SUM(stock),0) AS value FROM products'),
        'revenue' => (float) scalar($conn, "SELECT COALESCE(SUM(total),0) AS value FROM orders WHERE status <> 'cancelled'"),
    ],
]);
