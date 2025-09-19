<?php
require __DIR__ . '/bootstrap.php';

$pdo = (new Database())->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $id = $_GET['id'] ?? '';
    
    if (empty($id)) {
        json_response(['error' => 'Product ID is required'], 400);
        exit;
    }
    
    $stmt = $pdo->prepare("SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?");
    $stmt->execute([$id]);
    $product = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$product) {
        json_response(['error' => 'Product not found'], 404);
        exit;
    }
    
    // Format the response
    $response = [
        'id' => (string)$product['id'],
        'name' => $product['name'],
        'description' => $product['description'] ?: '',
        'price' => $product['price'] ? (string)$product['price'] : null,
        'imageUrl' => $product['image_url'] ?: 'https://via.placeholder.com/600x400?text=Product',
        'category' => $product['category_name'],
        'isSpecial' => (bool)$product['is_special']
    ];
    
    json_response($response);
} else {
    json_response(['error' => 'Method not allowed'], 405);
}


