# Installation Guide — School Management System

This guide covers setting up, configuring, and running the **School Management System** locally or in production, including database configuration, logo customization, and default login credentials.

---

## 1. Prerequisites

- **Node.js**: `v20.x` or later
- **Package Manager**: `npm` (or `bun`)
- **Supabase Project** (optional for live PostgreSQL & Supabase Auth; the app works out-of-the-box with persisted local storage and API routes)

---

## 2. Clone & Install Dependencies

```bash
# Install project dependencies
npm install
```

---

## 3. Environment Configuration

Copy `.env.example` to `.env.local` in the project root:

```bash
cp .env.example .env.local
```

Update `.env.local` (or **Vercel → Project Settings → Environment Variables**) with your environment values:

```env
# Server-side Supabase connection (from Supabase -> Project Settings -> API Keys)
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SECRET_KEY="sb_secret_..."
# Or legacy service role key:
# SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role-key"

# Server-side Gemini AI key (do not prefix with NEXT_PUBLIC_)
GEMINI_API_KEY="your_gemini_api_key"

# Application base URL
APP_URL="http://localhost:3000"
```

---

## 4. Database Setup (Supabase PostgreSQL + Vercel)

To link your hosted **Vercel** deployment to your **Supabase** database:

1. Open your **Supabase Dashboard → SQL Editor**.
2. Copy and run the full script from [`supabase/schema.sql`](./supabase/schema.sql) — this creates `school_app_state` along with all relational school tables (`profiles`, `classes`, `subjects`, `class_subjects`, `staff`, `students`, `guardians`, `student_guardians`, `enrollments`, `attendance`, `assessments`, `assessment_results`, `course_results`, `published_results`, `fee_types`, `invoices`, `invoice_items`, `payments`, `timetable_lessons`, `announcements`, `school_branding`) with Row Level Security enabled.
3. In **Supabase → Project Settings → API Keys**, copy your **Project URL** and **Secret key** (`sb_secret_...` or legacy `service_role`).
4. In **Vercel → Your Project → Settings → Environment Variables**, add:
   - `SUPABASE_URL` = your Supabase Project URL
   - `SUPABASE_SECRET_KEY` = your Supabase `sb_secret_...` key (or `SUPABASE_SERVICE_ROLE_KEY`; server-only, never expose with `NEXT_PUBLIC_`)
5. Trigger a **Redeploy** on Vercel.
6. Log in as Administrator and open **Settings → Supabase Database → Test Connection** to verify live database sync.

> **Note**: Without `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`) set, the app automatically falls back to local storage so previews continue working offline.

---

## 5. Run the Application

### Development Server
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

### Production Build & Start
```bash
npm run build
npm run start
```

### Linting
```bash
npm run lint
```

---

## 6. Default Login Credentials

Sign in on the landing/login page using **Username or Email** and **Password**.

| Role | Name | Email / Username | Role Shortcut | Password |
| :--- | :--- | :--- | :--- | :--- |
| **System Administrator** | Administrator | `admin@school.edu.zm` | `admin` | `password123` |
| **Headteacher** | Dr. Mwanza | `headteacher@school.edu.zm` | `headteacher` | `password123` |
| **Deputy Headteacher** | Mrs. Tembo | `deputy@school.edu.zm` | `deputy_headteacher` | `password123` |
| **Registrar** | Mr. Lungu | `registrar@school.edu.zm` | `registrar` | `password123` |
| **Bursar** | Mr. Mulenga | `mulenga@school.edu.zm` | `bursar` | `password123` |
| **Teacher** | Mr. Chisala | `chisala@school.edu.zm` | `teacher` | `password123` |
| **Class Teacher** | Mrs. Mwale | `mwale@school.edu.zm` | `class_teacher` | `password123` |
| **Librarian** | Ms. Kunda | `librarian@school.edu.zm` | `librarian` | `password123` |
| **Student** | John Banda | `john.banda@student.school.edu.zm` | `student` | `password123` |
| **Student** | Mary Phiri | `mary.phiri@student.school.edu.zm` | `—` | `password123` |
| **Parent / Guardian** | Banda Senior | `banda.sr@gmail.com` | `parent` | `password123` |

### Creating New Users & Sharing Credentials
1. Log in as **Administrator** (`admin@school.edu.zm` / `password123`).
2. Open **Users** in the left sidebar.
3. Click **Add New User**, fill in the user details, and assign their role.
4. The system automatically generates a temporary password (e.g., `DM-XXXX-XXXX`) and allows you to **View Credentials**, **Copy**, or share directly via **Email** or **WhatsApp**.

---

## 7. Replacing the School Logo & Branding

1. Log in as **Administrator**.
2. Navigate to **Settings → School Logo & Branding**.
3. Upload a custom image file or paste an image URL, and customize the system title if desired.
4. Click **Save Branding & Logo** — the new logo updates across the login page, footer, and navigation sidebar.

---

## 8. Deploying to Netlify

The repository includes `netlify.toml` preconfigured for Next.js (`@netlify/plugin-nextjs`) so the landing/login page loads first at `/`.

1. Connect your repository to **Netlify** (or deploy via `netlify deploy --build`).
2. Confirm build settings match `netlify.toml`:
   - **Build command**: `npm run build`
   - **Publish directory**: `.next`
3. If updating an existing Netlify site, trigger **Deploys → Trigger deploy → Clear cache and deploy site** so the latest landing/login entry page is served.

