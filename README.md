# ATELIER V — AI-Powered Virtual Fitting Room & Fashion E-Commerce Platform

[![React](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript%20%2B%20Tailwind-0A0A0A?style=flat-square&logo=react)](https://react.dev/)
[![Django](https://img.shields.io/badge/Backend-Django%204.2%20%2B%20DRF-092E20?style=flat-square&logo=django)](https://www.djangoproject.com/)
[![FastAPI](https://img.shields.io/badge/AI%20Service-FastAPI%20%2B%20OpenCV-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![MediaPipe](https://img.shields.io/badge/Vision-MediaPipe%20Pose%20%2B%20Three.js-4285F4?style=flat-square)](https://developers.google.com/mediapipe)

A full-stack **AI Virtual Fitting Room & Luxury Fashion E-Commerce Platform** built with **React + TypeScript + MediaPipe + Three.js**, **Django + Django REST Framework + PostgreSQL**, and a modular **FastAPI Computer Vision & Generative Virtual Try-On Microservice**.

---

## Screenshots

### Fashion E-Commerce Storefront
![ATELIER V Fashion Storefront](docs/screenshots/storefront.png)

### Live Virtual Fitting Room & 56-Garment Carousel
![ATELIER V Live Virtual Fitting Room](docs/screenshots/fitting-room.png)

---

## Key Features

### Live Virtual Fitting Room & AI Dressing Mirror
- **Live Camera Experience (`MediaDevices.getUserMedia`)**: Explicit user consent before camera start, front/rear camera switching on mobile, **1x Wide** (`object-contain`) vs **Fill** (`object-cover`) framing, and graceful permission/hardware error handling.
- **Real-Time Body Tracking**: Local on-device **MediaPipe Pose Landmarker** (`@mediapipe/tasks-vision`, bundled locally under `frontend/public/mediapipe/` for zero CDN/CORS failures) paired with a velocity-adaptive **One-Euro Filter** (`oneEuroFilter.ts`) tracking shoulders, elbows, wrists, hips, neck, body scale, and torso orientation with real measured FPS and inference latency.
- **Foreground Arm-Over-Clothing Occlusion & Neck Preservation**: Detects when the user's forearm/hand crosses in front of their chest using 3D depth (`z`) and applies feathered limb cutouts so real arms appear in front of the garment, while preserving the face and neck above the collar.
- **3 Clearly Separated Rendering Modes**:
  1. **AI Dressing Mirror (Hybrid Workflow)**: Capture a mirror look (instant or 3-second hands-free timer), run `POST /ai/body/analyze/` for a reusable calibrated **Body Profile** & size recommendation, generate outfits via `POST /ai/tryon/`, compare **Original vs. Virtual Try-On** with an interactive split-screen slider, and switch outfits instantaneously from the bottom carousel with session result caching.
  2. **2D AR Prototype**: 60 FPS Canvas body-locked garment preview with yaw foreshortening, cylindrical shading, and fit calibration sliders.
  3. **3D WebGL Prototype**: Persistent GPU-accelerated Three.js `16×16` cylindrical torso mesh with 3-point studio lighting and cached textures.
- **56 Real Studio Garments**: Photorealistic transparent-background garments across Men's & Women's collections and 6 categories (**T-Shirts, Shirts, Dresses, Trousers, Jackets, Hoodies**).

### Full-Stack Fashion E-Commerce
- Editorial **Home Page**, **Product Catalog** (gender, category, search, sorting, price filtering), **Product Detail Page**, slide-over **Shopping Bag & Cart**, **Checkout** with PaymentIntent architecture, **JWT Authentication**, and a **Studio Dashboard** integrated with FastAPI garment background removal (`POST /ai/garment/process/`).

---

## Architecture

```text
├── frontend/                   # React 18 + Vite + TypeScript + Tailwind + MediaPipe + Three.js
│   ├── public/
│   │   ├── garments/           # 56 transparent RGBA studio garment PNGs
│   │   └── mediapipe/          # Local WASM runtime + pose_landmarker_lite.task
│   └── src/
│       ├── api/                # Axios clients & typed REST / AI service wrappers
│       ├── components/
│       │   ├── fitting-room/   # GarmentCanvasOverlay, ThreeGarmentOverlay, BeforeAfterMirror, GarmentCarousel
│       │   ├── layout/         # Navbar, Footer, CartDrawer
│       │   └── products/       # ProductCard
│       ├── hooks/              # useCamera, usePoseLandmarker
│       ├── pages/              # Home, Products, ProductDetail, VirtualFittingRoom, Cart, Checkout, Auth, Dashboard
│       └── utils/              # garmentGeometry, oneEuroFilter, armOcclusion
├── backend/                    # Django 4.2 + DRF + SimpleJWT + drf-spectacular (OpenAPI)
│   └── apps/                   # accounts, categories, products, inventory, cart, orders, virtual_tryon
├── ai_service/                 # FastAPI + OpenCV + Pillow modular CV/AI microservice
│   └── app/services/           # body_analyzer, garment_processor, segmentation, quality_checker, tryon_engine
├── docs/screenshots/           # Application screenshots
├── scripts/                    # build_real_garments.py, verify_e2e_live.py
└── docker-compose.yml          # PostgreSQL, Redis, Django, FastAPI, Frontend
```

### AI Try-On Pipeline
```text
LIVE CAMERA → PERSON & POSE DETECTION → BODY ANALYSIS & HEIGHT CALIBRATION
  → REUSABLE BODY PROFILE → CATEGORY-AWARE VTON ENGINE (FASHN / IDM-VTON / External / OpenCV)
  → IDENTITY & GARMENT QUALITY CHECK → SESSION CACHE → BEFORE/AFTER MIRROR PREVIEW
```

---

## Quick Start (Local Development)

### Prerequisites
- **Python 3.11+**
- **Node.js 16+** (18+ recommended)
- **PostgreSQL 15+** (optional locally — Django falls back to SQLite when `POSTGRES_HOST` is unset)

### 1. Start Django Backend (`http://localhost:8002`)
```bash
cd backend
cp .env.example .env
py -3.11 -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_catalog
python manage.py runserver 127.0.0.1:8002
```
- Swagger API Docs: `http://localhost:8002/api/docs/`
- ReDoc: `http://localhost:8002/api/redoc/`

### 2. Start FastAPI AI Service (`http://localhost:8001`)
```bash
cd ai_service
cp .env.example .env
py -3.11 -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```
- FastAPI Docs: `http://localhost:8001/docs`

> **Photorealistic Generative AI Try-On**: Add `FASHN_API_KEY` (FASHN AI) or `REPLICATE_API_TOKEN` (Replicate IDM-VTON) or `EXTERNAL_VTON_API_URL` in `ai_service/.env` to enable cloud GPU diffusion try-on. Without an external key, the service runs `opencv_prototype` and discloses this transparently in the UI.

### 3. Start React Frontend (`https://localhost:5173`)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Docker Compose (Full Stack with PostgreSQL & Redis)
```bash
docker compose up --build
```

---

## API Endpoints

### Django REST API (`/api/`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/products/` | List 56 products (`gender`, `category`, `search`, `ordering`, `min_price`, `max_price`) |
| `GET` | `/api/products/{id}/` | Product detail with variants & garment asset metadata |
| `GET` | `/api/products/{id}/variants/` | Size/color variants, SKU & stock |
| `GET` | `/api/categories/` | Active clothing categories |
| `POST` | `/api/auth/register/` | User registration & JWT issuance |
| `POST` | `/api/auth/login/` | JWT login |
| `GET` / `POST` | `/api/cart/`, `/api/cart/add/` | User & guest shopping cart management |
| `POST` | `/api/orders/` | Checkout order creation & stock decrement |
| `POST` | `/api/tryon/session/` | Persist virtual try-on session & body profile |

### FastAPI AI Service (`/ai/`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/ai/health/` | Active provider, generative AI readiness & GPU/OpenCL/CPU telemetry |
| `POST` | `/ai/body/analyze/` | Body proportion analysis, framing/lighting checks & height-calibrated profile |
| `GET` | `/ai/body/profile/{profile_id}` | Retrieve reusable session body profile |
| `POST` | `/ai/garment/process/` | OpenCV background removal, alpha crop & pose anchor extraction |
| `POST` | `/ai/tryon/` | Category-aware virtual try-on + identity/garment quality check + session cache |
| `WS` | `/ai/ws/tryon` | WebSocket try-on streaming endpoint |

---

## Automated Testing

```bash
# Django backend tests (5 tests)
cd backend && .venv\Scripts\python.exe manage.py test tests

# FastAPI AI service tests (5 tests)
cd ai_service && .venv\Scripts\pytest.exe -v

# Frontend unit & component tests (12 tests — Vitest + React Testing Library)
cd frontend && npm test

# Live end-to-end integration test across HTTPS Vite + Django + FastAPI
backend\.venv\Scripts\python.exe scripts\verify_e2e_live.py

# Playwright browser E2E suite
cd frontend && npm run test:e2e
```

---

## Security & Privacy
- Camera permission is requested **only after explicit user interaction** (`Start Live Camera`).
- Real-time MediaPipe pose tracking runs **locally in the browser**; live video is never recorded or stored.
- AI server try-on frames are captured only on explicit user trigger (`AI Mirror Try-On` / `3s Timer`).
- External AI provider keys (`FASHN_API_KEY`, `REPLICATE_API_TOKEN`, `EXTERNAL_VTON_API_KEY`) are kept strictly in server-side `.env` files and never exposed to the frontend.
