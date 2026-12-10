# KasKita — Sistem Informasi Pengelolaan Kas Himpunan Mahasiswa

Aplikasi web manajemen keuangan dan iuran kas organisasi kemahasiswaan berbasis peran (*Role-Based Access Control*) untuk **Bendahara (Admin)** dan **Anggota (User)**. Dibangun untuk meningkatkan efisiensi pencatatan iuran tunai maupun transfer, mempercepat verifikasi bukti pembayaran, serta mewujudkan transparansi pengeluaran kas organisasi secara *real-time*.

> **Tugas Besar Mata Kuliah Sistem Informasi**  
> Program Studi S1 Teknologi Informasi — Fakultas Informatika  
> Telkom University Jakarta • 2026

---

## Anggota Kelompok 5 (24-002)

| Nama Lengkap | NIM |
| :--- | :--- |
| Fernando Malengga | `103062400009` |
| Wiguna Aldrin Maulana | `103062400119` |
| Rizqy Tyanda Garzla | `103062400004` |
| Muhammad Hafiz | `103062400069` |
| Muhammad Khairan Najmi | `103062430014` |
| Muhammad Zhaqi Iliassyah | `103062430010` |

---

## Fitur Utama

### 1. Peran Bendahara (Admin)
* **Dasbor Ringkasan Keuangan:** Memantau total saldo aktif, total pemasukan, total pengeluaran, jumlah transaksi berstatus `Pending`, serta aksi cepat *Approve / Reject*.
* **Kelola Anggota & Pengurus (`FR-07`):** Menambah, mengubah, menghapus akun anggota maupun pengurus, mengatur peran akses, serta memperbarui/mereset kredensial login (`email` dan `password`).
* **Kelola Tagihan:** Menerbitkan tagihan iuran bulanan secara massal untuk seluruh anggota dan mencatat pembayaran **Tunai** langsung dengan status otomatis `Lunas`.
* **Verifikasi Pembayaran (`FR-02`):** Memeriksa detail rekening pengirim dan pratinjau foto bukti transfer sebelum menyetujui (`Lunas`) atau menolak (`Ditolak`) transaksi.
* **Pengeluaran Kas (`FR-03`):** Mencatat pengeluaran operasional organisasi lengkap dengan detail toko, nomor nota, dan unggahan foto nota fisik.
* **Laporan Keuangan (`FR-06`):** Rekapitulasi jurnal kas otomatis (Debet & Kredit) yang dapat diekspor ke format **CSV / Excel** untuk kebutuhan Laporan Pertanggungjawaban (LPJ).

### 2. Peran Anggota (User)
* **Dasbor Anggota & Transparansi Kas (`FR-06`):** Melihat status tagihan bulan berjalan, total saldo kas himpunan, serta daftar pengeluaran organisasi lengkap dengan tombol pratinjau foto nota belanja.
* **Tagihan Saya & Upload Bukti Transfer (`FR-04`, `FR-05`):** Memantau kewajiban iuran pribadi per periode dan mengunggah foto resi transfer (format JPG/PNG, maksimal 5 MB).
* **Riwayat Transaksi:** Melihat riwayat setoran iuran pribadi, status verifikasi, bukti resi, serta jurnal arus kas himpunan secara *real-time*.

---

## Tech Stack

* **Frontend:** React.js (Vite), Tailwind CSS v4, React Router DOM, Axios, Lucide React
* **Backend:** Node.js, Express.js REST API, Multer (Upload File)
* **Database:** MySQL (`db_kaskita` — 6 tabel relasional sesuai ERD: `users`, `tagihan`, `pembayaran_iuran`, `bukti_transfer`, `pengeluaran`, `bukti_nota`)

---

## Struktur Direktori

```text
tubes-si-kaskita/
├── server/                      # Backend REST API (Express.js + MySQL)
│   ├── uploads/
│   │   ├── bukti_transfer/      # Penyimpanan foto resi transfer anggota
│   │   └── bukti_nota/          # Penyimpanan foto nota pengeluaran bendahara
│   ├── db.js                    # Konfigurasi koneksi pool MySQL
│   ├── server.js                # Endpoint REST API & validasi upload
│   └── package.json
├── src/                         # Frontend React + Tailwind CSS
│   ├── components/
│   │   ├── Layout.jsx           # Master layout (Sidebar & Topbar)
│   │   └── ProtectedRoute.jsx   # Proteksi rute berbasis peran (NFR-01)
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── admin/               # DasborAdmin, KelolaAnggota, KelolaTagihan, VerifikasiPembayaran, PengeluaranKas, LaporanKeuangan
│   │   └── user/                # DasborUser, TagihanSaya, RiwayatTransaksi
│   ├── services/
│   │   └── api.js               # Konfigurasi baseURL Axios
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

---

## Cara Menjalankan Proyek Secara Lokal

### Prasyarat
* Node.js (v18 atau terbaru)
* XAMPP / MySQL Server aktif

### 1. Setup Database MySQL
1. Jalankan service **MySQL** melalui XAMPP Control Panel.
2. Buka **phpMyAdmin** (`http://localhost/phpmyadmin`) atau **TablePlus**.
3. Buat database baru bernama **`db_kaskita`**, lalu jalankan skrip SQL pembuatan tabel (`users`, `tagihan`, `pembayaran_iuran`, `bukti_transfer`, `pengeluaran`, `bukti_nota`) beserta data simulasi awal.
4. Sesuaikan kredensial database pada file `server/db.js` jika diperlukan (default: `host: 'localhost'`, `user: 'root'`, `password: ''`).

### 2. Jalankan Backend Server (Express.js)
Buka terminal pada folder root proyek, masuk ke direktori `server`, install dependensi, lalu jalankan server:

```bash
cd server
npm install
node server.js
```

Server REST API akan berjalan di **`http://localhost:3000`**.

### 3. Jalankan Frontend (React + Vite)
Buka terminal baru pada folder root proyek (`tubes-si-kaskita`), install dependensi, lalu jalankan dev server:

```bash
npm install
npm run dev
```

Buka alamat **`http://localhost:5173`** di browser untuk mengakses aplikasi.

---

## Akun Simulasi Demo

| Peran | Email | Password |
| :--- | :--- | :--- |
| **Bendahara (Admin)** | `bendahara@kaskita.id` | `admin123` |
| **Anggota (User)** | `aldi@kaskita.id` | `user123` |
| **Anggota (User)** | `siti@kaskita.id` | `user123` |
| **Anggota (User)** | `rizky@kaskita.id` | `user123` |