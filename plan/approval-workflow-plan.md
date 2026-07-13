# Plan: Approval Workflow untuk OpenTrip MIS

## 📋 Ringkasan Perubahan

Sistem baru dengan alur approval:
- **Admin** → Tambah/Edit Trip → Status: `pending` → **Manager** → Approve/Reject → Status: `approved` → Appear di Dashboard

---

## 🔴 Phase 1: Database & Models

### 1.1 Update Trip Model
**File:** `backend/_lib/models/Trip.js`

Tambah field baru:
```javascript
approval_status: {
  type: Sequelize.ENUM('pending', 'approved', 'rejected'),
  defaultValue: 'approved'  // Default untuk backward compatibility
},
submitted_by: {
  type: Sequelize.INTEGER,
  allowNull: true
},
approved_by: {
  type: Sequelize.INTEGER,
  allowNull: true
},
approved_at: {
  type: Sequelize.DATE,
  allowNull: true
},
submitted_at: {
  type: Sequelize.DATE,
  allowNull: true
}
```

### 1.2 Update User Seeding
**File:** `backend/_lib/models/index.js` atau seeding script

Tambah user admin:
```javascript
// Admin user untuk testing
{ name: 'Admin User', email: 'admin@opentrip.id', password: 'kelompok5', role: 'admin' }
// Manager user
{ name: 'Manager User', email: 'manager@opentrip.id', password: 'kelompok5', role: 'manager' }
```

---

## 🔴 Phase 2: Backend - Auth Middleware

### 2.1 Create Auth Middleware
**File:** `backend/middleware/auth.js` (NEW)

```javascript
// JWT verification middleware
const verifyToken = (req, res, next) => { ... }

// Role check middleware
const requireRole = (...roles) => (req, res, next) => { ... }
```

### 2.2 Apply Middleware to Routes
**File:** `backend/routes/trip.routes.js`

```javascript
// Protect all trip routes
router.use(verifyToken);

// Admin only: Create/Update (submit for approval)
router.post('/', requireRole('admin'), ...);
router.put('/:id', requireRole('admin'), ...);

// Manager only: Approve/Reject
router.put('/:id/approve', requireRole('manager'), ...);
router.put('/:id/reject', requireRole('manager'), ...);

// All authenticated: Read
router.get('/', requireRole('admin', 'manager'), ...);
router.get('/:id', requireRole('admin', 'manager'), ...);

// Admin only: Delete
router.delete('/:id', requireRole('admin'), ...);
```

### 2.3 Update Other Routes
**File:** `backend/routes/*.routes.js`

Apply `verifyToken` to all routes for security.

---

## 🔴 Phase 3: Backend - Trip Routes Enhancement

### 3.1 New Approval Endpoints
**File:** `backend/routes/trip.routes.js`

```javascript
// Approve trip (Manager only)
router.put('/:id/approve', verifyToken, requireRole('manager'), async (req, res) => {
  // Set approval_status = 'approved'
  // Set approved_by = req.user.id
  // Set approved_at = new Date()
});

// Reject trip (Manager only)
router.put('/:id/reject', verifyToken, requireRole('manager'), async (req, res) => {
  // Set approval_status = 'rejected'
});

// Get pending approvals (Manager only)
router.get('/pending', verifyToken, requireRole('manager'), async (req, res) => {
  // Return trips with approval_status = 'pending'
});
```

### 3.2 Update GET /trips
Filter berdasarkan role:
- **Admin**: Lihat semua trip (pending + approved)
- **Manager**: Lihat semua trip
- Filter opsional: `?status=pending`

---

## 🟡 Phase 4: Frontend - Role-Based Dashboard

### 4.1 Create Separate Dashboards (OPTIONAL - bisa 1 dashboard dengan conditional rendering)

**Option A:** 1 dashboard.html dengan conditional rendering
**Option B:** admin-dashboard.html dan manager-dashboard.html (recommend)

**File:** `frontend/admin-dashboard.html` (NEW)

Struktur Admin Dashboard:
```
├── Stats Grid (Read-only summary)
├── Pending Approvals Table (trips waiting approval dari admin lain - TIDAK ADA)
├── My Trips Section
│   ├── Trip List (yang sudah di-approve)
│   ├── Add Trip Button → Form Trip
│   └── Edit Button → Edit Trip
└── Laporan Keuangan Section (Read-only)
```

**File:** `frontend/manager-dashboard.html` (NEW)

Struktur Manager Dashboard:
```
├── Stats Grid (Full read-only)
├── Pending Approvals Section (NEW!)
│   ├── List trip dengan status 'pending'
│   ├── Approve Button
│   └── Reject Button
├── All Trips Table (Read-only, semua status)
├── Laporan Keuangan Section (Full detail)
└── Analisis Permintaan Section
```

### 4.2 Update Login
**File:** `frontend/js/auth.js` & `frontend/index.html`

Update redirect:
```javascript
// After login
if (user.role === 'admin') {
  window.location.href = '/admin-dashboard.html';
} else if (user.role === 'manager') {
  window.location.href = '/manager-dashboard.html';
}
```

### 4.3 Update Sidebar Menu

**Admin Sidebar:**
```
├── Dashboard
├── Manajemen Trip (+ Add/Edit buttons)
├── Laporan Keuangan (Read-only)
└── Notifikasi
```

**Manager Sidebar:**
```
├── Dashboard
├── Approval Trip (NEW!)
├── Manajemen Trip (Read-only)
├── Laporan Keuangan
├── Analisis Permintaan
├── Notifikasi
└── Pengaturan
```

---

## 🟡 Phase 5: Frontend - Trip Management

### 5.1 Admin Trip Form
**File:** `frontend/js/trip-admin.js` (NEW)

```javascript
// Admin features
- openAddTripModal() → POST /api/trips (status: pending)
- openEditTripModal(id) → PUT /api/trips/:id (status: pending)
- submitForApproval() → Auto-set submitted_at, submitted_by
```

### 5.2 Manager Approval UI
**File:** `frontend/js/approval.js` (NEW)

```javascript
// Manager features
- renderPendingApprovals() → GET /api/trips/pending
- approveTrip(id) → PUT /api/trips/:id/approve
- rejectTrip(id) → PUT /api/trips/:id/reject
```

### 5.3 Update Trip List Display
Filter trips berdasarkan visibility:
- **Admin**: Lihat trip miliknya + semua trip approved
- **Manager**: Lihat SEMUA trip

---

## 🟡 Phase 6: Laporan Keuangan Enhancement

### 6.1 Backend - Enhanced Laporan
**File:** `backend/routes/laporan.routes.js`

Tambah breakdown detail:
```javascript
{
  trip_id: 1,
  trip_nama: "Trip Bromo",
  tanggal: "2026-07-15",
  // ... existing fields
  breakdown: {
    transportasi: 5000000,
    akomodasi: 3000000,
    ...
  },
  profit_per_peserta: 500000,
  margin_percentage: 25.5
}
```

### 6.2 Frontend - Enhanced Laporan UI
**File:** `frontend/js/laporan.js`

Tampilan yang lebih jelas:
```
┌─────────────────────────────────────────────────────────────┐
│ LAPORAN KEUANGAN - Trip Bromo                              │
├─────────────────────────────────────────────────────────────┤
│ 📅 Tanggal      : 15 Juli 2026                             │
│ 📍 Lokasi       : Bromo, Jawa Timur                        │
│ 👥 Peserta      : 20/25                                   │
├─────────────────────────────────────────────────────────────┤
│ 💰 PEMASUKAN                                           │
│    Harga Tiket × 20 orang    : Rp 25.000.000              │
├─────────────────────────────────────────────────────────────┤
│ 💸 BIAYA                                                       │
│    🚗 Transportasi           : Rp  5.000.000              │
│    🏨 Akomodasi              : Rp  3.000.000              │
│    🍽️ Konsumsi              : Rp  2.000.000              │
│    👨‍🏫 Guide                 : Rp  1.000.000              │
│    📦 Lainnya                : Rp    500.000              │
│    ─────────────────────────────────                       │
│    TOTAL BIAYA             : Rp 11.500.000                  │
├─────────────────────────────────────────────────────────────┤
│ 💵 PROFIT/LOSS                                            │
│    Total Pemasukan         : Rp 25.000.000                 │
│    Total Biaya             : Rp 11.500.000                 │
│    ═══════════════════════════════════════                  │
│    ✅ PROFIT               : Rp 13.500.000 (+54%)        │
└─────────────────────────────────────────────────────────────┘
```

---

## 🟢 Phase 7: Testing & Seed Data

### 7.1 Update Seed Script
**File:** `backend/_lib/seed.js` (NEW)

```javascript
// Seed users
- Admin: admin@opentrip.id / kelompok5 (role: admin)
- Manager: manager@opentrip.id / kelompok5 (role: manager)

// Seed trips
- 3 approved trips (existing data)
- 2 pending trips (for approval demo)
```

### 7.2 Test Flow
1. Login sebagai Admin
2. Buat trip baru → Status: pending (tidak muncul di dashboard public)
3. Login sebagai Manager
4. Lihat "Pending Approvals" → Approve trip
5. Trip sekarang muncul di dashboard

---

## 📁 Files to Modify/Create

### Backend
| Action | File |
|--------|------|
| MODIFY | `backend/_lib/models/Trip.js` |
| CREATE | `backend/middleware/auth.js` |
| MODIFY | `backend/routes/auth.routes.js` |
| MODIFY | `backend/routes/trip.routes.js` |
| MODIFY | `backend/routes/laporan.routes.js` |
| MODIFY | `backend/routes/*.routes.js` (all) |
| CREATE | `backend/_lib/seed.js` |

### Frontend
| Action | File |
|--------|------|
| CREATE | `frontend/admin-dashboard.html` |
| CREATE | `frontend/manager-dashboard.html` |
| MODIFY | `frontend/js/auth.js` |
| CREATE | `frontend/js/trip-admin.js` |
| CREATE | `frontend/js/approval.js` |
| MODIFY | `frontend/js/laporan.js` |
| MODIFY | `frontend/css/dashboard.css` |
| CREATE | `frontend/css/approval.css` |

---

## ⏱️ Estimasi Effort

| Phase | Deskripsi | Effort |
|-------|-----------|--------|
| 1 | Database & Models | 1-2 jam |
| 2 | Auth Middleware | 2-3 jam |
| 3 | Backend Trip Routes | 2-3 jam |
| 4 | Frontend Dashboards | 3-4 jam |
| 5 | Trip Management | 2-3 jam |
| 6 | Laporan Enhancement | 2-3 jam |
| 7 | Testing & Seed | 1-2 jam |
| **TOTAL** | | **~15 jam** |

---

## 🔧 Alternative Approach (Simpler)

Jika ingin lebih simple, kita bisa:

1. **TIDAK pisah dashboard HTML** - Gunakan 1 dashboard.html dengan conditional rendering berdasarkan role
2. **TIDAK buat auth middleware baru** - Leverages existing (albeit insecure) system
3. **Hanya ubah Trip model + trip routes**

Tapi consequence:
- Admin tetap bisa delete trip (harus dicegah via frontend only - less secure)
- Role check hanya di frontend (bisa di-bypass dengan curl)

**Recommend:** Full implementation dengan auth middleware untuk security yang proper.
