# REPLIKAS — Sistem Peminjaman Laporan Project Work (SIM-RPL)

![Status](https://img.shields.io/badge/Status-Beta%20v0.9-orange?style=flat-square)
![Platform](https://img.shields.io/badge/Platform-Mobile--First%20Web%20App-007AFF?style=flat-square)
![Stack](https://img.shields.io/badge/Tech-TailwindCSS%20%7C%20Firebase%20%7C%20SheetJS-1C1C1E?style=flat-square)

**REPLIKAS** adalah aplikasi web *mobile-first* bergaya antarmuka iOS untuk mengelola sirkulasi peminjaman dan pengembalian **Laporan Hardcover Project Work** jurusan Rekayasa Perangkat Lunak (RPL / PPLG) secara *real-time* menggunakan pemindaian QR Code.

> **Catatan Versi Beta:**
> Proyek ini saat ini berada dalam tahap **Beta (Uji Coba Terbatas)**. Fitur inti sirkulasi peminjaman, pemindaian QR, impor data Excel, dan proteksi admin sudah dapat digunakan, namun beberapa aspek keamanan tingkat lanjut dan pelaporan masih terus dikembangkan.

---

## Fitur Utama (Versi Beta)

- **Scan QR Kamera & Pemilih Manual:** Memindai kode QR pada sampul laporan secara langsung menggunakan kamera perangkat (`html5-qrcode`) atau memilih berkas secara manual melalui pencarian cepat.
- **Transaksi Peminjaman & Pengembalian Cepat:** Pencatatan otomatis berdasarkan Nomor Induk Siswa (NIS), lengkap dengan direktori siswa terdaftar, input identitas peminjam baru, serta estimasi batas waktu pengembalian (**7 Hari Kerja**).
- **Sinkronisasi Real-Time:** Terintegrasi dengan Firebase untuk memperbarui status ketersediaan laporan (*Tersedia* / *Dipinjam*), daftar pinjaman aktif, dan riwayat aktivitas setiap berkas secara langsung.
- **Admin QR & Impor Excel (`.xlsx` / `.xls`):** Mengimpor data rekap pengumpulan Project Work (`DATA_PENGUMPULAN_PW.xlsx`) menggunakan **SheetJS**, menghasilkan kode QR otomatis untuk tiap laporan, dan mencetak stiker QR siap tempel.
- **Proteksi PIN Admin:** Akses ke tab **Admin QR** dilindungi oleh kunci layar PIN 6 digit dengan sesi berbasis `sessionStorage`.
- **Mode Terang & Mode Gelap (iOS Theme):** Mendukung pergantian tema *Light Mode* dan *Dark Mode* secara instan dengan penyimpanan preferensi lokal (`localStorage`).

---

## Teknologi yang Digunakan

- **Frontend:** HTML5, Vanilla JavaScript (ES Modules), Tailwind CSS (CDN)
- **Ikon & Tipografi:** Lucide Icons, Inter, JetBrains Mono
- **Integrasi & Pustaka:**
  - `Firebase` — Database & sinkronisasi status peminjaman *real-time*
  - `html5-qrcode` — Pemindaian QR Code melalui kamera browser
  - `QRCode.js` — Pembuatan stiker QR Code satuan maupun massal
  - `SheetJS (xlsx)` — Pembacaan dan impor dataset dari file Excel

---

## Struktur Proyek

```text
├── index.html      # Antarmuka utama, modal scanner, PIN admin, dan pengatur tema
├── app.js          # Logika Firebase, pemrosesan Excel, transaksi peminjaman, & state UI
└── README.md       # Dokumentasi proyek
