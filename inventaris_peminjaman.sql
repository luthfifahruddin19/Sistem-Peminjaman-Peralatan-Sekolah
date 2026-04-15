-- -----------------------------------------------------
-- Schema for Sistem Inventaris Peminjaman Peralatan Sekolah
-- -----------------------------------------------------

-- Gunakan atau buat database
CREATE DATABASE IF NOT EXISTS inventaris_db;
USE inventaris_db;

-- Hapus tabel jika sudah ada
DROP TABLE IF EXISTS peralatan_dipinjam;
DROP TABLE IF EXISTS peminjaman;
DROP TABLE IF EXISTS users;

-- Tabel: peminjaman
CREATE TABLE peminjaman (
    id_peminjaman INT AUTO_INCREMENT PRIMARY KEY,
    borrower_name VARCHAR(100) NOT NULL,
    committee VARCHAR(100) NOT NULL,
    event_name VARCHAR(150) NOT NULL,
    purpose TEXT NOT NULL,
    location VARCHAR(150) NOT NULL,
    tanggal_peminjaman DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tabel: peralatan_dipinjam
CREATE TABLE peralatan_dipinjam (
    id_peralatan INT AUTO_INCREMENT PRIMARY KEY,
    id_peminjaman INT NOT NULL,
    nama_peralatan VARCHAR(150) NOT NULL,
    jumlah INT NOT NULL,
    FOREIGN KEY (id_peminjaman) REFERENCES peminjaman(id_peminjaman) ON DELETE CASCADE
);

-- Tabel opsional: users
CREATE TABLE users (
    id_user INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user'
);

-- Contoh insert untuk pengujian
INSERT INTO peminjaman (borrower_name, committee, event_name, purpose, location)
VALUES ('Ahmad', 'Panitia HUT Sekolah', 'Lomba Futsal', 'Kegiatan Olahraga', 'Lapangan Utama');

-- Contoh insert ke peralatan, id_peminjaman = 1
INSERT INTO peralatan_dipinjam (id_peminjaman, nama_peralatan, jumlah)
VALUES
(1, 'Bola Futsal', 3),
(1, 'Rompi', 10);
