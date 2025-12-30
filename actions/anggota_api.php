<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

// File path for storage
$file = '../config/anggota_payments.json';

// Ensure file exists
if (!file_exists($file)) {
    file_put_contents($file, json_encode([]));
}

// Helper to send response
function sendResponse($success, $data = null, $error = null)
{
    echo json_encode([
        'success' => $success,
        'data' => $data,
        'error' => $error
    ]);
    exit();
}

// GET Request: Read Data
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Both Admin and User can read
    if (!isset($_SESSION['class'])) {
        sendResponse(false, null, 'Unauthorized');
    }

    $content = file_get_contents($file);
    $data = json_decode($content, true) ?: [];
    sendResponse(true, $data);
}

// POST Request: Save Data
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Only Admin can write
    if (!isset($_SESSION['class']) || strtoupper($_SESSION['class']) !== 'ADMIN') {
        sendResponse(false, null, 'Unauthorized: Only Admin can save data');
    }

    $input = json_decode(file_get_contents('php://input'), true);

    // Validate input (should be an array of objects)
    // Expecting: [ { user_id: 1, weeks: [...] }, ... ]

    // Handle wrapped data if present (fix for previous issue)
    if (isset($input['data']) && is_array($input['data'])) {
        $input = $input['data'];
    }

    if (!is_array($input)) {
        sendResponse(false, null, 'Invalid data format');
    }

    // Save to file
    if (file_put_contents($file, json_encode($input, JSON_PRETTY_PRINT))) {
        sendResponse(true);
    } else {
        sendResponse(false, null, 'Failed to write to file');
    }
}
?>