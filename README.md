# Antigravity Waitlist Hub

A production-ready, minimalist, and powerful waitlist management system for multiple indie projects. Centralize all your landing page signups into one beautiful dashboard.

## 🚀 Features

- **Multi-Project Support**: Manage multiple waitlists from a single dashboard.
- **Dynamic Quotas**: Set per-project rate limits (e.g., 3 signups/week for App A, 5/week for App B).
- **Custom Email Templates**: Tailor confirmation emails for each project with HTML support.
- **Instant Setup**: Direct API integration or simple JS snippets.
- **Premium UI**: Modern, dark-themed admin dashboard with real-time stats.
- **Non-Blocking**: Fast API responses with background email notifications.

## 🛠 Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL + Auth)
- **Emails**: [Resend](https://resend.com/)
- **Styling**: Tailwind CSS
- **Deployment**: Vercel

## 📦 Setup & Installation

### 1. Prerequisites
- Node.js 18+
- Supabase Account
- Resend API Key

### 2. Database Schema
Run the SQL script found in `supabase/schema.sql` in your Supabase SQL Editor. 
You also need a `project_settings` table:

```sql
CREATE TABLE project_settings (
  project TEXT PRIMARY KEY,
  email_from_name TEXT,
  email_subject TEXT,
  email_html TEXT,
  is_rate_limit_enabled BOOLEAN DEFAULT TRUE,
  rate_limit_max INTEGER DEFAULT 3,
  rate_limit_days INTEGER DEFAULT 7,
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

### 3. Environment Variables
Create a `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
RESEND_API_KEY=your_resend_api_key
ADMIN_PASSWORD=your_secure_admin_password
```

### 4. Running Locally
```bash
npm install
npm run dev
```

## 🔌 API Usage

To add a user to a waitlist:

```bash
curl -X POST https://your-hub.com/api/waitlist \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@gmail.com",
    "project": "my-cool-app",
    "source": "landing-page"
  }'
```

Refer to the **Setup Guide** in the Admin Dashboard for more details and code snippets.

## 📄 License
MIT
