<?php
require __DIR__ . '/bootstrap.php';

$pdo = (new Database())->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
  // Ensure table exists
  $pdo->exec("CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");

  // Seed defaults if empty
  $count = (int)$pdo->query("SELECT COUNT(*) FROM categories")->fetchColumn();
  if ($count === 0) {
    $defaults = [
      'الدروع التذكارية',
      'الاستاندات',
      'الاعلام',
      'اعمال اكرليك',
      'الاختام',
    ];
    $ins = $pdo->prepare('INSERT IGNORE INTO categories (name) VALUES (?)');
    foreach ($defaults as $n) { try { $ins->execute([$n]); } catch (PDOException $e) { /* ignore */ } }
  }

  $rows = $pdo->query("SELECT id, name FROM categories ORDER BY name ASC")->fetchAll(PDO::FETCH_ASSOC);
  json_response($rows);
  exit;
}

if ($method === 'POST') {
  $raw = file_get_contents('php://input');
  $data = json_decode($raw, true);
  if (!is_array($data)) { $data = $_POST ?: []; }
  $name = trim($data['name'] ?? '');
  if ($name === '') { json_response(['error' => 'name required'], 400); exit; }
  try {
    $stmt = $pdo->prepare('INSERT INTO categories (name) VALUES (?)');
    $stmt->execute([$name]);
    json_response(['success' => true]);
  } catch (PDOException $e) {
    json_response(['error' => 'duplicate or db error'], 400);
  }
  exit;
}

json_response(['error' => 'Not found'], 404);


