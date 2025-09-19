<?php
require __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  json_response(['error' => 'Method not allowed'], 405); exit;
}

if (!isset($_FILES['file'])) {
  json_response(['error' => 'No file uploaded'], 400); exit;
}

$file = $_FILES['file'];
if ($file['error'] !== UPLOAD_ERR_OK) {
  json_response(['error' => 'Upload error code '.$file['error']], 400); exit;
}

$allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mime = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);
if (!isset($allowed[$mime])) {
  json_response(['error' => 'Unsupported file type'], 400); exit;
}

$ext = $allowed[$mime];

// Optional subfolder by category and filename by title
$category = isset($_POST['category']) ? trim((string)$_POST['category']) : '';
$title = isset($_POST['title']) ? trim((string)$_POST['title']) : '';

$slugify = function(string $s): string {
  $s = preg_replace('~[\\/:*?"<>|]+~u', '-', $s);
  $s = preg_replace('~\s+~u', '-', $s);
  return trim($s, '-_ ');
};

$sub = '';
if ($category !== '') { $sub = '/' . $slugify($category); }

$dir = __DIR__ . '/uploads' . $sub; // inside api/ so the server can serve /uploads
@mkdir($dir, 0777, true);

$filename = $title !== '' ? $slugify($title) . '.' . $ext : (uniqid('img_', true) . '.' . $ext);
$dest = $dir . '/' . $filename;
if (!move_uploaded_file($file['tmp_name'], $dest)) {
  json_response(['error' => 'Failed to save file'], 500); exit;
}

// Public URL relative to API docroot
$baseUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'];
$url = $baseUrl . '/uploads' . $sub . '/' . $filename;

json_response(['url' => $url]);


