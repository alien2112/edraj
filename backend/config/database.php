<?php
class Database {
  private $host = '127.0.0.1';
  private $port = '3306';
  private $dbName = 'adraj';  // Changed to 'adraj'
  private $username = 'root';
  private $password = 'root';     // Default empty password for XAMPP
  private $conn = null;

  public function getConnection() {
    if ($this->conn) return $this->conn;
    try {
      // First connect to MySQL server without DB to ensure DB exists
      $dsnNoDb = "mysql:host={$this->host};port={$this->port};charset=utf8mb4";
      $serverPdo = new PDO($dsnNoDb, $this->username, $this->password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
      ]);
      $serverPdo->exec("CREATE DATABASE IF NOT EXISTS `{$this->dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");

      // Connect to the database
      $dsn = "mysql:host={$this->host};port={$this->port};dbname={$this->dbName};charset=utf8mb4";
      $this->conn = new PDO($dsn, $this->username, $this->password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
      ]);
    } catch (PDOException $e) {
      http_response_code(500);
      header('Content-Type: application/json');
      echo json_encode(['error' => 'Database connection failed', 'details' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
      exit;
    }
    return $this->conn;
  }
}