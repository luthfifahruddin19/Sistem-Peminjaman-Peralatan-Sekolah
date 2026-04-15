-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Apr 08, 2026 at 07:01 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `inventaris_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `peminjaman`
--

CREATE TABLE `peminjaman` (
  `id_peminjaman` int(11) NOT NULL,
  `borrower_name` varchar(100) NOT NULL,
  `committee` varchar(100) NOT NULL,
  `event_name` varchar(150) NOT NULL,
  `purpose` text NOT NULL,
  `location` varchar(150) NOT NULL,
  `tanggal_peminjaman` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `peminjaman`
--

INSERT INTO `peminjaman` (`id_peminjaman`, `borrower_name`, `committee`, `event_name`, `purpose`, `location`, `tanggal_peminjaman`) VALUES
(29, 'bu ita', '-', 'zoom meeting', '', 'rumah bu ita', '2025-05-28 05:21:00'),
(31, 'Sera', 'Konsumsi', 'UTS mts', '', 'Kelas tahfidz', '2025-06-02 03:54:12'),
(34, 'Bu Hesmi M', 'Seksi Konsumsi', 'Ujian Madin 1,2', '', 'Kantor Madin', '2025-06-13 07:35:21'),
(36, 'P Luthfi bagus', 'Wakil e b sefi', 'Konsumsi', 'Konsumsi haflah', 'Di lahan baru', '2025-06-16 07:50:39'),
(37, 'Ust. Ulil', 'Rapat', 'Rapat pimpinan', 'Visualisasi', 'Ruang Masjid utara', '2025-07-03 02:58:25'),
(38, 'Gus zaka', 'Nobar', 'Nobar', 'Nonton', 'Asrama putra', '2025-07-03 02:59:51'),
(39, 'Nurfi fuadin', 'Mos', 'Mos', 'Pemateri mos', 'Astri dan astra', '2025-07-08 04:28:34'),
(40, 'Pak fajr', 'Sosialisasi', 'Sosialisai', 'Presentasi', 'Masjid utra', '2025-08-05 11:03:17'),
(41, 'pak asmi', 'AMDK', 'UJIAN', '', 'DIBAWA PULANG', '2025-08-13 05:08:32'),
(42, 'pak umar', 'lomba-lomba', 'agustusan', '', 'halaman pondok dan lahan baru', '2025-08-14 03:25:00'),
(43, 'Bu Khiza dan Dini A', '-', 'Konseling', 'Isi Data Konseling', 'Ruang BK', '2025-08-19 04:46:26'),
(44, 'Pak Fajri', '-', 'Seksi Sarpras', 'Untuk keperluan sarpras', 'R guru', '2025-08-19 04:48:00'),
(45, 'Pak oohm zehn', 'Kesiswaan', 'Kesiswaan', 'Pendataan Siswa', 'R Guru', '2025-08-19 04:50:39'),
(46, 'mas khafidun', 'perpustakaan', 'inventaris perpus', 'inventaris perpus', 'perpustakaan putra', '2025-08-20 03:26:09'),
(47, 'bu hanida', 'kegiatan wali kelas', 'kelas 9', 'untuk pembelajaran', 'lt 3 asrama putri', '2025-08-20 05:10:04'),
(48, 'Bu irfa', 'Lomba bahasa arab olimpiade', 'Lomba', 'Zoom', 'Asrama putri', '2025-08-22 06:08:22'),
(49, 'Bu Anisa Seratina', 'UKIN', 'Vidio ukin', 'Pembuatan vidio ukin', 'Kelas putri', '2025-08-25 07:56:02'),
(50, 'A. Munawir Fajri', '-', '-', 'UKIN', 'Ruang Kelas D32', '2025-08-29 07:47:13'),
(51, 'A munawir fajri', 'kegiatan kelas', 'presentasi', 'm', 'kelas', '2025-10-30 01:16:29'),
(52, 'bu Retno V1dharti', 'OSAMA', 'OSAMA', 'KONSUMSI', 'R guru', '2025-11-15 07:28:51'),
(53, 'pak TAUFIK', 'PSB', 'PRESENTASI KE MIN 10', 'PRESENTASI', 'MIN 10', '2025-11-27 03:25:18'),
(54, 'Nurikah Choirunnisah', 'UAS ganjil', 'UAS Ganjil', '', 'Di ruang Guru MTs Ma&#039;arif Nu 2 Sutojayan', '2025-11-29 02:52:45'),
(55, 'Enof mufidah', 'Ujian madin', 'Ujian madin', 'Pinjam termos air 2\nRrskuker 2', 'Gudang Tu', '2025-12-09 09:36:36'),
(56, 'Sidrotul muntaha', 'kegiatan santri', 'kegiatan santri di hari tenang', 'alat nonton film', 'asrama putri at lt. 1', '2025-12-15 07:58:45'),
(57, 'NURIKAH CHOIRUNNISAH', 'Konsumsi PSB', 'PSB', 'PSB', 'Di ruang guru', '2026-01-24 03:02:25');

-- --------------------------------------------------------

--
-- Table structure for table `peralatan_dipinjam`
--

CREATE TABLE `peralatan_dipinjam` (
  `id_peralatan` int(11) NOT NULL,
  `id_peminjaman` int(11) NOT NULL,
  `nama_peralatan` varchar(150) NOT NULL,
  `jumlah` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `peralatan_dipinjam`
--

INSERT INTO `peralatan_dipinjam` (`id_peralatan`, `id_peminjaman`, `nama_peralatan`, `jumlah`) VALUES
(204, 31, 'Piring', 48),
(205, 31, 'leser', 2),
(206, 31, 'magicom', 1),
(207, 31, 'tremos', 1),
(208, 31, 'sendok', 24),
(209, 31, 'dll', 10),
(212, 29, 'azuz biru', 1),
(213, 29, 'Dll', 1),
(224, 34, 'Tremos', 1),
(225, 34, 'Magicom', 1),
(226, 36, 'Magiccom', 1),
(227, 37, 'Leptop azuz biru', 1),
(228, 37, 'Tv LG', 1),
(229, 38, 'Proyektor', 2),
(230, 39, 'Lcd proyektor', 4),
(231, 39, 'Kabel oler', 2),
(232, 39, 'Laptop', 2),
(233, 39, 'Kabel HDMI', 4),
(234, 39, 'Splitter', 2),
(235, 40, 'Proyektor putih', 1),
(238, 41, 'azuz biru', 1),
(239, 41, 'MOUSE', 1),
(243, 42, 'camera', 1),
(244, 42, 'lensa', 1),
(245, 42, 'dan lain-lain', 1),
(246, 43, 'Lenovo no6', 1),
(247, 43, 'Ces nya', 1),
(248, 43, 'Thingpad 600', 1),
(249, 43, 'Cesnya', 1),
(250, 44, 'Thinkpad 027', 1),
(251, 44, 'Cesnya', 1),
(252, 45, 'Thinkpad 005', 1),
(253, 45, 'Cesnya', 1),
(254, 46, 'azuz abu-abu', 1),
(255, 46, 'chargernya', 1),
(256, 47, 'proyektor putih', 1),
(257, 47, 'dan perangkat lainnya', 1),
(258, 48, 'Leptop azuz biru', 1),
(259, 48, 'Cesnya', 1),
(260, 49, 'Priyektor', 1),
(261, 49, 'Olor', 1),
(262, 50, 'LCD Epson Putih', 1),
(263, 50, 'Kabel HDMI', 1),
(264, 50, 'Kabel Listrik', 1),
(265, 50, 'Kabel VGA', 1),
(266, 51, 'proyektor hitam', 1),
(267, 51, 'kabel oler 2 meteran isi 4', 1),
(268, 52, 'tremos merah', 1),
(269, 53, 'STOP KONTAK ISI 4', 1),
(270, 53, 'PROYEKTOR PUTIH HDMI', 1),
(271, 53, 'HDMI PENDEK PANJANG', 2),
(272, 53, 'BOX', 1),
(273, 53, 'SALON KOTAK HITAM', 1),
(281, 54, 'Piring', 24),
(282, 54, 'Gelas', 35),
(283, 54, 'Teromos besar dan kecil', 2),
(284, 54, 'Sendok', 6),
(285, 54, 'Magicom', 2),
(286, 54, 'Leser', 1),
(287, 55, 'Termos air', 2),
(288, 55, 'Rescooker', 2),
(289, 56, 'proyektor epson putih', 1),
(290, 56, 'kabel power', 1),
(291, 56, 'kabel vga', 1),
(292, 57, 'Piring', 36),
(293, 57, 'Gelas', 24),
(294, 57, 'Sendok', 24),
(295, 57, 'Tremos', 2),
(296, 57, 'Magicom', 1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `peminjaman`
--
ALTER TABLE `peminjaman`
  ADD PRIMARY KEY (`id_peminjaman`);

--
-- Indexes for table `peralatan_dipinjam`
--
ALTER TABLE `peralatan_dipinjam`
  ADD PRIMARY KEY (`id_peralatan`),
  ADD KEY `id_peminjaman` (`id_peminjaman`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `peminjaman`
--
ALTER TABLE `peminjaman`
  MODIFY `id_peminjaman` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=58;

--
-- AUTO_INCREMENT for table `peralatan_dipinjam`
--
ALTER TABLE `peralatan_dipinjam`
  MODIFY `id_peralatan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=297;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `peralatan_dipinjam`
--
ALTER TABLE `peralatan_dipinjam`
  ADD CONSTRAINT `peralatan_dipinjam_ibfk_1` FOREIGN KEY (`id_peminjaman`) REFERENCES `peminjaman` (`id_peminjaman`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
