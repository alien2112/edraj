<?php
require __DIR__ . '/bootstrap.php';

$pdo = (new Database())->getConnection();
try {
  // Ensure minimal tables exist to avoid 500s on fresh installs
  $pdo->exec("CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");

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

  $pdo->exec("CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    status ENUM('pending','confirmed','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");

  $users = (int)$pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
  $products = (int)$pdo->query("SELECT COUNT(*) FROM products")->fetchColumn();
  $orders = (int)$pdo->query("SELECT COUNT(*) FROM orders")->fetchColumn();
  $revenue = (float)$pdo->query("SELECT COALESCE(SUM(total_amount),0) FROM orders WHERE status IN ('confirmed','shipped','delivered')")->fetchColumn();

  json_response([
    'users' => $users,
    'products' => $products,
    'orders' => $orders,
    'revenue' => $revenue,
  ]);
} catch (PDOException $e) {
  error_log('admin_stats error: ' . $e->getMessage());
  json_response(['error' => 'Failed to fetch stats'], 500);
}


