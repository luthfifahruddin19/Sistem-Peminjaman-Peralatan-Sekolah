<?php
error_reporting(E_ALL);
ini_set('display_errors', 0);
require_once __DIR__ . '/cors.php';
require_once __DIR__ . '/koneksi.php';
header("Content-Type: application/json; charset=UTF-8");

// Set content type (cors.php tidak mengaturnya)
header("Content-Type: application/json; charset=UTF-8");

try {
    $searchTerm = isset($_GET['search']) ? $conn->real_escape_string($_GET['search']) : '';

    // Query dasar dengan parameterized query
    $query = "SELECT * FROM peminjaman";
    $params = [];
    
    if (!empty($searchTerm)) {
        $query .= " WHERE borrower_name LIKE ? OR committee LIKE ? OR event_name LIKE ?";
        $searchParam = "%$searchTerm%";
        $params = array_fill(0, 3, $searchParam);
    }
    
    $query .= " ORDER BY tanggal_peminjaman DESC";
    
    $stmt = $conn->prepare($query);
    
    if (!empty($params)) {
        $types = str_repeat('s', count($params));
        $stmt->bind_param($types, ...$params);
    }

    $stmt->execute();
    $result = $stmt->get_result();

    $data = [];
    $errors = [];

    while ($row = $result->fetch_assoc()) {
        try {
            $id_peminjaman = $row['id_peminjaman'];
            $peralatan = [];

            $stmtAlat = $conn->prepare("
                SELECT id_peralatan, nama_peralatan, jumlah 
                FROM peralatan_dipinjam 
                WHERE id_peminjaman = ?
            ");
            $stmtAlat->bind_param("i", $id_peminjaman);
            $stmtAlat->execute();
            $alatResult = $stmtAlat->get_result();

            while ($alat = $alatResult->fetch_assoc()) {
                $peralatan[] = $alat;
            }

            $data[] = [
                "id_peminjaman" => $row['id_peminjaman'],
                "borrower_name" => $row['borrower_name'],
                "committee" => $row['committee'],
                "event_name" => $row['event_name'],
                "purpose" => $row['purpose'],
                "location" => $row['location'],
                "tanggal_peminjaman" => $row['tanggal_peminjaman'],
                "peralatan" => $peralatan
            ];
        } catch (Exception $e) {
            $errors[] = "Error processing loan ID {$id_peminjaman}: " . $e->getMessage();
        }
    }

    $response = [
        "success" => true,
        "count" => count($data),
        "data" => $data
    ];

    if (!empty($errors)) {
        $response['warnings'] = $errors;
    }

    echo json_encode($response);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "error" => $e->getMessage(),
        "trace" => $e->getTrace() // Hanya untuk development
    ]);
} finally {
    $conn->close();
}
?>