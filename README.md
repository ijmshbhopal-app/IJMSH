# Indian Journal of Multidisciplinary Science & Humanities (IJMSH)

A monthly, online, open-access scholarly journal published from Bhopal, Madhya Pradesh. Built with Next.js (App Router, static export), Tailwind CSS v4, Radix UI, Framer Motion, and Cloudflare Workers + D1 + Turnstile.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router, `output: "export"`), TypeScript (strict), Tailwind CSS v4, Radix Dialog/Slot, Lucide Icons, Framer Motion (`prefers-reduced-motion` aware), `next-themes`, `react-hook-form` + `zod`
- **Fonts (`next/font/google`):** Playfair Display, Source Serif 4, Inter, Noto Sans Devanagari (`lang="hi"`)
- **Backend (Cloudflare Workers in `src/worker.ts` & `/functions`):**
  - `GET /api/articles` & `POST /api/articles` — Lists approved submitted articles filtered by `issue` / `volume`, and accepts multipart manuscript PDF submissions with Turnstile verification, rate limiting, Zod validation, and `%PDF-` magic-byte verification
  - `GET /api/articles/[id]/pdf` — Streams approved article PDFs from chunked D1 storage (`inline` preview or `?download=1` attachment) and increments D1 `download_count`
  - `GET /api/admin/articles`, `PATCH/DELETE /api/admin/articles/[id]`, `GET /api/admin/articles/[id]/preview` — Moderation endpoints protected by `Bearer ADMIN_TOKEN` (constant-time verification), allowing editors to assign/confirm the target Volume & Issue before approving
  - `POST /api/contact` — Turnstile-protected contact form persisted to D1
- **Storage:** Cloudflare D1 (`DB` binding, storing article metadata and 512 KB chunked PDF blobs)

---

## Local Development

### 1. Install dependencies
```bash
npm install
```

### 2. Run UI-only dev server
```bash
npm run dev
```
Open `http://localhost:3000`. Note that `/api/*` endpoints require Cloudflare Wrangler (step 3).

### 3. Build static export & run full-stack locally with D1
```bash
# Apply D1 schema locally
npx wrangler d1 migrations apply ijmsh-db --local

# Build static Next.js output into ./out
npm run build

# Create .dev.vars for local secrets (never commit this file)
# TURNSTILE_SECRET=1x0000000000000000000000000000000AA
# ADMIN_USERNAME=admin
# ADMIN_PASSWORD=change-this-password
# ADMIN_SESSION_SECRET=local-dev-session-secret
# IP_HASH_SALT=local-dev-salt
# ENVIRONMENT=development

# Start Cloudflare Workers dev server with static assets and local D1 binding
npx wrangler dev
```

---

## Testing & Quality Checks

```bash
npm run typecheck
npm run lint
npm test        # Vitest unit tests (validation, sanitization, %PDF- magic bytes)
npm run test:e2e # Playwright submit-article smoke test (mocked /api/articles)
```

---

## Cloudflare Workers Deployment Guide

### Step 1: Create D1 Database & Run Migrations
```bash
npx wrangler d1 create ijmsh-db
```
Copy the printed `database_id` into `wrangler.toml` under `[[d1_databases]]` (`database_id = "..."`), then apply the schema migrations (`0001_init.sql` and `0002_pdf_chunks.sql`):
```bash
npx wrangler d1 migrations apply ijmsh-db --remote
```

### Step 2: Add Cloudflare Turnstile Keys & Environment Variables
1. In Cloudflare Dashboard → **Turnstile** → **Add widget**, add your domain (e.g., `ijmsh.org` and `*.workers.dev`).
2. Set build/environment variables in Cloudflare Workers:
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY=<your-site-key>`
   - `NEXT_PUBLIC_SITE_URL=https://ijmsh.org`
   - `NODE_VERSION=20`

### Step 3: Set Encrypted Secrets
Never commit secrets to Git or `wrangler.toml`:
```bash
npx wrangler secret put TURNSTILE_SECRET
npx wrangler secret put ADMIN_USERNAME
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put ADMIN_SESSION_SECRET
npx wrangler secret put IP_HASH_SALT
```

### Step 4: Connect GitHub Repository & Build Settings (Workers Builds)
- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
- Confirm **D1 (`DB`)** and **Assets (`ASSETS`)** bindings in **wrangler.toml** / Worker Settings.

### Security Upgrade Recommendation for `/admin/`
For production, place **Cloudflare Access** in front of `/admin/*` and `/api/admin/*` in addition to the Bearer `ADMIN_TOKEN`.
