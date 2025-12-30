<?php
session_start();
require_once '../config/config.php';

// Proteksi: User harus login
if (!isset($_SESSION['class'])) {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit();
}

header('Content-Type: application/json; charset=utf-8');

// Load Users from DB
$users = [];
$stmt = $conn->prepare("SELECT id, name FROM users WHERE class = '1KA25' ORDER BY name ASC");
if ($stmt) {
    $stmt->execute();
    $res = $stmt->get_result();
    while ($row = $res->fetch_assoc()) {
        $users[] = $row;
    }
    $stmt->close();
}

// Load Payment Data from JSON
$jsonFile = '../config/anggota_payments.json';
$payments = [];
if (file_exists($jsonFile)) {
    $content = file_get_contents($jsonFile);
    $rawPayments = json_decode($content, true) ?: [];

    // Index by user_id for faster lookup
    foreach ($rawPayments as $p) {
        if (isset($p['user_id'])) {
            $payments[$p['user_id']] = $p['weeks'] ?? [];
        }
    }
}

// Merge
$data = [];
foreach ($users as $u) {
    $uid = (int) $u['id'];
    $data[] = [
        'user_id' => $uid,
        'name' => $u['name'],
        'weeks_data' => $payments[$uid] ?? []
    ];
}

echo json_encode([
    'success' => true,
    'data' => $data
]);
?>