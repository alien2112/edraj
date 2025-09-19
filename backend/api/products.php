<?php
require __DIR__ . '/bootstrap.php';

$pdo = (new Database())->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Get all products
    $stmt = $pdo->query("SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ORDER BY p.created_at DESC");
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    json_response($products);
} elseif ($method === 'POST') {
    // Create a new product
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    if (!is_array($data)) { $data = $_POST ?: []; }

    $name = trim($data['name'] ?? '');
    $description = (string)($data['description'] ?? '');
    $categoryId = $data['category_id'] ?? null;
    if ($categoryId === '' || $categoryId === 0 || $categoryId === '0') { $categoryId = null; }
    $categoryId = is_null($categoryId) ? null : (int)$categoryId;
    $price = (float)($data['price'] ?? 0);
    $imageUrl = trim((string)($data['image_url'] ?? ''));
    $isSpecial = !empty($data['is_special']) ? 1 : 0;

    if ($name === '') {
        json_response(['error' => 'Name is required'], 400); exit;
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO products (name, description, category_id, price, image_url, is_special) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$name, $description, $categoryId, $price, $imageUrl, $isSpecial]);
        json_response(['success' => true, 'message' => 'Product created successfully.']);
    } catch (PDOException $e) {
        // If FK fails, fallback to null category
        if (strpos($e->getMessage(), 'foreign key') !== false || strpos($e->getMessage(), 'FOREIGN KEY') !== false) {
            $stmt = $pdo->prepare("INSERT INTO products (name, description, category_id, price, image_url, is_special) VALUES (?, ?, NULL, ?, ?, ?)");
            $stmt->execute([$name, $description, $price, $imageUrl, $isSpecial]);
            json_response(['success' => true, 'message' => 'Product created without category (category not found).']);
        } else {
            json_response(['error' => 'DB error: '.$e->getMessage()], 500);
        }
    }
} elseif ($method === 'PUT') {
    // Update a product
    $data = json_decode(file_get_contents('php://input'), true);
    $id = $_GET['id'];

    $stmt = $pdo->prepare("UPDATE products SET name = ?, description = ?, category_id = ?, price = ?, image_url = ?, is_special = ? WHERE id = ?");
    $stmt->execute([
        $data['name'],
        $data['description'],
        $data['category_id'],
        $data['price'],
        $data['image_url'],
        $data['is_special'],
        $id
    ]);

    json_response(['success' => true, 'message' => 'Product updated successfully.']);
} elseif ($method === 'DELETE') {
    // Delete a product
    $id = $_GET['id'];

    $stmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
    $stmt->execute([$id]);

    json_response(['success' => true, 'message' => 'Product deleted successfully.']);
}
