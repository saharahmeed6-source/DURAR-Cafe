<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: PUT, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "PUT") {
    http_response_code(405);
    exit;
}

require_once "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$id = filter_var($data["id"] ?? null, FILTER_VALIDATE_INT);
$name = trim($data["name"] ?? "");
$description = $data["description"] ?? "";
$price = $data["price"] ?? null;
$category = trim($data["category"] ?? "");
$image = $data["image"] ?? "";
$stock = filter_var($data["stock"] ?? 0, FILTER_VALIDATE_INT);

if (
    !$id ||
    $id < 1 ||
    $name === "" ||
    $category === "" ||
    !is_numeric($price) ||
    $price < 0 ||
    $stock === false ||
    $stock < 0
) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid product data"
    ]);
    exit;
}

$sql = "UPDATE products SET
        name = ?,
        description = ?,
        price = ?,
        category = ?,
        image = ?,
        stock = ?
        WHERE id = ?";

$stmt = $conn->prepare($sql);

$stmt->bind_param(
    "ssdssii",
    $name,
    $description,
    $price,
    $category,
    $image,
    $stock,
    $id
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Update executed successfully",
        "affected_rows" => $stmt->affected_rows
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Failed to update product"
    ]);
}

$stmt->close();
$conn->close();