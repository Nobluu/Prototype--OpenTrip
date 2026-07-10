# OpenTrip MIS - Open Trip Management Information System

**Sistem informasi berbasis data untuk membantu manajer open trip mengelola jadwal, peserta, dan kinerja trip secara efisien.**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Quick Start](#quick-start)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Demo Credentials](#demo-credentials)
- [Functional Requirements](#functional-requirements)

---

## 🎯 Overview

| Info | Detail |
|------|--------|
| **Version** | v1.0 |
| **Team** | Kelompok 5 - Tourism MIS |
| **Members** | Galuh Tirta Permana, Nofal Izdihar Azmi, Dwi Pramesti, Zatya Nurmalia Septyanda Z |
| **Product Owner** | Galuh Tirta Permana |
| **Client** | Manajer Open Trip (Tourism Business) |

**Problem Statement:**
Manajer open trip tidak dapat memantau performa trip, keuangan, dan kapasitas peserta secara real-time karena tidak tersedia sistem informasi terintegrasi.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-------------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Backend** | Node.js, Express.js |
| **Database** | MySQL (via Sequelize ORM) |
| **Auth** | JWT (JSON Web Token) |
| **Charts** | Chart.js |
| **Icons** | Tabler Icons |
| **PDF Export** | jsPDF |

---

## ✨ Features

### Manager Features
- [x] **Dashboard** - Ringkasan performa trip real-time
- [x] **Statistik** - Total trip, peserta, pemasukan, profit
- [x] **Grafik Tren** - Tren pemasukan, biaya, profit bulanan
- [x] **Destinasi Populer** - Peringkat lokasi berdasarkan peserta
- [x] **Laporan Keuangan** - Detail profit/loss per trip
- [x] **Export** - PDF & CSV
- [x] **Analisis Permintaan** - Insight & rekomendasi trip

### Admin Features
- [x] **CRUD Trip** - Create, Read, Update, Delete trip
- [x] **Manajemen Biaya** - Input biaya operasional per trip
- [x] **Monitoring Kapasitas** - Progress bar kapasitas peserta
- [x] **Filter & Search** - Filter by status/lokasi, search by nama

### Notifications
- [x] **Auto Notification** - Kapasitas 90% & 100%
- [x] **Trip Complete** - Auto notification when trip date passes
- [x] **Mark Read** - Individual & bulk mark as read

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MySQL 5.7+ (via XAMPP atau install langsung)
- npm atau yarn

### 1. Setup Database

Pastikan MySQL running (via XAMPP):

```sql
-- Buat database (jika belum ada)
CREATE DATABASE tourism_db;
```

### 2. Install & Run

```bash
# Clone project
cd backend

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env dengan konfigurasi MySQL Anda

# Start server
npm run dev
```

### 3. Access Application

Buka browser: **http://localhost:3000**

---

## 📡 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login user |
| GET | `/auth/me` | Get current user |

**Request:**
```json
POST /api/auth/login
{
  "email": "manager@opentrip.id",
  "password": "kelompok5"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "name": "Kelompok 5",
    "email": "manager@opentrip.id",
    "role": "manager"
  },
  "token": "eyJhbGci..."
}
```

---

### Trips

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/trips` | Get all trips |
| GET | `/trips/:id` | Get trip by ID |
| POST | `/trips` | Create new trip |
| PUT | `/trips/:id` | Update trip |
| DELETE | `/trips/:id` | Delete trip |

**Query Parameters (GET /trips):**
| Param | Type | Description |
|-------|------|-------------|
| `page` | int | Page number (default: 1) |
| `limit` | int | Items per page (default: 10) |
| `status` | string | Filter by status |
| `lokasi` | string | Filter by location |
| `search` | string | Search by nama/lokasi |

---

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/stats` | Dashboard statistics |
| GET | `/dashboard/monthly` | Monthly trend data |
| GET | `/dashboard/categories` | Status distribution |

**Response `/dashboard/stats`:**
```json
{
  "success": true,
  "data": {
    "totalTrip": 8,
    "totalPeserta": 124,
    "totalPemasukan": 143300000,
    "totalBiaya": 118300000,
    "totalProfit": 25000000,
    "dataTrend": 12.5,
    "pesertaTrend": 8.2,
    "profitTrend": 9.1
  }
}
```

---

### Laporan (Reports)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/laporan` | Get all laporan |
| GET | `/laporan/:id` | Get laporan by ID |
| POST | `/laporan/generate/:tripId` | Generate laporan for trip |

---

### Notifications

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/notifications` | Get all notifications |
| GET | `/notifications/unread/count` | Get unread count |
| POST | `/notifications` | Create notification |
| PUT | `/notifications/:id/read` | Mark as read |
| PUT | `/notifications/read-all` | Mark all as read |
| DELETE | `/notifications/:id` | Delete notification |

---

### Biaya (Costs)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/biaya/trip/:tripId` | Get biaya for trip |
| POST | `/biaya/bulk/:tripId` | Save biaya for trip |

---

## 📁 Project Structure

```
opentrip-mis/
├── backend/
│   ├── _lib/
│   │   ├── database.js       # MySQL/Sequelize connection
│   │   └── models/           # Sequelize models
│   │       ├── User.js
│   │       ├── Trip.js
│   │       ├── Biaya.js
│   │       ├── Lap.js
│   │       └── Notification.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── trip.routes.js
│   │   ├── biaya.routes.js
│   │   ├── laporan.routes.js
│   │   ├── notification.routes.js
│   │   └── dashboard.routes.js
│   ├── server.js             # Express app entry
│   ├── .env                  # Environment config
│   └── package.json
├── frontend/
│   ├── index.html            # Login page
│   ├── dashboard.html        # Main application
│   ├── css/                  # Stylesheets
│   │   ├── variables.css
│   │   ├── base.css
│   │   ├── components.css
│   │   ├── layout.css
│   │   ├── dashboard.css
│   │   ├── login.css
│   │   ├── modals.css
│   │   └── tables.css
│   └── js/                   # JavaScript modules
│       ├── api.js            # API client
│       ├── config.js         # App configuration
│       ├── auth.js           # Authentication
│       ├── app.js            # Main app logic
│       ├── dashboard.js      # Dashboard module
│       ├── trip.js           # Trip management
│       ├── laporan.js         # Reports module
│       ├── export.js          # PDF/CSV export
│       ├── notifikasi.js      # Notifications
│       ├── utils.js          # Utility functions
│       ├── toast.js          # Toast notifications
│       └── modal.js          # Modal utilities
├── PRD_OpenTrip_MIS_Kelompok5.md  # Product Requirements Doc
└── README.md                 # This file
```

---

## 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Manager | manager@opentrip.id | kelompok5 |

---

## ✅ Functional Requirements

### FR Table: Manager

| FR ID | Requirement | Status |
|-------|-------------|--------|
| FR-001 | Dashboard ringkasan performa trip | ✅ |
| FR-002 | Laporan keuangan detail per trip | ✅ |
| FR-003 | Grafik tren popularitas trip | ✅ |
| FR-004 | Notifikasi otomatis kapasitas 90%/100% | ✅ |
| FR-005 | Adjust jadwal/kuota trip | ✅ |
| FR-006 | Export laporan PDF/CSV | ✅ |

### FR Table: Admin

| FR ID | Requirement | Status |
|-------|-------------|--------|
| FR-007 | Input data trip baru | ✅ |
| FR-008 | Input biaya operasional per trip | ✅ |
| FR-009 | Auto calculate profit/loss | ✅ |
| FR-010 | Display trips dengan status real-time | ✅ |
| FR-011 | Update jumlah peserta | ✅ |

---

## 📊 Success Metrics

| Metric | Target | Current |
|--------|--------|---------|
| Waktu laporan performa | < 2 menit | ✅ |
| Trip dengan data lengkap | 100% | ✅ |
| Insiden overbooking | 0 | ✅ |
| Adopsi sistem | > 80% | In Progress |

---

## 🧪 Testing

### API Testing

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"manager@opentrip.id","password":"kelompok5"}'

# Get Dashboard Stats
curl http://localhost:3000/api/dashboard/stats \
  -H "Authorization: Bearer <token>"

# Get Trips
curl http://localhost:3000/api/trips \
  -H "Authorization: Bearer <token>"
```

---

## 📄 License

MIT License

Dibuat oleh **Kelompok 5 - Tourism MIS**  
Information System Development 2025/2026
