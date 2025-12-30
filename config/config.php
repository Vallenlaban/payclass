<?php

$host = "localhost";
$user = "root";
$pass = "";          // Nama variabel: $pass
$db = "users_db";  // Nama variabel: $db (Sesuai screenshot phpMyAdmin kamu)

// PERBAIKAN DI SINI:
// Pastikan variabel di dalam kurung SAMA dengan yang didefinisikan di atas
$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    die("Koneksi gagal: " . $conn->connect_error);
}

// echo "Koneksi Berhasil!"; // Uncomment baris ini kalau mau ngetes doang

?>