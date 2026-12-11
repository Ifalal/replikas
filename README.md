<div align="center">

# REPLIKAS
### Sistem Peminjaman Laporan Project Work (SIM-RPL)

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-007AFF?style=for-the-badge&logo=github&logoColor=white)](https://ifalal.github.io/replikas/)
![Status](https://img.shields.io/badge/Status-Beta_v0.9-FF9500?style=for-the-badge)
![Platform](https://img.shields.io/badge/UI-Mobile--First_iOS_Style-1C1C1E?style=for-the-badge&logo=apple&logoColor=white)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript_ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase_Firestore-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![SheetJS](https://img.shields.io/badge/SheetJS_XLSX-217346?style=flat-square&logo=microsoft-excel&logoColor=white)

**REPLIKAS** adalah aplikasi web *mobile-first* bergaya antarmuka iOS untuk mendigitalisasi sirkulasi peminjaman dan pengembalian **Laporan Hardcover Project Work** jurusan Rekayasa Perangkat Lunak (RPL / PPLG) secara *real-time* menggunakan pemindaian QR Code per berkas.

[Buka Aplikasi](https://ifalal.github.io/replikas/) · [Laporkan Bug](https://github.com/Ifalal/replikas/issues) · [Struktur Proyek](#struktur-proyek)

</div>

---

> **Status Pengembangan (Beta v0.9)**
> Sistem ini berada dalam tahap **uji coba terbatas (Beta)**. Seluruh fitur inti—pemindaian QR via kamera, sinkronisasi status *real-time*, impor dataset Excel, cetak massal stiker QR, dan proteksi PIN admin—sudah beroperasi penuh, sementara modul pelaporan ekspor dan keamanan tingkat lanjut masih terus disempurnakan.

---

## Mengapa REPLIKAS?

Pencatatan peminjaman laporan Project Work secara manual di buku tulis sering menimbulkan masalah buku hilang tanpa jejak, antrean lama, dan rekap data yang berantakan. **REPLIKAS** mengubah proses tersebut menjadi hitungan detik:

```text
[Scan QR Sampul Buku] ──▶ [Validasi NIS Otomatis] ──▶ [Status Real-Time Terupdate]
