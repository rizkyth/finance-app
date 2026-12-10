# 💰 Finance App — Aplikasi Manajemen Keuangan & Anggaran Pribadi

Aplikasi pencatatan arus kas masuk dan keluar untuk membantu pengguna mengontrol pengeluaran berdasarkan kategori anggaran.

## 📋 Fitur

- **Autentikasi**: Register, Login, Logout — data terisolasi per `user_id`, token JWT di-revoke saat logout (persist di file)
- **CRUD Kategori**: nama, jenis (Pemasukan/Pengeluaran), ikon emoji, warna — mengubah jenis kategori dicek terhadap transaksi/anggaran yang sudah ada
- **CRUD Transaksi**: nominal, tanggal, kategori, metode pembayaran, catatan — validasi lengkap (jenis, nominal > 0, format tanggal, metode pembayaran, ownership kategori, match jenis)
- **Filter Transaksi**: rentang tanggal, jenis arus kas, kategori, pencarian catatan
- **Dashboard**: saldo akhir, total pemasukan & pengeluaran bulan berjalan, 5 transaksi terakhir, chart 6 bulan
- **Visualisasi Grafik**: proporsi pengeluaran per kategori (doughnut) & perbandingan bulanan (bar/line) — Chart.js
- **Batas Anggaran**: budget limit bulanan per kategori dengan indikator peringatan (progress bar, kuning ≥80%, merah ≥100%)
- **Export CSV**: unduh laporan transaksi sesuai filter — escape RFC 4180 + netralisasi formula injection + BOM untuk Excel
- **Mobile responsive**: sidebar desktop + bottom navigation di mobile

Data utama (CRUD): `users`, `categories`, `transactions`, `budgets`

## 🛠️ Teknologi

| Komponen | Pilihan |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript, Turbopack) |
| Bahasa | TypeScript |
| UI | **shadcn/ui** (Base UI) + Tailwind CSS v4 |
| Animasi | **Framer Motion** — page transitions, stagger, modal, micro-interactions |
| Ikon | lucide-react + emoji |
| Auth | JWT (jsonwebtoken) + bcryptjs (server), token di localStorage (client) |
| Grafik | Chart.js + react-chartjs-2 |
| Database | MySQL (XAMPP) via `mysql2/promise` |
| Tanggal | date-fns |

## ⚙️ Persiapan

### 1. XAMPP / MySQL
Pastikan **XAMPP** berjalan dan MySQL aktif di port 3306.

### 2. Buat Database
Buka `phpMyAdmin` (`http://localhost/phpmyadmin`) atau console MySQL, lalu jalankan isi file:

```
database/schema.sql
```

Ini akan membuat database `finance_db` beserta 4 tabel:
`users`, `categories`, `transactions`, `budgets`.

> Skema sudah termasuk composite foreign key `(category_id, user_id) → categories(id, user_id)` untuk perlindungan data.

### 3. Migrasi (jika DB sudah ada)
Jika Anda sudah punya `finance_db` lama tanpa composite FK, jalankan:

```bash
mysql -u root --password="" finance_db < database/migrate_composite_fk.sql
```

### 4. Konfigurasi Environment
File `.env.local` sudah dibuat. Sesuaikan dengan XAMPP Anda:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=finance_db
JWT_SECRET=<secret-acak-pribadi>
```

> **`JWT_SECRET` wajib diset di semua environment.** Gunakan nilai acak milik Anda sendiri dan jangan commit `.env.local`.
> Default XAMPP: user `root`, password kosong.

### 5. Pasang Dependencies
```bash
npm install
```

### 6. Jalankan
```bash
npm run dev
```

Buka `http://localhost:3000` → akan diarahkan ke halaman login.

### 7. Build Production
```bash
JWT_SECRET=<secret> npm run build
JWT_SECRET=<secret> npm start
```

## 🔑 Login Demo
```
email:    demo@example.com
password: password123
```
> Data demo otomatis dibuat oleh `schema.sql` (1 user, 8 kategori, 8 transaksi, 3 anggaran).

## 🚀 Alur Penggunaan

1. **Daftar** di `/register` — saat registrasi, aplikasi otomatis membuatkan 8 kategori default.
2. **Login** → masuk ke Dashboard.
3. **Catat Transaksi** → lewat tombol "+ Tambah Transaksi" di daftar transaksi, atau halaman `/transactions/add`.
4. **Kelola Kategori** → `/categories` (tambah/edit/hapus, pilih ikon & warna). Jenis kategori tidak dapat diubah jika masih dipakai transaksi/anggaran.
5. **Set Budget** → `/budgets` → pilih kategori pengeluaran + batas bulanan. Dashboard & halaman budget menampilkan progress bar + warning.
6. **Export CSV** → tombol "📥 Export CSV" di daftar transaksi (menghormati filter aktif). CSV sudah aman dari formula injection dan kompatibel Excel.

## 📁 Struktur Proyek

```
finance-app/
├── database/
│   ├── schema.sql                  # Skema database MySQL (fresh install)
│   └── migrate_composite_fk.sql    # Migrasi untuk DB existing
├── data/
│   └── token_blacklist.json        # (auto-dibuat) revokasi token persist antar restart
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Root layout + Providers (AuthProvider)
│   │   ├── globals.css            # Tailwind + global styles
│   │   ├── page.tsx               # Dashboard
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── transactions/page.tsx
│   │   ├── transactions/add/page.tsx
│   │   ├── categories/page.tsx
│   │   ├── budgets/page.tsx
│   │   └── api/
│   │       ├── auth/{login,register,logout}/route.ts
│   │       ├── categories/route.ts + [id]/route.ts
│   │       ├── transactions/route.ts + [id]/route.ts + export/route.ts
│   │       ├── budgets/route.ts + [id]/route.ts
│   │       └── dashboard/route.ts
│   ├── components/
│   │   ├── Providers.tsx
│   │   ├── AuthProvider.tsx       # AuthContext (JWT di localStorage, logout panggil API revoke)
│   │   ├── MainLayout.tsx         # Sidebar desktop + bottom nav mobile, search, notifikasi, theme
│   │   ├── DashboardContent.tsx
│   │   ├── ChartComponent.tsx
│   │   ├── TransactionsContent.tsx
│   │   ├── AddTransactionForm.tsx
│   │   ├── CategoriesContent.tsx
│   │   └── BudgetsContent.tsx
│   └── lib/
│       ├── db.ts                  # Koneksi pool mysql2 + query helpers
│       ├── auth.ts                # sign/verify JWT + getAuthUser + blacklist check
│       ├── tokenBlacklist.ts      # File-based token blacklist (persist antar restart)
│       └── api.ts                 # Helper fetch client-side (dengan token)
└── .env.local
```

## 🔌 Endpoint API

| Method | Path | Deskripsi |
|---|---|---|
| POST | `/api/auth/register` | Register (auto buat kategori default) |
| POST | `/api/auth/login` | Login → token JWT |
| POST | `/api/auth/logout` | Logout (revoke token, persist ke file) |
| GET/POST | `/api/categories` | Daftar / tambah kategori |
| PUT/DELETE | `/api/categories/:id` | Edit / hapus kategori (type tidak bisa berubah jika masih dipakai) |
| GET/POST | `/api/transactions` | Daftar (filter: `?type&category_id&start_date&end_date&search`) / tambah |
| PUT/DELETE | `/api/transactions/:id` | Edit (validasi lengkap) / hapus transaksi |
| GET | `/api/transactions/export` | Unduh CSV (filter aktif, escape RFC 4180 + anti formula injection) |
| GET/POST | `/api/budgets` | Daftar budget `?month=YYYY-MM` / set budget (expense-only) |
| PUT/DELETE | `/api/budgets/:id` | Update / hapus budget |
| GET | `/api/dashboard` | Ringkasan: saldo, bulanan, per kategori, perbandingan 6 bln, budget alerts, 5 transaksi terakhir |

Semua endpoint butuh header `Authorization: Bearer <token>` (kecuali register & login).

## 🔒 Keamanan & Validasi

### Isolasi Data
- Semua query menggunakan `WHERE user_id = ?` dari JWT.
- Composite FK `(category_id, user_id)` di database memastikan transaksi/anggaran tidak bisa merujuk ke kategori milik user lain.

### Logout / Token Revocation
- `POST /api/auth/logout` men-revoke token → hash SHA-256 disimpan di `data/token_blacklist.json`.
- Persist antar restart server (single-instance). Untuk multi-instance, ganti dengan shared storage (Redis).

### Validasi Transaksi (PUT)
- `type` wajib `'income'` atau `'expense'`
- `amount` wajib angka > 0
- `transaction_date` wajib format `YYYY-MM-DD`
- `payment_method` harus salah satu dari: `cash`, `transfer`, `card`, `ewallet`, `other`
- `category_id` harus milik user & jenisnya match `type`

### Validasi Kategori (PUT)
- `name` wajib diisi
- `type` wajib `'income'` atau `'expense'`
- Jika `type` berubah: dicek jumlah transaksi & anggaran yang memakai kategori — jika ada, perubahan ditolak (400)

### CSV Export
- Semua nilai teks di-escape RFC 4180 (kutip ganda `"` → `""`)
- Nilai yang diawali `= + - @ { } ! $` (termasuk setelah whitespace) dinetralkan dengan prefix tab — cegah formula injection
- BOM `\uFEFF` ditambahkan agar kompatibel Excel
- `amount` (DECIMAL) diterima sebagai `string | number`

### Tanggal
- Bulan default di API & client menggunakan **waktu lokal server/browser**, bukan UTC — mencegah pergeseran bulan di sekitar tengah malam untuk zona waktu non-UTC.

## ⚠️ Catatan

- **Isolasi data**: semua query menyaring `WHERE user_id = ?` dari token JWT — data antar pengguna terisolasi.
- **ON DELETE CASCADE** di FK `user_id` → hapus user akan menghapus kategori/transaksi/budget-nya.
- **ON DELETE SET NULL** untuk `category_id` di transactions → hapus kategori membuat transaksi tetap ada tanpa kategori.
- **Budget** unik per `(user_id, category_id, month)`.
- Jika tabel masih ada dari percobaan sebelumnya, jalankan ulang `schema.sql` (pakai `IF NOT EXISTS`). Untuk upgrade composite FK di DB lama, gunakan `migrate_composite_fk.sql`.

## 🐛 Troubleshooting

- **"Cannot find module 'mysql2'"** → `npm install` ulang.
- **Kesalahan koneksi DB** → pastikan MySQL XAMPP running + `DB_*` di `.env.local` benar.
- **Error SWC** → `npm install @next/swc-win32-x64-msvc --force` lalu `npm run dev`.
- **Port 3000 terpakai** → `npx next dev -p 3001`.
- **`JWT_SECRET` tidak diset** → endpoint autentikasi gagal. Set lewat environment variable atau `.env.local`.
- **Folder `data/` tidak ada** → akan dibuat otomatis pada request API pertama yang terautentikasi.
