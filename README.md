# EPIC AI STUDIO — Free AI Video & Photo Creation Platform

A free, zero-login, mobile-first AI creative platform built with **Next.js (App Router)**, **React**, **Tailwind CSS**, and **PostgreSQL (Drizzle ORM)**.

## Why Did a `*.e2b.app` Link Show `403 FORBIDDEN`?

Links ending in `*.e2b.app` are **temporary development sandbox preview URLs**. They automatically pause/expire after a build session and cannot be resumed from an external mobile Chrome browser (`403 FORBIDDEN — UNABLE TO RESUME SANDBOX`).

To open and install **EPIC AI STUDIO** permanently on Android or iPhone without any `403` error, **publish/deploy the app to a permanent HTTPS host** (for example **Vercel**, **Render**, or **Railway**) using the steps below.

---

## Option 1: Free Permanent Hosting (Vercel + Neon PostgreSQL)

1. Create a free PostgreSQL database at [neon.tech](https://neon.tech) and copy its `DATABASE_URL`.
2. Push this project folder to a GitHub repository.
3. Import the repository at [vercel.com](https://vercel.com) (free Hobby tier).
4. In **Project Settings → Environment Variables**, add:
   - `DATABASE_URL` (required)
   - Optional AI API keys (server-only): `GROQ_API_KEY`, `OPENAI_API_KEY`, `FAL_KEY`, `REPLICATE_API_TOKEN`, `ELEVENLABS_API_KEY`
5. Click **Deploy**.
6. Push the database schema once from your terminal:
   ```bash
   DATABASE_URL="YOUR_NEON_DATABASE_URL" npx drizzle-kit push --force
   ```
7. Open your permanent `https://your-project.vercel.app` link in:
   - **Android Chrome**: tap **`⋮` → Install App**
   - **iPhone Safari**: tap **Share (`↑`) → Add to Home Screen**

---

## Option 2: Run Locally (Windows / macOS / Linux)

```bash
npm install
# Create .env with DATABASE_URL (see /api/download/env-template or /install)
npx drizzle-kit push --force
npm run build
npm run start
```

Open `http://localhost:3000`.

---

## Option 3: Docker (Includes PostgreSQL 16 + FFmpeg)

From `/install`, download `Dockerfile` and `docker-compose.yml` into the project root, then run:

```bash
docker compose up --build
```

---

## Offline Mobile Edition

When running locally or inside a live preview session, `/api/download/mobile-html` downloads a self-contained single-file `EPIC-AI-STUDIO-Mobile-Offline.html` that works directly inside phone browsers with zero backend required.
