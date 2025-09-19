<?php
require __DIR__ . '/bootstrap.php';

$pdo = (new Database())->getConnection();

// Drop all related tables and recreate them
try {
    // Drop tables in correct order (due to foreign keys)
    $pdo->exec("DROP TABLE IF EXISTS order_items");
    $pdo->exec("DROP TABLE IF EXISTS orders");
    $pdo->exec("DROP TABLE IF EXISTS users");
    
    // Create users table
    $pdo->exec("CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY email_idx (email)
    ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");

    // Create orders table
    $pdo->exec("CREATE TABLE orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        status ENUM('pending', 'confirmed', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'pending',
        total_amount DECIMAL(10, 2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");

    // Create default admin user
    $name = 'ادراج';
    $email = 'adraj@gmail.com';
    $phone = '966505789660';
    $password = password_hash('Admin@123', PASSWORD_BCRYPT);
    
    $stmt = $pdo->prepare("INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, 'admin')");
    $stmt->execute([$name, $email, $phone, $password]);

    json_response(['success' => true, 'message' => 'Database setup complete']);

} catch (PDOException $e) {
    error_log("Setup error: " . $e->getMessage());
    json_response(['error' => $e->getMessage()], 500);
}







