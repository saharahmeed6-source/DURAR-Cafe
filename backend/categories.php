<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['GET']);
require_once __DIR__ . '/db.php';

$result = $conn->query(
    "SELECT c.id, c.name, COUNT(p.id) AS products_count
     FROM categories c LEFT JOIN products p ON p.category_id = c.id
     GROUP BY c.id, c.name ORDER BY c.id ASC"
);
$categories = [];
while ($row = $result->fetch_assoc()) {
    $categories[] = [
        'id' => (int) $row['id'],
        'name' => $row['name'],
        'products_count' => (int) $row['products_count'],
    ];
}
respond(['success' => true, 'categories' => $categories]);
