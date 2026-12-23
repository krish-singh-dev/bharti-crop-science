# Production Deployment Guide — Bharti Crop Science

## Option 1: Render / Railway (Backend) + MongoDB Atlas + Vercel (Frontend) — Recommended

### Step 1: MongoDB Atlas
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and copy the connection string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/bharti_crop_science?retryWrites=true&w=majority`).
3. In **Network Access**, allow access from your Render/Railway outbound IPs (or `0.0.0.0/0` if using dynamic IPs).

### Step 2: Deploy Backend on Render (or Railway)
A `render.yaml` Blueprint is included at the repository root (`bharti-crop-science/render.yaml`).
1. Push the `bharti-crop-science` folder to a GitHub repository.
2. On **Render** → **New +** → **Web Service** (or **Blueprint**), connect your repo:
   - **Root Directory**: `backend`
   - **Build Command**: `npm ci --omit=dev`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Set these **Environment Variables** in Render/Railway:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your MongoDB Atlas connection string>`
   - `JWT_SECRET=<64-char random hex string>`
   - `CORS_ORIGIN=https://<your-vercel-app>.vercel.app` (update after deploying Vercel)
   - `COOKIE_SAME_SITE=none` (required for cross-domain HTTP-only cookies between Vercel & Render/Railway)
   - `COMPANY_TIMEZONE=Asia/Kolkata`
4. Once deployed, open the **Render Shell** (or run locally once pointing `MONGODB_URI` to Atlas) and seed the initial Admin:
   ```bash
   npm run seed
   ```
   (Set `SEED_ADMIN_EMP_ID`, `SEED_ADMIN_EMAIL`, and `SEED_ADMIN_PASSWORD` first if you want custom credentials.)

### Step 3: Deploy Frontend on Vercel
`frontend/vercel.json` is already configured for React Router SPA rewrites.
1. On **Vercel** → **Add New Project**, import the same GitHub repository:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
2. Add **Environment Variable**:
   - `VITE_API_URL=https://<your-render-backend>.onrender.com/api`
3. Deploy, copy your `https://<your-vercel-app>.vercel.app` URL, and set it as `CORS_ORIGIN` on Render/Railway.

---

## Option 2: Linux VPS (Nginx / Caddy + PM2)

1. Copy `backend/.env.production.example` to `backend/.env` and set `NODE_ENV=production`, `COOKIE_SAME_SITE=strict`, `JWT_SECRET`, `CORS_ORIGIN`, and `MONGODB_URI`.
2. Build & seed:
   ```bash
   cd backend && npm ci --omit=dev && npm run seed
   cd ../frontend && npm ci && npm run build
   ```
3. Run backend with PM2:
   ```bash
   pm2 start src/server.js --name bharti-crop-api
   pm2 save
   ```
4. Use `deploy/nginx.conf` or `deploy/Caddyfile` to serve `frontend/dist` and proxy `/api/` to `127.0.0.1:5001`.

---

## Backups & Restore
```bash
# Backup
mongodump --uri="$MONGODB_URI" --archive="/backups/bcs-$(date +%F).gz" --gzip

# Restore
mongorestore --uri="$RESTORE_TEST_URI" --archive="/backups/bcs-YYYY-MM-DD.gz" --gzip --drop
```
