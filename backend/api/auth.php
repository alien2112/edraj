<?php
require __DIR__ . '/bootstrap.php';

$pdo = (new Database())->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// Debug incoming request
error_log("Request: $method $action");
error_log("Headers: " . json_encode(getallheaders()));
$input = file_get_contents('php://input');
error_log("Raw input: $input");

// Ensure users table exists with all required columns
try {
  // Create if not exists
  $pdo->exec("CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY email_idx (email)
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
} catch (PDOException $e) {
  error_log("Table setup error: " . $e->getMessage());
}

function make_token(array $user): string {
  $payload = [
    'user_id' => $user['id'],
    'exp' => time() + (60 * 60 * 24) // 24 hours
  ];
  $header = base64_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
  $payload = base64_encode(json_encode($payload));
  $signature = hash_hmac('sha256', "$header.$payload", SECRET_KEY, true);
  $signature = base64_encode($signature);
  return "$header.$payload.$signature";
}

if ($method === 'POST' && $action === 'register') {
  $data = json_decode($input, true);
  error_log("Parsed register data: " . json_encode($data));
  
  $name = trim($data['name'] ?? '');
  $email = trim($data['email'] ?? '');
  $phone = trim($data['phone'] ?? '');
  $password = $data['password'] ?? '';
  
  if ($name === '' || $email === '' || $phone === '' || $password === '') {
    json_response([
      'error' => 'Missing fields',
      'received' => [
        'name' => $name,
        'email' => $email,
        'phone' => $phone,
        'hasPassword' => !empty($password)
      ]
    ], 400);
    exit;
  }
  
  $hash = password_hash($password, PASSWORD_BCRYPT);
  $stmt = $pdo->prepare("INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)");
  try { 
    $stmt->execute([$name, $email, $phone, $hash]); 
  } catch (PDOException $e) { 
    json_response(['error' => 'Email already exists'], 400);
    exit; 
  }
  
  $id = (int)$pdo->lastInsertId();
  $user = $pdo->query("SELECT id, name, email, phone, role, created_at FROM users WHERE id = $id")->fetch();
  $token = make_token($user);
  json_response(['token' => $token, 'user' => $user]);
  exit;
}

if ($method === 'POST' && $action === 'login') {
  $data = json_decode($input, true);
  error_log("Parsed login data: " . json_encode($data));
  
  $email = trim($data['email'] ?? '');
  $password = $data['password'] ?? '';
  
  if (!$email || !$password) {
    json_response(['error' => 'Email and password required'], 400);
    exit;
  }

  $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ? LIMIT 1");
  $stmt->execute([$email]);
  $user = $stmt->fetch();
  
  if (!$user || !password_verify($password, $user['password'])) {
    json_response(['error' => 'Invalid credentials'], 401);
    exit;
  }
  
  $token = make_token($user);
  unset($user['password']);
  json_response(['token' => $token, 'user' => $user]);
  exit;
}

if ($method === 'GET' && $action === 'me') {
  $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
  if (stripos($auth, 'Bearer ') !== 0) {
    json_response(['error' => 'Unauthorized'], 401);
    exit;
  }
  
  $token = substr($auth, 7);
  $parts = explode('.', $token);
  if (count($parts) !== 3) {
    json_response(['error' => 'Invalid token'], 401);
    exit;
  }
  
  list($header, $payload, $signature) = $parts;
  $payload_decoded = json_decode(base64_decode($payload), true);
  if (!$payload_decoded || !isset($payload_decoded['user_id']) || $payload_decoded['exp'] < time()) {
    json_response(['error' => 'Token expired'], 401);
    exit;
  }
  
  $expected_signature = base64_encode(hash_hmac('sha256', "$header.$payload", SECRET_KEY, true));
  if (!hash_equals($expected_signature, $signature)) {
    json_response(['error' => 'Invalid signature'], 401);
    exit;
  }
  
  $id = $payload_decoded['user_id'];
  $stmt = $pdo->prepare("SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?");
  $stmt->execute([$id]);
  $user = $stmt->fetch();
  
  if ($user) {
    json_response(['user' => $user]);
  } else {
    json_response(['error' => 'User not found'], 401);
  }
  exit;
}

json_response(['error' => 'Not found'], 404);