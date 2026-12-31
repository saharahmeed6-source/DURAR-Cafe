<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['GET']);
require_once __DIR__ . '/db.php';

$sql = "SELECT p.id, p.category_id, c.name AS category, p.name, p.description,
               p.price, p.image, p.stock
        FROM products p
        JOIN categories c ON c.id = p.category_id
        ORDER BY p.id ASC";
$result = $conn->query($sql);
$products = [];
while ($row = $result->fetch_assoc()) {
    $row['id'] = (int) $row['id'];
    $row['category_id'] = (int) $row['category_id'];
    $row['price'] = (float) $row['price'];
    $row['stock'] = (int) $row['stock'];
    $products[] = $row;
}
respond(['success' => true, 'products' => $products]);
