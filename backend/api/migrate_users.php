<?php
require __DIR__ . '/bootstrap.php';

$pdo = (new Database())->getConnection();

// Ensure users table exists
$pdo->exec("CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");

// Add missing columns if they don't exist (MySQL 8+ supports IF NOT EXISTS)
$pdo->exec("ALTER TABLE `users`
  ADD COLUMN IF NOT EXISTS `email` VARCHAR(255) NOT NULL UNIQUE AFTER `name`,
  ADD COLUMN IF NOT EXISTS `phone` VARCHAR(255) NOT NULL AFTER `email`,
  ADD COLUMN IF NOT EXISTS `password` VARCHAR(255) NULL AFTER `phone`,
  ADD COLUMN IF NOT EXISTS `role` ENUM('customer','admin') NOT NULL DEFAULT 'customer' AFTER `password`
");

json_response(['ok' => true, 'message' => 'users table migrated']);









