# Deployment Guide — Inventory & Order Management System

This guide covers three backend options (Render, Railway, Fly.io) and two
frontend options (Vercel, Netlify). Pick one of each.

---

## Prerequisites

- GitHub account with your project pushed to a repo
- Accounts on your chosen platforms (all have free tiers)

---

## PART 1 — Backend Deployment

---

### Option A: Render (Recommended — easiest setup)

**Why Render:** Blueprint file (`render.yaml`) auto-provisions the backend
service *and* a managed Postgres database in one click.

#### Steps

1. **Push your code** to GitHub (repo root = `inventory-system/`).

2. **Create a Render account** at https://render.com and connect GitHub.

3. **New Blueprint:**
   - Dashboard → *New* → *Blueprint*
   - Select your repository
   - Render detects `render.yaml` and previews: one Web Service + one PostgreSQL

4. **Set the one manual env var** before applying:
   - `ALLOWED_ORIGINS` → your future Vercel/Netlify URL (you can update this
     after deploying the frontend; for now use `*` temporarily)

5. Click **Apply** — Render will:
   - Provision a PostgreSQL 15 instance
   - Inject `DATABASE_URL` automatically
   - Build with `pip install -r requirements.txt`
   - Run `alembic upgrade head` then start Uvicorn

6. Note your backend URL: `https://inventory-backend.onrender.com`

7. **Update ALLOWED_ORIGINS** after your frontend is live:
   - Service → Environment → `ALLOWED_ORIGINS` → `https://your-app.vercel.app`
   - Click *Save Changes* → Render redeploys automatically

> ⚠️ Free tier spins down after 15 minutes of inactivity. First request after
> sleep takes ~30 s. Upgrade to Starter ($7/mo) for always-on.

---

### Option B: Railway

**Why Railway:** Excellent DX, $5/mo hobby plan, Postgres one-click add-on.

#### Steps

1. **Install Railway CLI:**
   ```bash
   npm install -g @railway/cli
   railway login
   ```

2. **Create a new project:**
   ```bash
   cd backend
   railway init          # creates a new Railway project
   ```

3. **Add PostgreSQL:**
   - Railway Dashboard → your project → *+ New* → *Database* → *PostgreSQL*
   - Railway auto-injects `DATABASE_URL` as an env var into your service

4. **Set environment variables** in Railway Dashboard → Variables:
   ```
   ENVIRONMENT    = production
   SECRET_KEY     = <generate: python -c "import secrets; print(secrets.token_hex(32))">
   ALLOWED_ORIGINS = https://your-app.vercel.app
   ```

5. **Deploy:**
   ```bash
   railway up           # deploys from /backend using railway.toml
   ```

6. **Get your URL:**
   ```bash
   railway domain       # Railway assigns a subdomain
   ```

---

### Option C: Fly.io

**Why Fly.io:** Best global edge performance; runs containers natively;
Mumbai region available.

#### Steps

1. **Install Fly CLI:**
   ```bash
   curl -L https://fly.io/install.sh | sh
   fly auth login
   ```

2. **Provision app + Postgres** (from `/backend`):
   ```bash
   cd backend

   # Create the app (fly.toml already exists)
   fly launch --no-deploy --name inventory-backend

   # Create managed Postgres cluster
   fly postgres create --name inventory-db --region sin

   # Attach DB (auto-sets DATABASE_URL secret)
   fly postgres attach inventory-db
   ```

3. **Set remaining secrets:**
   ```bash
   fly secrets set \
     ENVIRONMENT=production \
     SECRET_KEY=$(python -c "import secrets; print(secrets.token_hex(32))") \
     ALLOWED_ORIGINS=https://your-app.vercel.app
   ```

4. **Deploy:**
   ```bash
   fly deploy
   ```

5. **Check logs:**
   ```bash
   fly logs
   ```

6. Your URL: `https://inventory-backend.fly.dev`

---

## PART 2 — Frontend Deployment

---

### Option A: Vercel (Recommended — best DX for Vite/React)

#### Steps

1. **Install Vercel CLI** (optional but useful):
   ```bash
   npm install -g vercel
   ```

2. **Connect repo in Vercel Dashboard:**
   - https://vercel.com → *Add New Project* → Import your GitHub repo
   - **Set Root Directory to `frontend`** ← critical

3. **Configure build settings** (Vercel usually auto-detects Vite):
   | Setting | Value |
   |---|---|
   | Framework Preset | Vite |
   | Root Directory | `frontend` |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |
   | Install Command | `npm ci` |

4. **Set environment variable:**
   | Key | Value |
   |---|---|
   | `VITE_API_URL` | `https://inventory-backend.onrender.com` |

   > ⚠️ Must start with `VITE_` to be exposed to the browser bundle.

5. Click **Deploy** → Vercel builds and gives you `https://inventory-os.vercel.app`

6. **Update backend ALLOWED_ORIGINS** to include this URL.

#### CLI deploy (alternative):
```bash
cd frontend
vercel --prod
# Follow prompts; set VITE_API_URL when asked
```

---

### Option B: Netlify

#### Steps

1. **Netlify Dashboard** → *Add new site* → *Import an existing project*
   → Connect GitHub → select your repo

2. **Configure build settings:**
   | Setting | Value |
   |---|---|
   | Base directory | `frontend` |
   | Build command | `npm run build` |
   | Publish directory | `frontend/dist` |

3. **Set environment variable:**
   - Site Settings → Environment Variables → Add:
   - `VITE_API_URL` = `https://inventory-backend.onrender.com`

4. Click **Deploy site** → Netlify builds → `https://inventory-os.netlify.app`

5. `netlify.toml` already handles SPA routing (`/* → /index.html`) so React
   Router deep links work correctly.

#### CLI deploy (alternative):
```bash
npm install -g netlify-cli
cd frontend
netlify deploy --prod --dir dist
```

---

## PART 3 — Post-Deployment Checklist

### 🔐 Security

- [ ] `SECRET_KEY` is a long random string (never the default)
- [ ] `ALLOWED_ORIGINS` is set to the exact frontend URL (not `*`)
- [ ] Postgres password is strong and not reused
- [ ] `ENVIRONMENT=production` is set (disables debug modes)
- [ ] HTTPS is enforced on both frontend and backend (all platforms above do this automatically)

### ✅ Functional Verification

Run these checks after deploying:

```bash
# 1. Health check
curl https://your-backend.onrender.com/health
# Expected: {"status":"ok","environment":"production"}

# 2. API docs accessible
open https://your-backend.onrender.com/docs

# 3. Create a test product
curl -X POST https://your-backend.onrender.com/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Widget","sku":"TST-001","price":9.99,"quantity":50}'

# 4. Dashboard stats
curl https://your-backend.onrender.com/dashboard/stats

# 5. Frontend loads and can reach backend
open https://your-app.vercel.app
```

### 🗄️ Database

- [ ] Migrations ran successfully (check backend logs for `alembic upgrade head`)
- [ ] All 4 tables exist: `products`, `customers`, `orders`, `order_items`
- [ ] Postgres backups enabled (Render/Railway/Fly all offer this on paid plans)

### 📊 Monitoring (optional upgrades)

| Tool | Purpose | Free tier |
|---|---|---|
| Render Logs | Backend stdout/stderr | Yes |
| UptimeRobot | Ping health endpoint every 5 min | Yes |
| Sentry | Error tracking with stack traces | Yes (5k events/mo) |
| PgAdmin / TablePlus | Visual DB browser | Desktop app |

---

## PART 4 — Environment Variable Reference

### Backend (all platforms)

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | `postgresql://user:pass@host:5432/db` — auto-set when you attach a DB |
| `SECRET_KEY` | ✅ | Long random string. Generate: `python -c "import secrets; print(secrets.token_hex(32))"` |
| `ENVIRONMENT` | ✅ | Set to `production` |
| `ALLOWED_ORIGINS` | ✅ | Comma-separated: `https://your-app.vercel.app` |

### Frontend (Vercel / Netlify)

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | ✅ | Full backend URL: `https://inventory-backend.onrender.com` |

---

## PART 5 — Custom Domain (optional)

### Vercel
1. Project → Settings → Domains → Add domain
2. Add a `CNAME` record at your DNS provider pointing to `cname.vercel-dns.com`

### Backend (Render/Fly)
1. Service → Settings → Custom Domains → Add
2. Add a `CNAME` → your platform's target (shown in their UI)
3. Update `ALLOWED_ORIGINS` with the new custom domain

---

## Quick Reference — Platform Comparison

| Feature | Render | Railway | Fly.io |
|---|---|---|---|
| Free Postgres | ✅ 1 GB | ✅ 1 GB | ✅ (shared) |
| Auto-deploy from Git | ✅ | ✅ | ✅ (via CI) |
| IaC config file | `render.yaml` | `railway.toml` | `fly.toml` |
| Mumbai/Asia region | Singapore | US only | bom (Mumbai) |
| Sleep on free tier | Yes (15 min) | No (with credits) | No |
| Always-on paid | $7/mo | $5/mo Hobby | ~$2/mo |
