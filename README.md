# Antigravity Waitlist Hub

Centralized waitlist & demo request management for indie projects. Built with Next.js, TailwindCSS, Supabase, and Resend.

## Quick Start

### 1. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Open the **SQL Editor** and run the contents of [`supabase/schema.sql`](./supabase/schema.sql)

### 2. Set up Resend

1. Create a free account at [resend.com](https://resend.com)
2. Get your API key from the dashboard

### 3. Configure environment

```bash
cp .env.example .env.local
```

Fill in your credentials:

| Variable | Description |
|---|---|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_KEY` | Supabase anon or service-role key |
| `RESEND_API_KEY` | Resend API key |
| `ADMIN_PASSWORD` | Password for admin dashboard |
| `ADMIN_NOTIFICATION_EMAIL` | *(optional)* Email to receive admin notifications |

### 4. Install & run

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push to GitHub
2. Import in [vercel.com](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy

## Routes

| Route | Description |
|---|---|
| `/` | Landing page with waitlist form |
| `/admin/login` | Admin login |
| `/admin` | Dashboard overview |
| `/admin/entries` | All entries (filter, search, CSV export) |
| `/admin/snippet` | Embeddable HTML/JS snippet |

## API

### `POST /api/waitlist`

```json
{
  "email": "user@example.com",
  "project": "ABC",
  "source": "landing-page"
}
```

**Responses:**
- `200` — Success
- `400` — Validation error
- `429` — Rate limit (max 3 per email per 7 days)

## Tech Stack

- **Next.js 15** (App Router, TypeScript)
- **TailwindCSS 4**
- **Supabase** (PostgreSQL)
- **Resend** (Transactional email)
- **Vercel** (Hosting)
