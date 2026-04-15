<?php
// api/cors.php - Central CORS configuration

// Allow from any origin (ubah sesuai kebutuhan)
$allowedOrigins = [
    'http:https://sistempeminjamanperalatansekolah1.netlify.app'
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins)) {
    header("Access-Control-Allow-Origin: $origin");
}

header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Credentials: true");
header("Vary: Origin");
header("Access-Control-Max-Age: 3600");

// Immediately exit for OPTIONS requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header("HTTP/1.1 204 No Content");
    exit(0);
}
?>