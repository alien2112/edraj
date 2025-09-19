<?php
require __DIR__ . '/bootstrap.php';

$pdo = (new Database())->getConnection();

$name = 'ادراج';
$email = 'adraj@gmail.com';
$phone = '966505789660';
$password = 'Admin@123';
$passwordHash = password_hash($password, PASSWORD_BCRYPT);

try {
    // Check if user exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $exists = $stmt->fetch();

    if ($exists) {
        // Update existing user to admin
        $stmt = $pdo->prepare("UPDATE users SET role = 'admin', name = ?, phone = ?, password = ? WHERE email = ?");
        $stmt->execute([$name, $phone, $passwordHash, $email]);
        json_response([
            'success' => true,
            'message' => 'User updated as admin',
            'credentials' => [
                'email' => $email,
                'password' => $password
            ]
        ]);
    } else {
        // Create new admin user
        $stmt = $pdo->prepare("INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, 'admin')");
        $stmt->execute([$name, $email, $phone, $passwordHash]);
        json_response([
            'success' => true,
            'message' => 'Admin user created',
            'credentials' => [
                'email' => $email,
                'password' => $password
            ]
        ]);
    }
} catch (PDOException $e) {
    error_log('Admin creation error: ' . $e->getMessage());
    json_response([
        'error' => 'Failed to create/update admin',
        'details' => $e->getMessage()
    ], 500);
}