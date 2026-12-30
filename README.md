# Flipkart Clone

Full-stack e-commerce app with a React + Vite frontend (`frontend/`) and a Node.js + Express + MongoDB backend (`backend/`).

## Deployment

### 1. Backend

You can deploy `backend/` to **Vercel** (serverless) or **Render** (web service).

#### Option A: Vercel (Serverless)
- **Root Directory**: `backend`
- **Entrypoint**: `backend/api/index.js` (configured via `backend/vercel.json`, which also bundles `static/**` for seeded product images)
- **Required Environment Variables**:
  - `MONGO_URI` — MongoDB Atlas connection string
  - `JWT_SECRET` — Strong random secret
  - `CLOUDINARY_CLOUD_NAME` — Cloudinary cloud name
  - `CLOUDINARY_API_KEY` — Cloudinary API key
  - `CLOUDINARY_API_SECRET` — Cloudinary API secret
  - *(or set `CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>`)*
- **Optional Environment Variables**:
  - `CLIENT_URL` — Comma-separated allowed frontend origin(s) for CORS

#### Option B: Render
- Use the root `render.yaml` blueprint (or create a Web Service with Root Directory `backend`, Build Command `npm install`, Start Command `npm start`, Health Check Path `/api/health`).
- Configure the same environment variables listed above.

#### Health Check
- `GET /` — API status message
- `GET /api/health` — Reports `status`, `storage` (`cloudinary` vs `unconfigured`), and `mongoConfigured`

### 2. Frontend (Vercel)
- **Root Directory**: `frontend`
- SPA rewrites are configured in `frontend/vercel.json`.
- **Environment Variables**:
  - `VITE_API_BASE_URL` — Deployed backend origin (e.g. `https://your-backend.vercel.app` or `https://your-backend.onrender.com`)
  - `VITE_API_URL` — Deployed API base URL (e.g. `https://your-backend.vercel.app/api`)

### 3. Persistent Image Uploads
Product image uploads use Multer **memory storage** and stream directly to **Cloudinary** (no local disk writes in production).
In local development without Cloudinary credentials configured, uploads fall back to `backend/uploads/products/`.
In production (`VERCEL` or `NODE_ENV=production`), uploads fail with a clear 500 message if Cloudinary credentials are missing instead of writing to ephemeral disk storage.

## Local Development

```bash
# Backend
cd backend
cp .env.example .env
npm install
npm run dev

# Frontend (in another terminal)
cd frontend
cp .env.example .env
npm install
npm run dev
```
