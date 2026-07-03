# OpenTrip MIS - Deployment Guide

## 🏗️ Stack

- **Frontend**: HTML/CSS/JS (Static)
- **Backend**: Vercel Serverless Functions
- **Database**: MongoDB Atlas

---

## 🚀 Quick Deploy to Vercel

### 1. Buat MongoDB Atlas Database

1. Buka [mongodb.com/atlas](https://mongodb.com/atlas)
2. Buat akun & login
3. Klik **"Build a Database"**
4. Pilih **M0 Free** (forever free)
5. Region: Singapore
6. Buat username & password
7. Klik **"Connect"** → **"Connect your application"**
8. Copy connection string

### 2. Deploy ke Vercel

```bash
# Login Vercel
npx vercel login

# Deploy
npx vercel --prod
```

### 3. Set Environment Variables

Di Vercel Dashboard → Settings → Environment Variables:

| Variable | Value |
|----------|-------|
| `MONGODB_URI` | `mongodb+srv://<username>:<password>@cluster.xxxxx.mongodb.net/opentrip?retryWrites=true&w=majority` |
| `JWT_SECRET` | `your-secret-key` |

### 4. Seed Data

```bash
# Pull environment variables
npx vercel env pull .env.local

# Install dependencies
npm install

# Run seed
node seed.js
```

---

## 📁 Project Structure (Vercel Ready)

```
opentrip-mis/
├── api/                    # Vercel Serverless Functions
│   ├── _lib/
│   │   ├── db.js          # MongoDB connection
│   │   ├── auth.js        # JWT utilities
│   │   └── models/        # Mongoose models
│   ├── auth/
│   │   ├── login.js       # POST /api/auth/login
│   │   └── me.js          # GET /api/auth/me
│   ├── trips/
│   │   ├── index.js       # GET, POST /api/trips
│   │   └── [id].js        # GET, PUT, DELETE /api/trips/:id
│   └── dashboard/
│       ├── stats.js       # GET /api/dashboard/stats
│       ├── monthly.js     # GET /api/dashboard/monthly
│       └── categories.js  # GET /api/dashboard/categories
├── public/                # Static frontend files
│   ├── index.html         # Login page
│   ├── dashboard.html     # Main dashboard
│   ├── js/                # JavaScript modules
│   └── css/               # Stylesheets
├── vercel.json            # Vercel config
├── seed.js                # Database seeder
└── package.json
```

---

## 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Manager | manager@opentrip.id | kelompok5 |
| Admin | admin@opentrip.id | admin123 |

---

## 🌐 API Endpoints

### Auth
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Trips
- `GET /api/trips` - Get all trips
- `POST /api/trips` - Create new trip
- `GET /api/trips/:id` - Get trip by ID
- `PUT /api/trips/:id` - Update trip
- `DELETE /api/trips/:id` - Delete trip

### Dashboard
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/dashboard/monthly` - Monthly data
- `GET /api/dashboard/categories` - Category distribution

---

## ⚙️ Local Development

```bash
# Clone / Download project
cd opentrip-mis

# Install dependencies
npm install

# Setup environment
cp .env.example .env.local
# Edit .env.local with your MongoDB URI

# Seed database
node seed.js

# Run local dev server
npx vercel dev
```

---

## 📱 Features

- ✅ Dashboard dengan statistik trip
- ✅ Manajemen trip (CRUD)
- ✅ Laporan keuangan otomatis
- ✅ Grafik tren & analisis
- ✅ Notifikasi kapasitas
- ✅ Export PDF/CSV
- ✅ Login dengan JWT
- ✅ Responsive design

---

## 🛠️ Tech Stack

- **Hosting**: Vercel
- **Database**: MongoDB Atlas (M0 Free)
- **Auth**: JWT
- **Charts**: Chart.js
- **Icons**: Tabler Icons
- **PDF Export**: jsPDF

---

## 📄 License

MIT - Created by Kelompok 5 - Tourism MIS
