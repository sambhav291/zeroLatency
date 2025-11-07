# Deployment Guide - TeleCare Platform

This guide covers deploying the **frontend** (Next.js) to Vercel and the **backend** (Express API) to Render or Heroku.

---

## Prerequisites

- GitHub account with the repo pushed
- Vercel account (free tier)
- Render or Heroku account (free tier)
- PostgreSQL database (Supabase recommended for free managed Postgres)

---

## Part 1: Deploy Backend (Render)

### Step 1: Prepare Backend for Deployment

1. Ensure `backend/package.json` has a `build` and `start` script:
   ```json
   {
     "scripts": {
       "build": "tsc",
       "start": "node dist/server.js",
       "dev": "ts-node-dev --respawn src/server.ts"
     }
   }
   ```

2. Create `backend/Dockerfile` (optional, for Docker-based deployment):
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm install --production
   COPY . .
   RUN npx prisma generate
   RUN npm run build
   EXPOSE 5000
   CMD ["npm", "start"]
   ```

### Step 2: Create PostgreSQL Database on Supabase

1. Go to [Supabase](https://supabase.com) and create a new project
2. Copy the **PostgreSQL connection string** (Settings → Database → Connection String → URI)
3. Example: `postgresql://postgres:password@db.xxxxx.supabase.co:5432/postgres`

### Step 3: Deploy to Render

1. Go to [Render](https://render.com) and sign in
2. Click **New → Web Service**
3. Connect your GitHub repo
4. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npx prisma generate && npm run build`
   - **Start Command**: `npm start`
5. Add Environment Variables:
   - `DATABASE_URL` = `<your-supabase-connection-string>`
   - `JWT_SECRET` = `your-secret-key-here`
   - `DAILY_API_KEY` = `<daily-api-key>` (get from Daily.co)
   - `RAZORPAY_KEY_ID` = `rzp_test_xxxxx`
   - `RAZORPAY_KEY_SECRET` = `your-secret`
   - `NODE_ENV` = `production`
6. Click **Create Web Service**
7. Wait for build to complete (~3–5 minutes)
8. Copy the backend URL: `https://telecare-backend.onrender.com`

### Step 4: Run Prisma Migrations on Render

After first deploy:
1. Go to your Render service → **Shell** tab
2. Run:
   ```bash
   npx prisma migrate deploy
   ```

---

## Part 2: Deploy Frontend (Vercel)

### Step 1: Prepare Frontend

1. Ensure `frontend/next.config.js` allows API calls:
   ```js
   /** @type {import('next').NextConfig} */
   const nextConfig = {
     reactStrictMode: true,
   }
   module.exports = nextConfig
   ```

2. Create `frontend/.env.local` locally (do NOT commit):
   ```
   NEXT_PUBLIC_API_BASE=https://telecare-backend.onrender.com/api
   ```

### Step 2: Deploy to Vercel

1. Go to [Vercel](https://vercel.com) and sign in
2. Click **Add New → Project**
3. Import your GitHub repo
4. Configure:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)
5. Add Environment Variable:
   - `NEXT_PUBLIC_API_BASE` = `https://telecare-backend.onrender.com/api`
6. Click **Deploy**
7. Wait for build (~2 minutes)
8. Copy the frontend URL: `https://telecare-project.vercel.app`

---

## Part 3: Update CORS on Backend

In `backend/src/app.ts`, ensure CORS allows your Vercel domain:

```typescript
import cors from 'cors';

app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://telecare-project.vercel.app'
  ],
  credentials: true
}));
```

Redeploy backend after this change.

---

## Part 4: Verify Deployment

### Test Backend API
Open: `https://telecare-backend.onrender.com/api/health`  
Expected: `{ "status": "ok" }`

### Test Frontend
Open: `https://telecare-project.vercel.app`  
Expected: Landing page loads, can navigate to login

### Test Full Flow
1. Sign up → Login
2. Browse doctors
3. Book appointment
4. Pay (test mode)
5. Join consultation (video loads)

---

## Alternative: Deploy Backend to Heroku

### Step 1: Install Heroku CLI
```powershell
# Download from https://devcenter.heroku.com/articles/heroku-cli
```

### Step 2: Login and Create App
```bash
heroku login
cd backend
heroku create telecare-backend
```

### Step 3: Add PostgreSQL Add-on
```bash
heroku addons:create heroku-postgresql:essential-0
```

### Step 4: Set Environment Variables
```bash
heroku config:set JWT_SECRET=your-secret
heroku config:set DAILY_API_KEY=your-key
heroku config:set RAZORPAY_KEY_ID=rzp_test_xxx
heroku config:set RAZORPAY_KEY_SECRET=your-secret
```

### Step 5: Create Procfile
Create `backend/Procfile`:
```
web: npm start
release: npx prisma migrate deploy
```

### Step 6: Deploy
```bash
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

---

## Part 5: Custom Domain (Optional)

### For Vercel (Frontend)
1. Go to Project Settings → Domains
2. Add your custom domain
3. Update DNS records (A/CNAME)

### For Render (Backend)
1. Go to Service Settings → Custom Domains
2. Add domain and update DNS

---

## Troubleshooting

### Backend not connecting to database
- Check `DATABASE_URL` is correct
- Run `npx prisma migrate deploy` in Render shell
- Check Render logs for errors

### Frontend API calls fail (CORS)
- Verify `NEXT_PUBLIC_API_BASE` is set correctly
- Check backend CORS config allows frontend domain
- Clear browser cache

### Video not loading
- Verify `DAILY_API_KEY` is set on backend
- Check Daily.co dashboard for room creation
- Inspect browser console for errors

### Build fails on Vercel
- Check all dependencies in `frontend/package.json`
- Verify TypeScript has no errors: `npm run build` locally
- Check Vercel build logs

---

## Post-Deployment Checklist

- [ ] Backend health endpoint responds
- [ ] Frontend loads and pages navigate
- [ ] User can sign up and login
- [ ] Appointments can be created
- [ ] Payment flow works (test mode)
- [ ] Video room loads (Daily.co)
- [ ] Database persists data
- [ ] CORS configured correctly
- [ ] Environment variables set
- [ ] README updated with live URLs

---

## Monitoring & Logs

### Render
- View logs: Service Dashboard → Logs tab
- Metrics: CPU, Memory usage shown in dashboard

### Vercel
- View logs: Project → Deployments → Click deployment → Function logs
- Analytics: Available in project settings

### Database (Supabase)
- Table editor: Supabase Dashboard → Table Editor
- Query logs: SQL Editor

---

## Cost Estimate (Free Tier)

| Service | Plan | Cost |
|---------|------|------|
| Vercel | Hobby | Free |
| Render | Free | $0 (750 hrs/month) |
| Supabase | Free | $0 (500MB storage) |
| Daily.co | Free | $0 (10K mins/month) |
| **Total** | | **$0** |

For production, upgrade to:
- Render: $7/month (Starter)
- Supabase: $25/month (Pro)
- Daily.co: Pay-as-you-go

---

## Security Hardening (Production)

- [ ] Use strong `JWT_SECRET` (32+ chars)
- [ ] Enable HTTPS only
- [ ] Set secure cookie flags
- [ ] Rate limit API endpoints
- [ ] Validate all inputs
- [ ] Use environment-specific configs
- [ ] Enable database SSL
- [ ] Rotate API keys regularly

---

## CI/CD (Optional)

Add GitHub Actions workflow `.github/workflows/deploy.yml`:

```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        run: vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
```

---

**Deployment complete! 🚀**

Update README.md with your live URLs and share the links.
