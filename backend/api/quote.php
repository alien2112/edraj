<?php
require __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  json_response([ 'success' => false, 'error' => 'Method not allowed' ], 405);
  exit();
}

// Get JSON input
$rawInput = file_get_contents('php://input');
$input = json_decode($rawInput, true);

// Debug logging
error_log('Quote API - Raw input: ' . $rawInput);
error_log('Quote API - Parsed input: ' . print_r($input, true));

if (json_last_error() !== JSON_ERROR_NONE) {
  json_response([ 'success' => false, 'error' => 'Invalid JSON: ' . json_last_error_msg() ], 400);
  exit();
}

$name = isset($input['name']) ? trim((string)$input['name']) : '';
$contact = isset($input['contact']) ? trim((string)$input['contact']) : '';
$category = isset($input['category']) ? trim((string)$input['category']) : '';
$details = isset($input['details']) ? trim((string)$input['details']) : '';

if ($name === '' || $contact === '' || $category === '') {
  json_response([ 'success' => false, 'error' => 'Missing fields: name=' . $name . ', contact=' . $contact . ', category=' . $category ], 400);
  exit();
}

$record = [
  'id' => uniqid('q_', true),
  'time' => date('c'),
  'name' => $name,
  'contact' => $contact,
  'category' => $category,
  'details' => $details,
  'ip' => $_SERVER['REMOTE_ADDR'] ?? null,
];

$storeFile = __DIR__ . '/../storage/quotes.json';
@mkdir(dirname($storeFile), 0777, true);
$existing = [];
if (file_exists($storeFile)) {
  $json = file_get_contents($storeFile);
  $existing = json_decode($json ?: '[]', true) ?: [];
}
$existing[] = $record;
file_put_contents($storeFile, json_encode($existing, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));

// Create WhatsApp message - simple format like your working examples
$whatsappMessage = "طلب عرض سعر جديد - الاسم: {$name} - وسيلة التواصل: {$contact} - القسم: {$category} - التفاصيل: {$details}";

// Debug logging
error_log('WhatsApp message: ' . $whatsappMessage);

// WhatsApp phone number (from admin setup)
$whatsappPhone = '966505789660';
$whatsappUrl = "https://wa.me/{$whatsappPhone}?text=" . urlencode($whatsappMessage);

// Debug the final URL
error_log('Final WhatsApp URL: ' . $whatsappUrl);

json_response([ 
  'success' => true, 
  'whatsapp_url' => $whatsappUrl 
]);







