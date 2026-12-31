<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['GET']);
require_admin();
require_once __DIR__ . '/db.php';

$result = $conn->query(
    "SELECT u.id, u.name, u.email, u.role, u.created_at, COUNT(o.id) AS orders_count
     FROM users u LEFT JOIN orders o ON o.user_id = u.id
     GROUP BY u.id, u.name, u.email, u.role, u.created_at
     ORDER BY u.id ASC"
);
$users = [];
while ($row = $result->fetch_assoc()) {
    $row['id'] = (int) $row['id'];
    $row['orders_count'] = (int) $row['orders_count'];
    $users[] = $row;
}
respond(['success' => true, 'users' => $users]);
