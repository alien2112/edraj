<?php
require __DIR__ . '/bootstrap.php';

$name = isset($_GET['name']) ? trim((string)$_GET['name']) : '';

$pdo = (new Database())->getConnection();

// Ensure minimal tables exist
$pdo->exec("CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");

$pdo->exec("CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category_id INT NULL,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  image_url VARCHAR(255),
  is_special BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");

$items = [];
if ($name !== '') {
  $stmt = $pdo->prepare('SELECT id FROM categories WHERE name = ?');
  $stmt->execute([$name]);
  $cat = $stmt->fetch(PDO::FETCH_ASSOC);
  if ($cat) {
    $cid = (int)$cat['id'];
    $stmt = $pdo->prepare('SELECT id, name, image_url, price FROM products WHERE category_id = ? ORDER BY created_at DESC');
    $stmt->execute([$cid]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as $r) {
      $items[] = [
        'id' => (string)$r['id'],
        'title' => $r['name'],
        'imageUrl' => $r['image_url'] ?: 'https://via.placeholder.com/600x400?text=Product',
        'price' => $r['price'] !== null ? (string)$r['price'] . ' ر.س' : null,
      ];
    }
  }
}

json_response([ 'name' => $name, 'items' => $items ]);


