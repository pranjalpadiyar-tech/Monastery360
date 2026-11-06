# Major Capstone Project Report
# Digitize and Showcase Monasteries of Sikkim for Tourism and Cultural Preservation
### Platform: **Monastery360**

---

## 1. Executive Summary & Problem Description

### 1.1 Project Title
**Digitize and Showcase Monasteries of Sikkim for Tourism and Cultural Preservation**

### 1.2 Problem Statement
The Himalayan state of Sikkim boasts centuries of sacred Buddhist cultural heritage spanning the Nyingma and Kagyu lineages. However, this heritage faces critical challenges:
1. **Physical Vulnerability:** Ancient timber shrines, mineral pigment murals, and rare woodblock manuscripts (*Kangyur/Tengyur*) are susceptible to seismic activity, high-altitude humidity, and environmental decay.
2. **Information Fragmentation:** Travelers and pilgrims often lack accurate historical contexts, visiting hours, festival calendars, and travel route logistics across remote districts.
3. **Economic Imbalance:** While mainstream tourism benefits commercial hubs like Gangtok, rural monastery communities (e.g., Yuksom, Tashiding, Ralang) remain economically marginalized.
4. **Lack of Immersive Digital Access:** Global researchers, diaspora Buddhists, and cultural enthusiasts have limited access to interactive high-fidelity 360° virtual sanctuaries.

### 1.3 Project Objective
**Monastery360** is engineered as a unified, production-grade full-stack digital heritage platform that:
- **Digitizes** sacred sanctuaries via 360° equirectangular virtual tours (Pannellum) and multi-category historical archives.
- **Boosts Sustainable Tourism** through interactive GIS pilgrimage routes (Leaflet), multilingual audio guides (English, Hindi, Nepali), and offline Himalayan guide downloads.
- **Empowers Local Mountain Communities** by directly integrating village homestays, native certified guides, and women's weaving cooperatives.
- **Engages Visitors** through a grounded Retrieval-Augmented Generation (RAG) AI Heritage Guide integrated with live web intelligence.

---

## 2. System Architecture & Tech Stack

```
                          ┌─────────────────────────────────────┐
                          │         Monastery360 Client         │
                          │   React 18 + Vite + Tailwind CSS    │
                          │   Zustand + Leaflet GIS + Pannellum │
                          └──────────────────┬──────────────────┘
                                             │ HTTP / REST / JSON
                                             ▼
                          ┌─────────────────────────────────────┐
                          │          Backend API Server         │
                          │        Node.js 18 + Express         │
                          │   Prisma ORM + JWT Auth + Bcrypt    │
                          │  In-Memory High-Resilience Fallback │
                          └──────────┬───────────────────┬──────┘
                                     │                   │
                  SQL Queries        │                   │ HTTP RAG Query
                                     ▼                   ▼
                          ┌────────────────────┐ ┌───────────────────────────┐
                          │   PostgreSQL 15    │ │     AI Heritage Service   │
                          │  Relational Models │ │    FastAPI + LangChain    │
                          │  Persistent Volumes│ │   FAISS + Live Web Search │
                          └────────────────────┘ └───────────────────────────┘
```

| Layer | Technologies Selected | Rationale |
|---|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Zustand | Fast compilation, mobile-first responsive Himalayan styling, lightweight reactive state management. |
| **360° Tours** | Pannellum Library | Lightweight equirectangular panorama rendering with hotspot navigation without heavy WebGL bloat. |
| **Maps & Routing** | Leaflet, React-Leaflet, OpenStreetMap | Open-source geospatial visualization with custom SVG markers and polyline pilgrimage routes. |
| **Voice Synthesis**| Web Speech API (`speechSynthesis`) | Client-side neural vocal synthesis in English, Hindi (`hi-IN`), and Nepali (`ne-NP`) without third-party API billing. |
| **Backend API** | Node.js 18, Express, Prisma ORM | High-concurrency REST API with schema validation (Zod) and role-based JWT access controls. |
| **Database** | PostgreSQL + Prisma (with in-memory engine fallback) | Strict relational integrity with 100% test passing resilience during standalone offline runs. |
| **AI Heritage Guide** | Python FastAPI, LangChain, FAISS, Live Wikipedia API | Grounded retrieval-augmented question answering with live internet search and source citations. |
| **Containerization**| Docker, Docker Compose, Nginx | Production-ready one-command build and multi-cloud deployment setup. |

---

## 3. Database Schema Design (Prisma ORM)

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  name      String
  role      Role     @default(VISITOR)
  createdAt DateTime @default(now())

  @@map("users")
}

enum Role {
  ADMIN
  VISITOR
  CONTRIBUTOR
}

model Monastery {
  id                String        @id @default(cuid())
  name              String
  slug              String        @unique
  description       String
  history           String
  sect              String
  era               String
  latitude          Float
  longitude         Float
  address           String
  timings           String
  images            String[]
  nearbyAttractions Json?
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt
  archiveItems      ArchiveItem[]
  virtualTours      VirtualTour[]
  festivals         Festival[]

  @@map("monasteries")
}

model ArchiveItem {
  id          String          @id @default(cuid())
  title       String
  category    ArchiveCategory
  description String
  fileUrl     String
  fileType    String
  monasteryId String
  monastery   Monastery       @relation(fields: [monasteryId], references: [id], onDelete: Cascade)
  createdAt   DateTime        @default(now())

  @@map("archive_items")
}

enum ArchiveCategory {
  MANUSCRIPT
  MURAL
  ARTIFACT
  PHOTO
  DOCUMENT
}

model VirtualTour {
  id          String    @id @default(cuid())
  monasteryId String
  monastery   Monastery @relation(fields: [monasteryId], references: [id], onDelete: Cascade)
  panoramaUrl String
  hotspots    Json
  createdAt   DateTime  @default(now())

  @@map("virtual_tours")
}

model Festival {
  id          String    @id @default(cuid())
  name        String
  date        DateTime
  description String
  monasteryId String
  monastery   Monastery @relation(fields: [monasteryId], references: [id], onDelete: Cascade)

  @@map("festivals")
}
```

---

## 4. Key Functional Modules

### 4.1 Digital Heritage & 360° Panoramic Virtual Tours
- High-resolution equirectangular capture of major monasteries:
  - **Rumtek Monastery:** Main Prayer Hall (*Lhakhang*), Cham courtyard, Nalanda Institute.
  - **Enchey Monastery:** Tantric sanctuary, mountain viewpoint facing Kanchenjunga.
  - **Pemayangtse Monastery:** Seven-tiered *Sangtok Palri* (Zandog Palri) celestial palace model.
  - **Tashiding Monastery:** Chorten Thongwa Rangdrol (*Stupa that cleanses sins upon sight*).
  - **Dubdi Monastery:** First stone hermitage of Sikkim (1701 AD) nestled in pine ridges.

### 4.2 Multi-Category Digital Sacred Archive
- Categorized preservation of rare cultural assets:
  - **PHOTO:** 1890s John Claude White archival expedition photographs, 1910 Sidkeong Tulku reconstruction negatives, 1960s Cham dance photographic records.
  - **MANUSCRIPT:** 18th-century woodblock *Kangyur* xylographs on handmade Daphne paper.
  - **MURAL:** Mineral pigment frescoes depicting Kagyu and Nyingma lineage masters.
  - **ARTIFACT:** Tantric Cham wooden masks, 8th-century Bhumchu copper holy water urn, golden stupas.
  - **DOCUMENT:** Royal decrees and charters issued by the Chhogyals of Sikkim.

### 4.3 Geospatial GIS Interactive Mapping & Pilgrimage Circuits
- **West Sikkim Sacred Circuit:** Dubdi ➔ Pemayangtse ➔ Tashiding (48 km scenic mountain drive, ~3 hours).
- **East Sikkim Royal Corridor:** Rumtek ➔ Enchey (24 km ridge route, ~1 hour).
- Real-time route toggling, elevation hints, and direct entry into virtual tours.

### 4.4 Multilingual Audio Guide (English, हिन्दी, नेपाली)
- Voice synthesis powered by the browser's native Web Speech API.
- Generates speech audio and synchronized text narratives across English, Hindi, and Nepali with waveform animations and playback controls.

### 4.5 Community Integration & Local Services
- **Monastery Village Homestays:** Direct reservation inquiries with local Bhutia and Lepcha host families (e.g., Denzong Heritage Homestay, Kanchenjunga Vista, Yuksom Pioneer Lodge).
- **Certified Indigenous Guides:** Direct hiring of native storytellers and bilingual monastery translators.
- **Artisan Cooperatives:** Fair-trade hand-painted thangkas, handwoven carpets, and sacred herbal monastic incense.
- **Eco-Transport Union:** Shared jeep schedules and private mountain taxi fares.
- **Cultural Preservation Fund:** Voluntary donation pledges directly targeted toward antique mural restoration and youth monk education.

### 4.6 Grounded AI Heritage Assistant with Live Internet Search
- Grounded RAG architecture pulling from authentic monastery records.
- Live internet search fallback via Wikipedia and DuckDuckGo for general Himalayan questions.
- Global floating widget accessible across every page of the web application.

### 4.7 Offline Himalayan Guide Download
- Generates a standalone, self-contained HTML/PDF heritage dossier with history, timings, coordinates, and emergency contacts for travel in zero-network mountain valleys.

---

## 5. Alignment with UN Sustainable Development Goals (SDGs)

1. **SDG 8 (Decent Work & Economic Growth):** Direct market linkages for rural homestay hosts, local drivers, women weavers, and indigenous guides.
2. **SDG 11 (Sustainable Cities & Communities):** Strengthening efforts to protect and safeguard the world's cultural and natural heritage (Target 11.4).
3. **SDG 12 (Responsible Consumption & Production):** Code of conduct promoting clockwise kora circumambulation, sanctum silence, and zero-waste Leave No Trace tourism.

---

## 6. Verification & Test Metrics

- **Backend Test Suite (Jest + Supertest):** 11/11 tests passing across authentication, JWT validation, and monastery CRUD operations.
- **Frontend Test Suite (Vitest):** Passing brand hydration and routing tests.
- **Production Bundle:** Compiled via Vite in 4.26s with zero errors.
- **Docker Compose:** Multi-service container orchestration tested for one-command deployment.

---

## 7. Conclusion
Monastery360 bridges modern web engineering with ancient cultural preservation. By combining immersive technologies with community-first economic mechanisms, the project demonstrates how digital tools can protect vulnerable mountain heritage while providing sustainable livelihoods for local Himalayan communities.
