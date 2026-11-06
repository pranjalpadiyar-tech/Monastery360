# Monastery360 Specification & Acceptance Criteria

## Project Vision
Monastery360 is a digital heritage platform preserving and presenting Sikkim's sacred Buddhist monasteries through interactive 360° virtual tours, historical digital archives, interactive geospatial mapping, and an AI-powered heritage assistant.

## Target Quality Bar
- Full production MVP (not mockups).
- 3 fully seeded monasteries with exact historical data: Rumtek Monastery, Enchey Monastery, Pemayangtse Monastery.
- Production-ready error handling, validation, responsive UI, accessible design.

## Core Acceptance Criteria
1. **Authentication & Roles**:
   - `POST /api/auth/signup`: Validates input, hashes password with bcrypt, stores User, issues JWT & refresh token.
   - `POST /api/auth/login`: Authenticates credentials, returns user profile and JWT.
   - Roles: `ADMIN`, `VISITOR`, `CONTRIBUTOR`. Protected admin routes for CRUD operations.
2. **Monastery Management**:
   - `GET /api/monasteries`: Supports filtering by `sect`, `district`, and text `search`.
   - `GET /api/monasteries/:slug`: Returns complete monastery profile with related tours, archive items, and festivals.
   - `POST /api/monasteries`, `PUT /api/monasteries/:id`, `DELETE /api/monasteries/:id`: Admin-only with Zod schema validation.
3. **Interactive Maps & Virtual Tours**:
   - Leaflet map displaying markers for Sikkim monasteries with coordinate centering and popups.
   - 360° virtual tour component with Pannellum integration featuring hotspot transitions between rooms/areas for Rumtek, Enchey, and Pemayangtse.
4. **Digital Archive**:
   - `GET /api/archive`: Filter by `monasteryId` and `category` (MANUSCRIPT, MURAL, ARTIFACT, PHOTO, DOCUMENT).
   - `POST /api/archive`: Admin upload with file handling / Cloudinary support.
5. **Festivals & Events**:
   - `GET /api/festivals`: Filter by monastery.
6. **AI Heritage Assistant**:
   - RAG pipeline answering natural language queries grounded in monastery history, era, architecture, and festivals with citations.
7. **Containerization & Deployment**:
   - Dockerfile for each service + `docker-compose.yml` for 1-command startup.
   - Deployment guide for Vercel, Railway, Hugging Face Spaces.
