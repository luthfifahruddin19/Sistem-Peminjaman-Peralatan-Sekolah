<?php
// Set proper error reporting (0 for production, E_ALL for development)
error_reporting(0);
ini_set('display_errors', 0);

require_once __DIR__ . '/cors.php';
require_once __DIR__ . '/koneksi.php';
header("Content-Type: application/json; charset=UTF-8");

// For debugging only (remove in production)
// file_put_contents('input_log.txt', file_get_contents("php://input") . "\n", FILE_APPEND);

function cleanInput($data) {
    return htmlspecialchars(strip_tags(trim($data)));
}

try {
    $raw = file_get_contents('php://input');
    
    if (!$raw) {
        throw new Exception('Input kosong', 400);
    }

    $input = json_decode($raw, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Gagal decode JSON: ' . json_last_error_msg(), 400);
    }

    // Validasi dan sanitasi input
    $requiredFields = ['borrower_name', 'committee', 'event_name', 'location'];
    foreach ($requiredFields as $field) {
        if (empty($input[$field])) {
            throw new Exception("Field $field harus diisi", 400);
        }
    }

    $borrower_name = cleanInput($input['borrower_name']);
    $committee = cleanInput($input['committee']);
    $event_name = cleanInput($input['event_name']);
    $purpose = cleanInput($input['purpose'] ?? '');
    $location = cleanInput($input['location']);
    $peralatan = $input['peralatan'] ?? [];
    $tanggal_peminjaman = date('Y-m-d H:i:s');

    // Validasi peralatan
    if (empty($peralatan)) {
        throw new Exception("Minimal satu peralatan harus diisi", 400);
    }

    foreach ($peralatan as $alat) {
        if (empty($alat['nama_peralatan']) || empty($alat['jumlah']) || $alat['jumlah'] <= 0) {
            throw new Exception("Nama peralatan tidak boleh kosong dan jumlah harus > 0", 400);
        }
    }

    // Cek duplikat
    $cek = $conn->prepare("SELECT COUNT(*) as count FROM peminjaman 
                          WHERE borrower_name = ? AND event_name = ? AND DATE(tanggal_peminjaman) = CURDATE()");
    $cek->bind_param("ss", $borrower_name, $event_name);
    $cek->execute();
    $result = $cek->get_result();
    $row = $result->fetch_assoc();

    if ($row['count'] > 0) {
        throw new Exception('Data peminjaman sudah ada hari ini', 409);
    }

    // Mulai transaksi
    $conn->begin_transaction();

    try {
        // Insert peminjaman
        $stmt = $conn->prepare("INSERT INTO peminjaman 
                              (borrower_name, committee, event_name, purpose, location, tanggal_peminjaman) 
                              VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("ssssss", $borrower_name, $committee, $event_name, $purpose, $location, $tanggal_peminjaman);
        
        if (!$stmt->execute()) {
            throw new Exception("Gagal menyimpan data peminjaman: " . $conn->error);
        }
        
        $id_peminjaman = $conn->insert_id;

        // Insert peralatan
        $stmtAlat = $conn->prepare("INSERT INTO peralatan_dipinjam 
                                   (id_peminjaman, nama_peralatan, jumlah) 
                                   VALUES (?, ?, ?)");
        
        foreach ($peralatan as $alat) {
            $nama = cleanInput($alat['nama_peralatan']);
            $jumlah = intval($alat['jumlah']);

            if (!$stmtAlat->bind_param("isi", $id_peminjaman, $nama, $jumlah) || !$stmtAlat->execute()) {
                throw new Exception("Gagal menyimpan peralatan: " . $conn->error);
            }
        }

        $conn->commit();
        
        http_response_code(201);
        echo json_encode([
            'success' => true,
            'id_peminjaman' => $id_peminjaman,
            'message' => 'Data berhasil disimpan'
        ]);

    } catch (Exception $e) {
        $conn->rollback();
        throw $e;
    }

} catch (Exception $e) {
    $statusCode = $e->getCode() >= 400 && $e->getCode() < 600 ? $e->getCode() : 500;
    http_response_code($statusCode);
    
    $response = [
        'success' => false,
        'error' => $e->getMessage()
    ];
    
    // Only include trace in development
    if (error_reporting() !== 0) {
        $response['trace'] = $e->getTraceAsString();
    }
    
    echo json_encode($response);
}
?>