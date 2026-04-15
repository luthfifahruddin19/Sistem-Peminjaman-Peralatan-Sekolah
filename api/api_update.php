<?php
require_once __DIR__ . '/cors.php';
require_once __DIR__ . '/koneksi.php';

try {
    $raw = file_get_contents('php://input');
    
    if (!$raw) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Input kosong']);
        exit;
    }

    $input = json_decode($raw, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'Gagal decode JSON: ' . json_last_error_msg()
        ]);
        exit;
    }

    // Validasi input
    if (empty($input['id_peminjaman'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Missing id_peminjaman']);
        exit;
    }

    $id_peminjaman = intval($input['id_peminjaman']);
    $borrower_name = trim($input['borrower_name'] ?? '');
    $committee = trim($input['committee'] ?? '');
    $purpose = trim($input['purpose'] ?? '');
    $location = trim($input['location'] ?? '');
    $peralatan = $input['peralatan'] ?? [];

    // Mulai transaksi
    $conn->begin_transaction();

    try {
        // Update data peminjaman
        $stmt = $conn->prepare("UPDATE peminjaman SET 
                              borrower_name = ?, 
                              committee = ?, 
                              purpose = ?, 
                              location = ?
                              WHERE id_peminjaman = ?");
        $stmt->bind_param("ssssi", $borrower_name, $committee, $purpose, $location, $id_peminjaman);
        $stmt->execute();

        // Hapus peralatan lama
        $stmtDelete = $conn->prepare("DELETE FROM peralatan_dipinjam WHERE id_peminjaman = ?");
        $stmtDelete->bind_param("i", $id_peminjaman);
        $stmtDelete->execute();

        // Insert peralatan baru
        $stmtAlat = $conn->prepare("INSERT INTO peralatan_dipinjam 
                                   (id_peminjaman, nama_peralatan, jumlah) 
                                   VALUES (?, ?, ?)");
        
        foreach ($peralatan as $alat) {
            $nama = trim($alat['nama_peralatan'] ?? '');
            $jumlah = intval($alat['jumlah'] ?? 0);

            if (empty($nama) || $jumlah <= 0) {
                throw new Exception("Data peralatan tidak valid");
            }

            $stmtAlat->bind_param("isi", $id_peminjaman, $nama, $jumlah);
            $stmtAlat->execute();
        }

        $conn->commit();
        
        echo json_encode([
            'success' => true,
            'id_peminjaman' => $id_peminjaman
        ]);

    } catch (Exception $e) {
        $conn->rollback();
        throw $e;
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>