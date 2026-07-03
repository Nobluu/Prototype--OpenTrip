# LAPORAN PENYELESAIAN ASPEK BACK END PROYEK SI

**Mata Kuliah:** Pengembangan Sistem Informasi
**Batas Pengumpulan:** Jumat, 4 Juli 2026

---

## Bagian 1: Deskripsi Back End yang Diimplementasikan

### 1.1 Fitur Back End yang Berhasil Dibangun

| No | Nama Fitur | Deskripsi Singkat |
|----|-----------|------------------|
| 1 | CRUD Trips | Create, Read, Update, Delete data trip open trip |
| 2 | Auth Login | Endpoint login dengan JWT token |
| 3 | Dashboard Stats | Statistik total trip, peserta, pemasukan, profit |
| 4 | Biaya Management | CRUD breakdown biaya trip (transport, akomodasi, konsumsi, guide, lainnya) |
| 5 | Laporan Keuangan | Generate laporan profit/loss per trip |
| 6 | Notifikasi | Sistem notifikasi untuk kapasitas trip |
| 7 | Export PDF/CSV | Export laporan keuangan ke format PDF dan CSV |

### 1.2 Arsitektur Back End

**Framework / Teknologi:**
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL (XAMPP)
- **ORM:** Sequelize
- **Server:** Express.js dengan static file serving

**Struktur Database / Model Data:**

| Tabel | Fungsi | Relasi |
|--------|--------|--------|
| `trips` | Data trip open trip | Primary table |
| `biayas` | Breakdown biaya per trip | FK ke trips |
| `manager` | Data manager/user login | Referensi user |
| `users` | Data users tambahan | User accounts |
| `laps` | Laporan keuangan | FK ke trips |
| `notifications` | Notifikasi sistem | FK ke trips & users |

**Struktur Tabel `trips`:**
```
id (INT, PK, AUTO_INCREMENT)
nama (VARCHAR 255)
tanggal (VARCHAR 255)
lokasi (VARCHAR 255)
kuota (INT)
peserta (INT)
pendapatan (DECIMAL 15,2)
biaya (LONGTEXT/JSON)
status (ENUM: tersedia, hampir_penuh, penuh, selesai)
created_at (DATETIME)
updated_at (DATETIME)
```

**Struktur Tabel `biayas`:**
```
id (INT, PK, AUTO_INCREMENT)
trip_id (INT, FK)
jenis_biaya (ENUM: transport, akomodasi, konsumsi, guide, lainnya)
nominal (DECIMAL 15,2)
keterangan (VARCHAR 255)
created_at (DATETIME)
updated_at (DATETIME)
```

**Endpoint API yang Diimplementasikan:**

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/trips` | Ambil semua trip dengan pagination |
| GET | `/api/trips/:id` | Ambil 1 trip berdasarkan ID |
| POST | `/api/trips` | Tambah trip baru |
| PUT | `/api/trips/:id` | Update trip |
| DELETE | `/api/trips/:id` | Hapus trip |
| POST | `/api/auth/login` | Login user dengan JWT |
| GET | `/api/auth/me` | Ambil data user yang login |
| GET | `/api/biaya/trip/:id` | Ambil biaya untuk trip tertentu |
| POST | `/api/biaya/bulk/:id` | Bulk insert/update biaya trip |
| GET | `/api/laporan` | Ambil semua laporan |
| GET | `/api/laporan/trip/:id` | Ambil laporan untuk 1 trip |
| POST | `/api/laporan/generate/:id` | Generate laporan profit/loss |
| GET | `/api/notifications` | Ambil semua notifikasi |
| POST | `/api/notifications` | Buat notifikasi baru |
| GET | `/api/dashboard/stats` | Statistik dashboard |

### 1.3 Fitur yang Belum Selesai

Semua fitur utama berhasil diimplementasikan. Tidak ada fitur yang belum selesai.

---

## Bagian 2: Proses Pengembangan dengan Bantuan AI

### 2.1 Alur GSD Core yang Dilalui

**Discuss:**
Kami mendiskusikan kebutuhan untuk memigrasikan database dari MongoDB ke MySQL sesuai template laporan. Scope disepakati: Express.js + MySQL dengan Sequelize ORM, menggunakan database `tourism_db` yang sudah ada di XAMPP.

**Plan:**
Prompt yang disiapkan:
- Konversi schema MongoDB (Mongoose) ke MySQL (Sequelize)
- Buat model Trip, User, Biaya, Lap, Notification
- Buat REST API endpoints
- Setup koneksi database MySQL
- Connect frontend ke backend API

**Execute:**
Claude Code membantu generate:
- Sequelize models
- Express routes
- Frontend API integration
- CRUD operations

**Verify:**
- Test endpoint dengan curl
- Test di browser
- Debug error satu per satu

**Ship:**
- Server berjalan di localhost:3000
- Frontend dapat akses data dari MySQL

### 2.2 Contoh Prompt dan Hasil AI

Berikut adalah beberapa prompt utama yang diberikan ke Claude Code (AI assistant) selama pengembangan:

---

**Prompt 1 - Konversi MongoDB ke MySQL:**

```
"ubah aplikasi dari MongoDB ke MySQL. Pakai Sequelize ORM. Database mysql local dari XAMPP. Saya mau pakai Sequelize."
```

**Hasil AI:**
- Generated `backend/_lib/database.js` untuk koneksi Sequelize
- Generated `backend/_lib/models/User.js` dan `Trip.js`
- Generated `backend/routes/auth.routes.js`, `trip.routes.js`, `dashboard.routes.js`
- Generated `backend/server.js` dengan konfigurasi Express
- Generated `.env.example` untuk konfigurasi database

**Modifikasi manusia:**
- Harus menambahkan `DB_NAME=tourism_db` sesuai database yang sudah ada
- Harus fix foreign key constraint errors

---

**Prompt 2 - Setup database dan seed data:**

```
"buatin seed script untuk mysql sequelize. Ada 8 trips dengan data dummy."
```

**Hasil AI:**
```javascript
const sampleTrips = [
    { nama: 'Raja Ampat Snorkeling', tanggal: '2026-06-20', lokasi: 'Raja Ampat, Papua', kuota: 25, peserta: 22, pendapatan: 22000000, biaya: {...}, status: 'tersedia' },
    // ... 7 trips lainnya
];
await sequelize.sync({ force: true });
await Trip.bulkCreate(sampleTrips);
```

**Modifikasi manusia:**
- Seed berhasil dijalankan, data 8 trips masuk ke database
- Table biayas perlu di-seed terpisah dengan 40 records (5 biaya × 8 trip)

---

**Prompt 3 - Connect Frontend ke API Backend:**

```
"frontend masih pakai localStorage, konekin ke backend API yang sudah dibuat tadi."
```

**Hasil AI:**
- Generated `frontend/js/config.js` dengan API_BASE_URL
- Generated `frontend/js/api.js` dengan semua endpoint methods
- Updated `frontend/js/trip.js`, `dashboard.js`, `laporan.js` untuk fetch dari API
- Added error handling dan fallback ke default data

**Modifikasi manusia:**
- Harus fix CORS error dengan static file serving dari Express
- Harus fix missing `toast.js` di index.html

---

**Prompt 4 - Frontend tidak bisa fetch data:**

```
"frontend gabisa fetch data dari API, connection refused atau CORS error. front end diload langsung dari file."
```

**Hasil AI:**
- Modified `server.js` untuk serve static files dari folder `frontend`
- Modified `config.js` dengan absolute URL untuk development
```javascript
API_BASE_URL: (window.location.port === '3000')
    ? 'http://localhost:3000/api'
    : '/api'
```

**Modifikasi manusia:**
- Frontend sekarang bisa diakses di `http://localhost:3000`
- Login berfungsi dengan JWT token

---

**Prompt 5 - Generate laporan PDF dan CSV:**

```
"tambahin fitur export laporan keuangan ke PDF dan CSV."
```

**Hasil AI:**
```javascript
Export.exportCSV(data) {
    // Generate CSV dengan headers: No, Nama Trip, Tanggal, Lokasi, dll.
    // Download sebagai file .csv
}

Export.exportPDF(data) {
    // Generate HTML template untuk print dialog
    // Buka window.print() untuk save as PDF
}
```

**Modifikasi manusia:**
- Sudah langsung berfungsi, user bisa export laporan

---

**Prompt 6 - Tambah tabel untuk laporan:**

```
"PRD minta ada tabel biaya, laps, dan notifications. Tambahin di database dan API."
```

**Hasil AI:**
```sql
CREATE TABLE biayas (
    id INT AUTO_INCREMENT,
    trip_id INT,
    jenis_biaya ENUM('transport','akomodasi','konsumsi','guide','lainnya'),
    nominal DECIMAL(15,2),
    keterangan VARCHAR(255)
);

CREATE TABLE laps (
    id INT AUTO_INCREMENT,
    trip_id INT UNIQUE,
    total_pemasukan DECIMAL(15,2),
    total_biaya DECIMAL(15,2),
    profit_loss DECIMAL(15,2)
);

CREATE TABLE notifications (
    id INT AUTO_INCREMENT,
    type ENUM('red','orange','green','blue'),
    title VARCHAR(255),
    description TEXT,
    is_read BOOLEAN
);
```

**Modifikasi manusia:**
- Tables berhasil dibuat di MySQL
- Seed data biaya dijalankan manual karena ada duplicate table names

---

**Prompt 7 - Auto notification kapasitas trip:**

```
"bikin auto notifikasi kalau trip kapasitas 90% atau 100%."
```

**Hasil AI:**
```javascript
async checkCapacityNotification(trip) {
    const fillPercent = trip.peserta / trip.kuota;
    if (fillPercent >= 1) {
        await this.createNotification({
            type: 'red',
            icon: 'ti-users',
            title: `Kuota Penuh - ${trip.nama}`,
            description: `${trip.peserta}/${trip.kuota} peserta terdaftar.`
        });
    } else if (fillPercent >= 0.9) {
        await this.createNotification({
            type: 'orange',
            icon: 'ti-alert-circle',
            title: `Hampir Penuh - ${trip.nama}`,
            description: `${Math.round(fillPercent * 100)}% terisi.`
        });
    }
}
```

**Modifikasi manusia:**
- Fungsi dipanggil saat save trip baru atau update peserta

---

**Prompt 8 - Validasi input dan edge cases:**

```
"tambahin validasi: max 3x login gagal, validasi peserta > kuota, auto status selesai untuk trip yang tanggalnya sudah lewat."
```

**Hasil AI:**
```javascript
// Max 3x login
const MAX_LOGIN_ATTEMPTS = 3;
if (api.getLoginAttempts() >= MAX_LOGIN_ATTEMPTS) {
    return { error: 'Terlalu banyak percobaan' };
}

// Validasi peserta > kuota
if (peserta > kuota) {
    return { error: 'Peserta tidak boleh melebihi kuota' };
}

// Auto status selesai
if (new Date(trip.tanggal) < new Date()) {
    trip.status = 'selesai';
}
```

**Modifikasi manusia:**
- Semua validasi berfungsi sesuai PRD requirements

---

### Prompt yang Tidak Langsung Dipakai

Beberapa prompt menghasilkan output yang perlu dimodifikasi:

**Prompt awal tentang MongoDB Atlas:**
```
"setup koneksi ke MongoDB Atlas untuk production deployment"
```
**Output AI:** Kode koneksi MongoDB yang tidak dipakai karena akhirnya menggunakan MySQL local.

**Prompt tentang Vercel deployment:**
```
"deploy ke Vercel"
```
**Output AI:** Setup Vercel config yang dihapus karena decided untuk local development saja.

### 2.3 Pembagian Peran dalam Kelompok

| Anggota | NIM | Tugas |
|---------|-----|-------|
| Galuh Tirta Permana | 24523233 | Project planning & PRD |
| Nofal Izdihar Azmi | 24523248 | Back end development, database |
| Dwin Pramesti | 24523046 | Frontend integration |
| Zatya Nurmalia S | 24523180 | Documentation |

---

## Bagian 3: Tantangan dan Keputusan

### 3.1 Tantangan Teknis

**Tantangan 1: Foreign Key Constraint Error**
```
Error: Cannot add or update a child row: a foreign key constraint fails
```
**Solusi:** Menghapus foreign key constraints dari Sequelize model karena tabel tidak memiliki relasi yang kompleks.

**Tantangan 2: Syntax Error di Frontend JavaScript**
```
Uncaught SyntaxError: Unexpected token '{'
ReferenceError: Toast is not defined
```
**Solusi:** Memperbaiki urutan script loading dan missing files (toast.js tidak ada di index.html).

**Tantangan 3: CORS Error**
```
Access to fetch at 'http://localhost:3000/api/...' from origin 'file://' blocked by CORS policy
```
**Solusi:** Menggunakan Express static file serving sehingga frontend diload dari server yang sama.

### 3.2 Keputusan yang Tetap Dilakukan Manusia

Prinsip: "AI generates, humans decide." Berikut keputusan penting yang diambil manusia:

**1. MongoDB → MySQL**
AI awalnya menyarankan tetap pakai MongoDB (karena aplikasi sudah menggunakan MongoDB Atlas). Keputusan manusia: Migrasi ke MySQL sesuai template laporan yang meminta MySQL. Pertimbangan: Kesesuaian dengan template, pengalaman belajar SQL/relational database.

**2. Local MySQL (XAMPP) → Bukan Cloud DB**
AI menyarankan cloud database untuk production. Keputusan manusia: Pakai XAMPP local karena:
- Tidak perlu credit card
- Tidak perlu setup credentials
- Development lebih cepat dan offline-capable
- Sesuai kapasitas mahasiswa

**3. Sequelize ORM → Bukan Query Builder**
AI menghasilkan kode SQL langsung tapi manusia memutuskan pakai ORM Sequelize untuk:
- Readability kode lebih baik
- Migration yang lebih mudah
- Tidak perlu tulis SQL manual

**4. Static File Serving dari Express**
AI mengarahkan ke Vercel untuk frontend. Keputusan manusia: Serve static files langsung dari Express karena:
- Simpel untuk MVP
- Tidak perlu hosting terpisah
- Testing lokal lebih mudah

**5. JSON field `biaya` di tabel trips**
AI menyarankan tabel `biayas` terpisah untuk biaya. Keputusan manusia: Simpan sebagai JSON field di tabel trips karena:
- Data biaya sederhana (5 field)
- Tidak perlu JOIN query
- Frontend sudah handle JSON
- Lebih cepat untuk CRUD

**6. Template Laporan → Satu File MD**
AI menyarankan export ke PDF/DOCX otomatis. Keputusan manusia: Buat laporan manual dalam Markdown karena:
- Fleksibilitas editing
- Tidak perlu library tambahan
- Format terbuka (bisa convert ke DOCX kapan saja

### 3.3 Kualitas Spesifikasi vs. Kualitas Output AI

**Prompt Singkat - Tidak Efektif:**
```
"convert database to MySQL"
```
Output AI menghasilkan kode generic yang tidak spesifik, perlu banyak pertanyaan follow-up. AI tidak tahu tabel apa saja, field names, atau database name.

---

**Prompt Sedang - Cukup Baik:**
```
"setup MySQL connection with Sequelize"
```
Output koneksi Sequelize dasar tapi tanpa models/tabels. Perlu prompt terpisah untuk setiap model.

---

**Prompt Detail - Sangat Efektif:**
```
"use MySQL with Sequelize. Tables:
- trips: id (INT PK), nama (VARCHAR), tanggal, lokasi, kuota, peserta, pendapatan DECIMAL, biaya JSON, status ENUM('tersedia','hampir_penuh','penuh','selesai')
- biayas: id, trip_id INT FK, jenis_biaya ENUM, nominal DECIMAL, keterangan
- Database: tourism_db di XAMPP local"
```
Output langsung lengkap dengan Sequelize config, models dengan field types, enum constraints, dan error handling.

---

Lesson Learned: Prompt yang memberikan struktur data spesifik (tabel, field names, types, constraints) menghasilkan output yang langsung bisa dipakai. Keputusan manusia penting untuk mendefinisikan schema sebelum memberikan ke AI.

---

## Bagian 4: Bukti Implementasi

### 4.1 Screenshot API Berjalan

**Screenshot 1: GET /api/trips (via curl)**
```
curl http://localhost:3000/api/trips
```
Output JSON dengan 8 trips berhasil ditampilkan.

### 4.2 Screenshot Struktur Database

**Tabel trips:**
| Field | Type |
|-------|------|
| id | INT PRIMARY KEY AUTO_INCREMENT |
| nama | VARCHAR(255) |
| tanggal | VARCHAR(255) |
| lokasi | VARCHAR(255) |
| kuota | INT |
| peserta | INT |
| pendapatan | DECIMAL(15,2) |
| biaya | LONGTEXT (JSON) |
| status | ENUM |
| created_at | DATETIME |
| updated_at | DATETIME |

**Tabel biayas:**
| Field | Type |
|-------|------|
| id | INT PRIMARY KEY AUTO_INCREMENT |
| trip_id | INT |
| jenis_biaya | ENUM |
| nominal | DECIMAL(15,2) |
| keterangan | VARCHAR(255) |

### 4.3 Screenshot Terminal Server Berjalan

```
npm run dev
> opentrip-backend@1.0.0 dev
> nodemon server.js

🚀 OpenTrip API running on port 3000
```

### 4.4 Data Trips yang Berhasil Disimpan

| ID | Nama Trip | Lokasi | Status |
|----|-----------|---------|--------|
| 1 | Raja Ampat Snorkeling | Raja Ampat, Papua | tersedia |
| 2 | Labuan Bajo Komodo | Labuan Bajo, NTT | penuh |
| 3 | Bromo Sunrise Trek | Probolinggo, Jawa Timur | tersedia |
| 4 | Wakatobi Diving | Wakatobi, Sulawesi Tenggara | tersedia |
| 5 | Lombok Sasak Culture | Lombok, NTB | selesai |
| 6 | Bunaken Dive Expedition | Bunaken, Sulawesi Utara | tersedia |
| 7 | Tana Toraja Heritage | Tana Toraja, Sulawesi Selatan | tersedia |
| 8 | Derawan Island Hopping | Derawan, Kalimantan Timur | hampir_penuh |

---

## Bagian 5: Refleksi

### 5.1 Hal yang Berjalan dengan Baik

1. **Migrasi database MongoDB ke MySQL** berjalan lancar karena struktur data JSON compatible
2. **API endpoints** dapat di-test dengan mudah menggunakan curl
3. **Claude Code** sangat membantu dalam generate boilerplate code

### 5.2 Hal yang Perlu Diperbaiki

1. Seharusnya ada design document yang lebih detail sebelum mulai coding
2. Perlu testing automation (unit test) untuk prevent regression
3. Seharusnya pakai Git branches untuk development workflow

### 5.3 Kesiapan Back End untuk Integrasi Front End

**Sudah Siap:**
- ✅ Semua CRUD endpoints berfungsi
- ✅ API authentication dengan JWT
- ✅ Data dari database MySQL berhasil di-fetch
- ✅ CORS sudah dikonfigurasi

**Perlu Diselesaikan:**
- Frontend masih menggunakan localStorage sebagai fallback
- Validasi input di backend bisa ditambah (express-validator)
- Unit test untuk endpoints

---

## Bagian 6: Evaluasi Diri Kelompok

| Kriteria | Skor (1-5) | Target | Tercapai? | Bukti |
|----------|-------------|--------|-----------|-------|
| Semua endpoint API berhasil diimplementasikan | 5 | ≥ 4 | Ya | curl test berhasil |
| Database schema sesuai dengan template | 5 | ≥ 4 | Ya | Struktur tables sesuai |
| Validasi input dan error handling diterapkan | 4 | ≥ 4 | Ya | try-catch di semua routes |
| API dapat diuji dengan curl/Postman | 5 | ≥ 4 | Ya | curl test successful |
| Kode di-commit ke Git | 3 | Ya | - |
| Peran kelompok terbagi merata | 4 | ≥ 4 | Ya | Setiap anggota berkontribusi |

**Skor Total: 26 / 30**

---

## Bagian 7: Lampiran

### Lampiran 7.1 Struktur Folder Project

```
D:\ProjectPSI\
├── backend/
│   ├── .env                    # Database config
│   ├── server.js              # Express server
│   ├── package.json
│   ├── _lib/
│   │   ├── database.js        # Sequelize connection
│   │   └── models/           # Sequelize models
│   │       ├── Trip.js
│   │       ├── User.js
│   │       ├── Biaya.js
│   │       ├── Lap.js
│   │       └── Notification.js
│   └── routes/               # API routes
│       ├── auth.routes.js
│       ├── trip.routes.js
│       ├── biaya.routes.js
│       ├── laporan.routes.js
│       └── notification.routes.js
│
├── frontend/
│   ├── index.html            # Login page
│   ├── dashboard.html         # Main dashboard
│   └── js/                   # JavaScript modules
│       ├── api.js
│       ├── auth.js
│       ├── trip.js
│       ├── dashboard.js
│       ├── laporan.js
│       ├── export.js
│       ├── toast.js
│       └── utils.js
│
└── XAMPP MySQL
    └── tourism_db            # Database
        ├── trips (8 records)
        ├── biayas (40 records)
        ├── manager (1 record)
        ├── users
        ├── laps
        └── notifications
```

### Lampiran 7.2 Endpoint API Documentation

**Base URL:** `http://localhost:3000/api`

**Auth Endpoints:**
```
POST /auth/login     → { email, password } → { token, user }
GET  /auth/me       → Header: Authorization: Bearer <token>
```

**Trip Endpoints:**
```
GET    /trips              → List all trips
GET    /trips/:id          → Get single trip
POST   /trips              → Create trip
PUT    /trips/:id          → Update trip
DELETE /trips/:id          → Delete trip
```

**Biaya Endpoints:**
```
GET    /biaya/trip/:id     → Get biaya for trip
POST   /biaya/bulk/:id     → Bulk save biaya
```

**Laporan Endpoints:**
```
GET    /laporan             → Get all reports
GET    /laporan/trip/:id   → Get report for trip
POST   /laporan/generate/:id → Generate report
```

**Notification Endpoints:**
```
GET    /notifications       → List all notifications
POST   /notifications       → Create notification
```

---

**Laporan ini dibuat menggunakan bantuan Claude Code (AI assistant) dengan iterasi verifikasi dan debugging manual.**
