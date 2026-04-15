<?php
// Database configuration
$host = "localhost";
$user = "root";
$pass = "";
$db   = "inventaris_db";

// Create connection
$conn = new mysqli($host, $user, $pass, $db);

// Check connection
if ($conn->connect_error) {
    http_response_code(500);
    die(json_encode([
        "success" => false,
        "error" => "Database connection failed: " . $conn->connect_error
    ]));
}

// Set charset
$conn->set_charset("utf8mb4");
?>