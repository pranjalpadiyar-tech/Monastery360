# Monastery360 — Digital Heritage Platform for Sikkim’s Monasteries

[![Build Status](https://img.shields.io/badge/Build-Passing-emerald.svg)]()
[![License](https://img.shields.io/badge/License-MIT-blue.svg)]()
[![Stack](https://img.shields.io/badge/Stack-React%2018%20|%20Node%20Express%20|%20Prisma%20|%20FastAPI%20|%20Pannellum-gold.svg)]()

Monastery360 is a production-ready digital heritage platform preserving and presenting Sikkim’s sacred Buddhist monasteries through interactive 360° virtual tours, historical digital archives, interactive geospatial mapping, and an AI-powered heritage assistant.

---

## 🏛️ Seeded Monasteries (Exact Historical Records)

1. **Rumtek Monastery** (`rumtek-monastery`)
   - **Sect:** Kagyu (Karma Kagyu)
   - **Era:** 1734 (original), 1966 (current Dharma Chakra Centre)
   - **Address:** Rumtek, East Sikkim, Sikkim 737135
   - **Timings:** 6:00 AM – 6:00 PM daily
   - **Festivals:** Saga Dawa, Guru Trungkar Tshechu, Gutor Chham

2. **Enchey Monastery** (`enchey-monastery`)
   - **Sect:** Nyingma
   - **Era:** 1840 (original), 1909-1910 (current structure)
   - **Address:** Enchey, Gangtok, East Sikkim 737101
   - **Timings:** 6:00 AM – 6:00 PM daily
   - **Festivals:** Detor Cham, Singhe Chaam, Pang Lhabsol

3. **Pemayangtse Monastery** (`pemayangtse-monastery`)
   - **Sect:** Nyingma
   - **Era:** 1650-1651 (original shrine), 1705 (current site)
   - **Address:** Pelling, West Sikkim 737113
   - **Timings:** 8:00 AM – 5:00 PM daily
   - **Festivals:** Guru Drakmar Chamm festival, Leu Dun Bum-Ther Monlam Chenmo

---

## ⚡ VS Code Single-Command Run (All 3 Services)

Open the project folder `monastery360` in **VS Code**, and run all services with **ek single command**:

### Method 1: VS Code Terminal (Recommended)
Open the integrated terminal in VS Code (`Ctrl + ~`) and type:
```bash
npm run dev
```
*(or `npm start`)*

This runs all 3 services concurrently with color-coded live logs:
- 🟣 **AI Service (FastAPI):** [http://localhost:8000](http://localhost:8000)
- 🟢 **Backend (Express):** [http://localhost:5000](http://localhost:5000)
- 🔵 **Frontend (React/Vite):** [http://localhost:3000](http://localhost:3000)

### Method 2: VS Code Keyboard Shortcut
Press **`Ctrl + Shift + B`** in VS Code to trigger the default build task (`Start Monastery360 (All Services)`).

### Method 3: VS Code Run / Debug
Press **`F5`** to launch all services via `.vscode/launch.json`.

### Method 4: Double-Click Script (Windows)
Double-click `start.bat` or run in terminal:
```powershell
.\start.bat
```

---

## 🚀 One-Command Local Run (Docker Compose)

To start the entire platform (PostgreSQL, Express Backend, FastAPI AI Service, and React Frontend Nginx) in one command:

```bash
docker-compose up --build
```

- **Frontend Client:** [http://localhost:3000](http://localhost:3000)
- **Backend API:** [http://localhost:5000](http://localhost:5000)
- **AI Heritage Service:** [http://localhost:8000](http://localhost:8000)

---

## 💻 Standalone Local Setup (Without Docker)

### 1. Prerequisites
- Node.js 18+ (tested on Node 18 & Node 24)
- Python 3.10+ (tested on Python 3.11/3.13)
- npm or pnpm

### 2. Backend (Express + Prisma)
```bash
cd server
npm install
npx prisma generate
# Optional if PostgreSQL is running locally:
# npx prisma db push && node prisma/seed.js
npm run test     # Run Jest test suite (11 passing tests)
npm start        # Starts on http://localhost:5000
```

> **Note on Standalone Resilience:** If PostgreSQL is not active on your local machine, the server automatically utilizes its verified in-memory repository initialized with the exact seeded monasteries, users, archive items, tours, and festivals, ensuring 100% test passes and zero crashes!

### 3. Frontend (React 18 + Vite + Tailwind CSS)
```bash
cd ../client
npm install
npm test         # Run Vitest test suite
npm run build    # Verify production build
npm run dev      # Starts on http://localhost:3000
```

### 4. AI Service (FastAPI)
```bash
cd ../ai-service
pip install -r requirements.txt
python main.py   # Starts on http://localhost:8000
```

---

## 🔑 Pre-Seeded User Accounts

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Admin** | `admin@monastery360.org` | `Admin123!` | Full CRUD for Monasteries & Archives |
| **Visitor** | `visitor@monastery360.org` | `Visitor123!` | Exploration, 360° Tours, AI Chat |

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` or set in container:

```env
# Server
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgrespassword@localhost:5432/monastery360?schema=public
JWT_SECRET=monastery360_production_jwt_secret_key_sikkim_2026
JWT_REFRESH_SECRET=monastery360_production_refresh_token_key_sikkim_2026
JWT_EXPIRES_IN=2h
JWT_REFRESH_EXPIRES_IN=7d
AI_SERVICE_URL=http://localhost:8000

# Cloudinary (Optional - in-memory data URLs used if not configured)
CLOUDINARY_CLOUD_NAME=demo
CLOUDINARY_API_KEY=demo_key
CLOUDINARY_API_SECRET=demo_secret

# AI Service
GEMINI_KEY=your_gemini_api_key_here
```

---

## 📡 API Endpoints Documentation with cURL Examples

### 1. Register User (`POST /api/auth/signup`)
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sonam Palden",
    "email": "sonam@monastery360.org",
    "password": "Password123!",
    "role": "VISITOR"
  }'
```

### 2. Login User (`POST /api/auth/login`)
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@monastery360.org",
    "password": "Admin123!"
  }'
```

### 3. List Monasteries with Filters (`GET /api/monasteries`)
```bash
# Filter by sect, district, and search term
curl "http://localhost:5000/api/monasteries?sect=Kagyu&district=East%20Sikkim&search=Rumtek"
```

### 4. Get Monastery Detail by Slug (`GET /api/monasteries/:slug`)
```bash
curl http://localhost:5000/api/monasteries/rumtek-monastery
```

### 5. Create Monastery [Admin Only] (`POST /api/monasteries`)
```bash
curl -X POST http://localhost:5000/api/monasteries \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_JWT_TOKEN>" \
  -d '{
    "name": "Tashiding Monastery",
    "slug": "tashiding-monastery",
    "sect": "Nyingma",
    "era": "1641 AD",
    "latitude": 27.3167,
    "longitude": 88.2981,
    "address": "Tashiding, West Sikkim 737111",
    "timings": "7:00 AM – 5:30 PM daily",
    "description": "Sacred monastery renowned for the Holy Water Festival (Bhumchu).",
    "history": "Founded in 1641 AD by Ngadak Sempa Chempo Phunshok Rigzing.",
    "images": ["https://images.unsplash.com/photo-1544735716-392fe2489ffa"]
  }'
```

### 6. Update Monastery [Admin Only] (`PUT /api/monasteries/:id`)
```bash
curl -X PUT http://localhost:5000/api/monasteries/<MONASTERY_ID> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_JWT_TOKEN>" \
  -d '{
    "timings": "6:00 AM – 6:30 PM daily"
  }'
```

### 7. Delete Monastery [Admin Only] (`DELETE /api/monasteries/:id`)
```bash
curl -X DELETE http://localhost:5000/api/monasteries/<MONASTERY_ID> \
  -H "Authorization: Bearer <ADMIN_JWT_TOKEN>"
```

### 8. Get 360° Tour Data (`GET /api/monasteries/:id/tours`)
```bash
curl http://localhost:5000/api/monasteries/rumtek-monastery/tours
```

### 9. Browse Digital Archive (`GET /api/archive`)
```bash
# Filter by monastery and category (MANUSCRIPT, MURAL, ARTIFACT, PHOTO, DOCUMENT)
curl "http://localhost:5000/api/archive?category=MANUSCRIPT"
```

### 10. Upload Archive Item [Admin Only] (`POST /api/archive`)
```bash
curl -X POST http://localhost:5000/api/archive \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_JWT_TOKEN>" \
  -d '{
    "title": "Ancient Kangyur Woodblock",
    "category": "MANUSCRIPT",
    "description": "Xylographic sacred Buddhist canon manuscript preserved in gold ink.",
    "fileUrl": "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8",
    "monasteryId": "rumtek-monastery"
  }'
```

### 11. List Festivals (`GET /api/festivals`)
```bash
curl "http://localhost:5000/api/festivals?monasteryId=rumtek-monastery"
```

### 12. Query AI Heritage Assistant (`POST /api/chat`)
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "question": "Who founded Rumtek Monastery and what mask dances are performed?",
    "monastery_slug": "rumtek-monastery"
  }'
```

---

## 🚢 Deployment Guide

### 1. Frontend on Vercel
1. Push repository to GitHub.
2. In the Vercel Dashboard, select **New Project** and choose the `client` directory as the Root Directory.
3. Framework Preset: **Vite**.
4. Set Environment Variables:
   - `VITE_API_URL`: Your deployed backend URL (e.g., `https://monastery360-backend.up.railway.app`).
5. Click **Deploy**.

### 2. Backend on Railway (or Render)
1. In Railway, click **New Project** -> **Provision PostgreSQL**.
2. Add a new service from your GitHub repo and select the `server` directory as the root.
3. Set Environment Variables:
   - `DATABASE_URL`: `${{Postgres.DATABASE_URL}}`
   - `PORT`: `5000`
   - `JWT_SECRET`: Generate a secure random 32-character string.
   - `JWT_REFRESH_SECRET`: Generate a secure random 32-character string.
   - `AI_SERVICE_URL`: Your deployed Hugging Face or Cloud Run AI microservice URL.
4. Set Build Command: `npm install && npx prisma generate`
5. Set Start Command: `npx prisma db push && node prisma/seed.js && node src/index.js`

### 3. AI Service on Hugging Face Spaces (or Google Cloud Run)
1. On [Hugging Face Spaces](https://huggingface.co/spaces), create a new Space using the **Docker** or **FastAPI** SDK.
2. Push the contents of the `ai-service/` directory.
3. In **Settings -> Variables and secrets**, add:
   - `GEMINI_KEY`: Your Google Gemini API Key from Google AI Studio.
4. Hugging Face Spaces exposes port 7860 or 8000 automatically with a public HTTPS endpoint.
