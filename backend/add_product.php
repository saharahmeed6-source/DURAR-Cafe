<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    exit;
}

require_once "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$name = trim($data["name"] ?? "");
$description = $data["description"] ?? "";
$price = $data["price"] ?? null;
$category = trim($data["category"] ?? "");
$image = $data["image"] ?? "";
$stock = $data["stock"] ?? 0;

if (
    $name === "" ||
    $category === "" ||
    !is_numeric($price) ||
    $price < 0 ||
    filter_var($stock, FILTER_VALIDATE_INT) === false ||
    $stock < 0
) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid product data"
    ]);
    exit;
}

$sql = "INSERT INTO products
        (name, description, price, category, image, stock)
        VALUES (?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);

$stmt->bind_param(
    "ssdssi",
    $name,
    $description,
    $price,
    $category,
    $image,
    $stock
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Product added successfully",
        "id" => $conn->insert_id
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Failed to add product"
    ]);
}

$stmt->close();
$conn->close();