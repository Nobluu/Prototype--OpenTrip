**PRODUCT REQUIREMENTS DOCUMENT**

**Open Trip Management Information System**

_Sistem informasi berbasis data untuk membantu manajer open trip mengelola jadwal, peserta, dan kinerja trip secara efisien._

| **Version**              | v1.0 - Draft                                                                                                                        |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Date**                 | 07 May 2026                                                                                                                         |
| **Team**                 | Kelompok 5 - Tourism MIS                                                                                                            |
| **Members**              | Galuh Tirta Permana (24523233) \| Nofal Izdihar Azmi (24523248) \| Dwi Pramesti (24523046) \| Zatya Nurmalia Septyanda Z (24523180) |
| **Product Owner**        | Galuh Tirta Permana                                                                                                                 |
| **Client / Stakeholder** | Manajer Open Trip (Tourism Business)                                                                                                |
| **Status**               | Draft                                                                                                                               |

**PART 1: PROBLEM, OBJECTIVES & SCOPE**

# **1\. Problem Statement**

## **1.1 Background & Context**

Bisnis open trip di Indonesia terus berkembang pesat seiring meningkatnya minat wisatawan terhadap perjalanan terorganisir yang terjangkau. Namun, sebagian besar manajer open trip masih mengelola operasional secara manual menggunakan spreadsheet atau aplikasi pesan instan, sehingga sulit memperoleh gambaran menyeluruh tentang kinerja trip. Akibatnya, keputusan strategis seperti penentuan jadwal, penetapan harga, dan alokasi sumber daya sering didasarkan pada intuisi daripada data. Kondisi ini menyebabkan inefisiensi operasional, risiko overbooking, dan ketidakmampuan mengidentifikasi trip yang paling menguntungkan secara tepat waktu.

## **1.2 Problem Statement**

| **Format**                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| \[Affected group\] cannot \[do something\] because \[root cause\], which results in \[measurable negative impact\].                                                                                                                                                                                                             |
| Manajer open trip **tidak dapat memantau performa trip, keuangan, dan kapasitas peserta secara real-time** karena tidak tersedia sistem informasi terintegrasi, yang mengakibatkan **pengambilan keputusan yang lambat, risiko overbooking, dan ketidakmampuan mengidentifikasi trip paling menguntungkan secara tepat waktu.** |

## **1.3 Who is Affected**

- Manajer Open Trip (Primary User): Kesulitan memantau profit/loss tiap trip, tidak memiliki laporan terstruktur, dan harus membuat keputusan tanpa data yang akurat. Mereka tidak dapat menyelesaikan masalah ini sendiri karena tidak ada sistem terpusat yang mengumpulkan dan menganalisis data operasional.
- Admin Operasional (Secondary): Terbebani pekerjaan entri data manual berulang, rawan kesalahan, dan tidak dapat memverifikasi data secara real-time saat trip berlangsung.
- Tour Guide (Indirect Stakeholder): Menerima informasi jadwal yang tidak akurat atau terlambat karena sistem notifikasi tidak ada, sehingga persiapan lapangan menjadi kurang optimal.

# **2\. Objectives**

## **2.1 Business Objectives**

| **#** | **Objective**                                                                                  | **Why it matters**                                                                                   | **Success indicator**                                                                            |
| ----- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **1** | Menyediakan dashboard performa trip real-time yang dapat diakses manajer kapan saja            | Manajer saat ini tidak memiliki visibilitas data yang cepat untuk evaluasi trip                      | 80% manajer dapat melihat laporan performa dalam kurang dari 2 menit                             |
| **2** | Mengurangi risiko overbooking dan kekurangan peserta melalui monitoring kapasitas otomatis     | Overbooking menyebabkan kerugian reputasi dan refund yang merugikan bisnis                           | Insiden overbooking berkurang 90% dalam 3 bulan pertama penggunaan sistem                        |
| **3** | Menghasilkan laporan keuangan per trip secara otomatis untuk mendukung analisis profitabilitas | Tanpa laporan keuangan yang akurat, manajer tidak dapat menentukan strategi harga dan trip prioritas | Laporan keuangan per trip tersedia otomatis dalam sistem dengan akurasi 100% terhadap data input |

## **2.2 User Objectives**

| **Actor**             | **What they need to accomplish**                                                    | **What stops them today**                                                             |
| --------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **Manajer Open Trip** | Memantau profit/loss setiap trip dan mengambil keputusan strategis berdasarkan data | Tidak ada sistem yang merangkum data peserta, biaya, dan pendapatan secara terpusat   |
| **Admin Operasional** | Menginput data trip, peserta, dan biaya dengan cepat tanpa duplikasi atau kesalahan | Proses manual menggunakan spreadsheet rawan human error dan memakan waktu lama        |
| **Tour Guide**        | Menerima informasi jadwal trip terbaru secara otomatis dan tepat waktu              | Informasi jadwal disampaikan manual melalui pesan yang sering terlambat atau terlewat |

# **3\. Success Metrics**

| **Metric**                                             | **Baseline (now)**          | **Target (3 months)**        | **How it is measured**                                    |
| ------------------------------------------------------ | --------------------------- | ---------------------------- | --------------------------------------------------------- |
| Waktu rata-rata manajer mendapat laporan performa trip | ~2 hari (manual)            | < 2 menit                    | Timestamp akses laporan di sistem vs tanggal trip selesai |
| Persentase trip dengan data keuangan lengkap           | ~40% (tidak semua tercatat) | 100%                         | Jumlah trip dengan laporan lengkap / total trip di sistem |
| Insiden overbooking per bulan                          | 3-5 kali/bulan              | 0 kali/bulan                 | Log notifikasi kapasitas penuh dari sistem                |
| Tingkat adopsi sistem oleh manajer                     | 0% (belum ada sistem)       | \>80% login aktif per minggu | Log aktivitas pengguna dalam sistem                       |

# **4\. Scope**

## **4.1 In Scope & Out of Scope (MVP)**

| **✅ IN Scope (MVP)**                                                          | **❌ OUT of Scope (v1)**                             |
| ------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Dashboard performa trip (profit/loss, total peserta, status trip)              | Integrasi pembayaran online (payment gateway)        |
| Manajemen jadwal trip dan monitoring kapasitas peserta                         | Aplikasi mobile untuk peserta trip                   |
| Laporan keuangan otomatis per trip (total pemasukan, total biaya, profit/loss) | Fitur chat/komunikasi internal antar tim             |
| Analisis demand: grafik tren trip paling diminati berdasarkan data historis    | Manajemen review/rating dari peserta trip            |
| Notifikasi otomatis ke manajer jika kapasitas penuh atau hampir penuh          | Integrasi kalender eksternal (Google Calendar, dll.) |

## **4.2 Assumptions & Constraints**

| **Type**       | **Description**                                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Assumption** | Manajer dan admin memiliki akses internet yang stabil untuk menggunakan sistem berbasis web                                     |
| **Assumption** | Data peserta trip diinput oleh admin operasional; sistem tidak melayani pendaftaran langsung dari peserta publik (v1)           |
| **Assumption** | Database yang digunakan adalah MySQL (tourism_db) dengan tabel: manager, trip, biaya, laporan sesuai ERD yang telah dirancang   |
| **Constraint** | Sistem harus dikembangkan menggunakan stack yang kompatibel dengan database MySQL yang telah ada (sesuai phpMyAdmin tourism_db) |
| **Constraint** | Anggaran pengembangan terbatas pada kapasitas tim mahasiswa; tidak ada lisensi software berbayar                                |
| **Constraint** | Batas waktu pengembangan MVP mengikuti jadwal perkuliahan semester ini                                                          |

**PART 2: FUNCTIONAL REQUIREMENTS & WORKFLOWS**

# **5\. Functional Requirements**

## **5.1 FR Table: Manager**

| **FR ID**  | **Actor** | **The system shall…**                                                                                                      | **Condition / Trigger**                                            | **Priority** | **MoSCoW** |
| ---------- | --------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------ | ---------- |
| **FR-001** | Manager   | Menampilkan dashboard ringkasan performa seluruh trip (total pemasukan, total biaya, profit/loss, jumlah peserta per trip) | Ketika manajer login ke sistem dan mengakses halaman utama         | High         | **M**      |
| **FR-002** | Manager   | Menampilkan laporan keuangan detail per trip (total_pemasukan, total_biaya, profit_loss) berdasarkan data tabel laporan    | Ketika manajer memilih trip tertentu dari dashboard                | High         | **M**      |
| **FR-003** | Manager   | Menampilkan grafik tren popularitas trip berdasarkan jumlah peserta historis per trip dan lokasi                           | Ketika manajer mengakses menu Analisis Demand                      | High         | **M**      |
| **FR-004** | Manager   | Mengirim notifikasi otomatis kepada manajer ketika kapasitas peserta suatu trip mencapai 90% atau 100%                     | Ketika jumlah peserta terdaftar mendekati atau mencapai kuota trip | High         | **M**      |
| **FR-005** | Manager   | Memungkinkan manajer menyesuaikan (adjust) jadwal dan kuota trip berdasarkan notifikasi kapasitas yang diterima            | Setelah manajer menerima notifikasi kapasitas dari sistem          | Med          | **S**      |
| **FR-006** | Manager   | Mengekspor laporan keuangan dan performa trip dalam format PDF atau CSV                                                    | Ketika manajer menekan tombol Export pada halaman laporan          | Med          | **S**      |

## **5.2 FR Table: Admin Operasional**

| **FR ID**  | **Actor** | **The system shall…**                                                                                                     | **Condition / Trigger**                                                 | **Priority** | **MoSCoW** |
| ---------- | --------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------ | ---------- |
| **FR-007** | Admin     | Memungkinkan admin menginput data trip baru (nama_trip, tanggal, lokasi, kuota) ke tabel trip                             | Ketika admin mengakses form tambah trip dan mengisi seluruh field wajib | High         | **M**      |
| **FR-008** | Admin     | Memungkinkan admin menginput data biaya operasional per trip (jenis_biaya, nominal) ke tabel biaya                        | Ketika admin membuka menu input biaya untuk trip yang sudah ada         | High         | **M**      |
| **FR-009** | Admin     | Secara otomatis menghitung dan menyimpan profit/loss trip ke tabel laporan setelah semua data biaya dan pemasukan diinput | Ketika admin menekan tombol Generate Laporan untuk trip tertentu        | High         | **M**      |
| **FR-010** | Admin     | Menampilkan daftar semua trip beserta status kapasitas (tersisa/penuh) secara real-time                                   | Ketika admin membuka halaman daftar trip                                | High         | **M**      |
| **FR-011** | Admin     | Memungkinkan admin memperbarui data peserta (jumlah peserta) pada trip yang sudah ada                                     | Ketika ada perubahan jumlah peserta setelah trip dibuat                 | Med          | **S**      |

| **MoSCoW Reference**                                                                                                                                                                                                                                                                                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **M Must Have: produk tidak dapat dirilis tanpa fitur ini.**<br><br>**S Should Have: nilai signifikan, diharapkan ada di sprint atau rilis berikutnya.**<br><br>**C Could Have: nice to have; hanya dimasukkan jika item prioritas lebih tinggi sudah selesai.**<br><br>**W Won't Have (this time): ditunda. Dicatat di sini agar tidak masuk scope diam-diam.** |

# **6\. User Workflows**

## **6.1 Workflow: Monitoring Performa Trip**

| **Actor**       | Manajer Open Trip                                                         |
| --------------- | ------------------------------------------------------------------------- |
| **Goal**        | Melihat laporan profit/loss dan evaluasi performa trip secara keseluruhan |
| **FRs covered** | FR-001, FR-002, FR-009                                                    |

### **Ideal Path**

| **#** | **Step description**                                                                                                                         |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | Manajer membuka aplikasi dan login menggunakan id_manager dan password.                                                                      |
| **2** | Sistem memverifikasi kredensial dari tabel manager dan menampilkan halaman dashboard utama.                                                  |
| **3** | Sistem otomatis mengambil data dari tabel laporan dan menampilkan ringkasan: total pemasukan, total biaya, dan profit/loss untuk semua trip. |
| **4** | Manajer memilih satu trip spesifik untuk melihat detail laporan performa.                                                                    |
| **5** | Sistem menampilkan halaman detail laporan trip yang berisi: total_pemasukan, total_biaya, profit_loss, nama_trip, tanggal, dan lokasi.       |
| **6** | Manajer mengevaluasi performa trip dan dapat memilih untuk mengekspor laporan atau kembali ke dashboard.                                     |

### **Decision Points**

| **Decision Point**                                        | **YES / Success path**                         | **NO / Error path**                                                                                     |
| --------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Apakah kredensial login valid?**                        | Sistem mengarahkan manajer ke dashboard utama  | Sistem menampilkan pesan error 'Username atau password salah' dan meminta input ulang (max 3 percobaan) |
| **Apakah data laporan tersedia untuk trip yang dipilih?** | Sistem menampilkan detail laporan trip lengkap | Sistem menampilkan pesan 'Laporan belum tersedia, silakan hubungi admin untuk generate laporan'         |

### **Edge Cases**

| **Edge Case**                                 | **What the system must do**                                                                                                               |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Data trip kosong (belum ada trip diinput)** | Sistem menampilkan dashboard dengan state kosong disertai panduan 'Belum ada data trip. Hubungi admin untuk menginput data trip pertama.' |
| **Profit/loss bernilai negatif (rugi)**       | Sistem menampilkan nilai profit/loss dengan highlight warna merah dan ikon peringatan agar manajer langsung menyadari kondisi trip rugi   |
| **Koneksi terputus saat memuat laporan**      | Sistem menampilkan pesan 'Gagal memuat data. Periksa koneksi internet Anda.' dengan tombol Coba Lagi, tanpa me-reset sesi login.          |

## **6.2 Workflow: Manajemen Jadwal & Kapasitas Trip**

| **Actor**       | Admin Operasional (inisiator) & Manajer (penerima notifikasi)                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Goal**        | Memastikan jadwal trip terisi optimal dan kapasitas peserta terkontrol, sehingga manajer dapat segera mengambil tindakan saat trip penuh atau kurang peserta |
| **FRs covered** | FR-004, FR-005, FR-007, FR-010, FR-011                                                                                                                       |

### **Ideal Path**

| **#** | **Step description**                                                                                                                             |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1** | Admin login ke sistem dan membuka menu Manajemen Trip.                                                                                           |
| **2** | Admin mengisi form tambah trip baru dengan data: nama_trip, tanggal, lokasi, dan kuota (kapasitas maksimal peserta).                             |
| **3** | Sistem menyimpan data ke tabel trip dan menampilkan trip baru di daftar trip dengan status kapasitas 'Tersedia'.                                 |
| **4** | Seiring berjalannya waktu, admin memperbarui jumlah peserta yang mendaftar pada trip tersebut.                                                   |
| **5** | Sistem secara otomatis memeriksa jumlah peserta vs kuota. Jika peserta mencapai 90% atau 100% dari kuota, sistem mengirim notifikasi ke manajer. |
| **6** | Manajer menerima notifikasi dan memutuskan untuk menyesuaikan kuota (menambah slot) atau menutup pendaftaran trip.                               |
| **7** | Sistem memperbarui status kapasitas trip sesuai keputusan manajer dan menampilkan jadwal optimal yang telah diperbarui.                          |

### **Decision Points**

| **Decision Point**                                    | **YES / Success path**                                                                                                | **NO / Error path**                                                                                      |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| **Apakah semua field form trip terisi dengan valid?** | Sistem menyimpan data trip dan menampilkan konfirmasi berhasil                                                        | Sistem menampilkan highlight merah pada field yang kosong/salah dengan pesan validasi spesifik per field |
| **Apakah jumlah peserta mencapai ≥90% dari kuota?**   | Sistem mengirim notifikasi otomatis ke manajer dan mengubah indikator status trip menjadi 'Hampir Penuh' atau 'Penuh' | Sistem tidak mengirim notifikasi; status tetap 'Tersedia' dan counter peserta terus diperbarui           |
| **Apakah manajer memilih untuk menyesuaikan kuota?**  | Sistem memperbarui kuota trip dan status kapasitas; notifikasi baru dikirim jika threshold baru tercapai              | Sistem menutup pendaftaran trip (status 'Penuh') dan tidak menerima input peserta baru                   |

### **Edge Cases**

| **Edge Case**                                            | **What the system must do**                                                                                                                                                  |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Admin menginput jumlah peserta melebihi kuota**        | Sistem menolak input dengan pesan 'Jumlah peserta melebihi kapasitas trip. Tidak dapat menyimpan.' Tidak ada data yang tersimpan hingga manajer menyetujui penambahan kuota. |
| **Manajer tidak merespons notifikasi dalam 24 jam**      | Sistem mengirim pengingat notifikasi ulang setelah 24 jam dan menandai notifikasi sebagai 'Pending Action' di dashboard manajer.                                             |
| **Tanggal trip sudah lewat namun statusnya masih aktif** | Sistem secara otomatis mengubah status trip menjadi 'Selesai' dan memindahkan trip ke arsip, sehingga tidak muncul di daftar aktif.                                          |

# **Revision History**

| **Version** | **Date**    | **Author**          | **Changes**                                                                     |
| ----------- | ----------- | ------------------- | ------------------------------------------------------------------------------- |
| v0.1        | 07 May 2026 | Galuh Tirta Permana | Initial draft - Problem Statement, Objectives, dan Scope                        |
| v1.0        | 07 May 2026 | Tim Kelompok 5      | Penambahan Functional Requirements, User Workflows, dan Success Metrics lengkap |

_Information System Development 2025/2026 | Kelompok 5 - Tourism MIS_