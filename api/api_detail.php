<?php
error_reporting(E_ALL);
ini_set('display_errors', 0);
require_once __DIR__ . '/cors.php';
require_once __DIR__ . '/koneksi.php';
header("Content-Type: application/json; charset=UTF-8");
// Validasi parameter ID
if (!isset($_GET['id'])) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "error" => "Parameter ID harus disertakan"
    ]);
    exit;
}

$id = (int)$_GET['id'];

try {
    // Query untuk data peminjaman
    $stmt = $conn->prepare("
        SELECT p.*, d.id_peralatan, d.nama_peralatan, d.jumlah
        FROM peminjaman p
        LEFT JOIN peralatan_dipinjam d ON p.id_peminjaman = d.id_peminjaman
        WHERE p.id_peminjaman = ?
    ");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "error" => "Data peminjaman tidak ditemukan"
        ]);
        exit;
    }

    $peminjaman = null;
    $peralatan = [];

    while ($row = $result->fetch_assoc()) {
        if ($peminjaman === null) {
            $peminjaman = [
                "id_peminjaman" => $row['id_peminjaman'],
                "borrower_name" => $row['borrower_name'],
                "committee" => $row['committee'],
                "event_name" => $row['event_name'],
                "purpose" => $row['purpose'],
                "location" => $row['location'],
                "tanggal_peminjaman" => $row['tanggal_peminjaman']
            ];
        }
        
        if (!empty($row['nama_peralatan'])) {
            $peralatan[] = [
                "id_peralatan" => $row['id_peralatan'],
                "nama_peralatan" => $row['nama_peralatan'],
                "jumlah" => $row['jumlah']
            ];
        }
    }

    // Gabungkan data
    $response = [
        "success" => true,
        "data" => array_merge($peminjaman, ["peralatan" => $peralatan])
    ];

    echo json_encode($response);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "error" => $e->getMessage()
    ]);
} finally {
    $conn->close();
}
?>