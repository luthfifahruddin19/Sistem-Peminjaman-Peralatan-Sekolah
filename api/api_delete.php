<?php
error_reporting(E_ALL);
ini_set('display_errors', 0);
require_once __DIR__ . '/cors.php';
require_once __DIR__ . '/koneksi.php';
header("Content-Type: application/json; charset=UTF-8");
// Validasi method request
if ($_SERVER['REQUEST_METHOD'] !== 'DELETE' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "error" => "Method not allowed. Only DELETE or POST methods are accepted."
    ]);
    exit;
}

// Ambil data input
$input = json_decode(file_get_contents('php://input'), true);

// Validasi ID
if (empty($input['id'])) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "error" => "Parameter ID harus disertakan"
    ]);
    exit;
}

try {
    $conn->begin_transaction();
    $id = (int)$input['id'];

    // Hapus peralatan terlebih dahulu (karena ada foreign key constraint)
    $stmt = $conn->prepare("DELETE FROM peralatan_dipinjam WHERE id_peminjaman = ?");
    $stmt->bind_param("i", $id);
    if (!$stmt->execute()) {
        throw new Exception("Gagal menghapus data peralatan");
    }

    // Hapus data peminjaman
    $stmt = $conn->prepare("DELETE FROM peminjaman WHERE id_peminjaman = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        $conn->commit();
        echo json_encode([
            "success" => true,
            "message" => "Data peminjaman berhasil dihapus",
            "deletedId" => $id
        ]);
    } else {
        throw new Exception("Gagal menghapus data peminjaman");
    }
} catch (Exception $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "error" => $e->getMessage()
    ]);
} finally {
    $conn->close();
}
?>