// test.php
<?php
// test.php
header("Content-Type: application/json");
echo json_encode([
    "status" => "success",
    "method" => $_SERVER['REQUEST_METHOD'],
    "timestamp" => date('Y-m-d H:i:s')
]);
?>