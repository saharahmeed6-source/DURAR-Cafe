<?php
require_once __DIR__ . '/helpers.php';
start_api();
require_method(['GET']);
require_once __DIR__ . '/db.php';
$row = $conn->query('SELECT DATABASE() AS db')->fetch_assoc();
respond(['success' => true, 'message' => 'الاتصال بقاعدة البيانات يعمل', 'database' => $row['db']]);
