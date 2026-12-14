# School Management System

A role-based **School Management System** built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**, designed for a secondary school in Zambia and modeled on a 20-table Supabase PostgreSQL schema.

---

## Key Features

- **Landing & Login Portal**: Clean login screen (`Welcome to School Management System`) with a replaceable school logo, password visibility toggle, inline validation, and quick demo portal access.
- **Role-Based Access Control (RBAC)**: Supports 10 distinct roles with isolated sidebar menus, dashboards, and permissions:
  - **System Administrator**: Full system access, account creation, password generation, credential sharing (Email / WhatsApp), branding/logo replacement, and Supabase/AI settings.
  - **Headteacher & Deputy Headteacher**: School-wide analytics, attendance, examination results, staff oversight, and announcements.
  - **Registrar**: Student admissions, biodata, and enrollments.
  - **Bursar**: Fee structures, invoicing, ZMW payment tracking, and financial reports.
  - **Teacher & Class Teacher**: Class lists, daily attendance registers, and examination marks.
  - **Librarian**: Library resource role support.
  - **Student & Parent / Guardian**: Restricted exclusively to **My Results**, **Bio Data**, **My Finances**, **My Registration**, and **Announcements** (no access to admin modules).
- **Analytics Dashboard**: Compact KPI cards paired with **Bar Charts** (Term Attendance & Performance), **Pie/Donut Charts** (Stream Enrollment Breakdown), and **Histograms** (Score Frequency Distribution).
- **Admin Account Switching**: Only an authenticated **Administrator** can switch between user accounts in the top bar to preview/manage portals; non-admin users are locked to their own account.

---

## Login Credentials

Use any of the accounts below on the login screen (either the **Email** or **Role Shortcut** works as the username):

| Role | Full Name | Email | Username Shortcut | Password |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Administrator | `admin@school.edu.zm` | `admin` | `password123` |
| **Headteacher** | Dr. Mwanza | `headteacher@school.edu.zm` | `headteacher` | `password123` |
| **Deputy Headteacher** | Mrs. Tembo | `deputy@school.edu.zm` | `deputy_headteacher` | `password123` |
| **Registrar** | Mr. Lungu | `registrar@school.edu.zm` | `registrar` | `password123` |
| **Bursar** | Mr. Mulenga | `mulenga@school.edu.zm` | `bursar` | `password123` |
| **Teacher** | Mr. Chisala | `chisala@school.edu.zm` | `teacher` | `password123` |
| **Class Teacher** | Mrs. Mwale | `mwale@school.edu.zm` | `class_teacher` | `password123` |
| **Librarian** | Ms. Kunda | `librarian@school.edu.zm` | `librarian` | `password123` |
| **Student** | John Banda | `john.banda@student.school.edu.zm` | `student` | `password123` |
| **Parent** | Banda Senior | `banda.sr@gmail.com` | `parent` | `password123` |

> **Tip**: On the login page, click **Quick Portal Accounts** at the bottom of the card to autofill any role in one click.

---

## Project Structure

```text
├── app/
│   ├── api/school/route.ts       # REST API endpoint for CRUD operations
│   ├── globals.css               # Tailwind CSS v4 styles
│   ├── layout.tsx                # Root metadata & HTML layout
│   └── page.tsx                  # Main application shell & RBAC routing
├── components/
│   ├── SchoolLogo.tsx            # Replaceable school logo component
│   ├── Sidebar.tsx               # Fixed role-filtered navigation sidebar
│   ├── TopNavbar.tsx             # Top search, notifications & admin switcher
│   └── modules/
│       ├── AdminDashboardModule.tsx  # KPIs + Bar, Pie & Histogram charts
│       ├── AnnouncementsModule.tsx   # School notices
│       ├── AttendanceModule.tsx      # Daily attendance register
│       ├── BioDataView.tsx           # Student/Parent biodata view
│       ├── ExamsModule.tsx           # Exam scores & report cards
│       ├── FeesModule.tsx            # Fee ledger & student finance view
│       ├── LoginModule.tsx           # Landing / login screen
│       ├── RegistrationView.tsx      # Student enrollment status
│       ├── ReportsModule.tsx         # Exportable reports center
│       ├── ResultsModule.tsx         # Student results breakdown
│       ├── SettingsModule.tsx        # Logo branding, Supabase & Gemini AI config
│       ├── StaffManagementModule.tsx # Staff directory
│       ├── StudentManagementModule.tsx # Student admissions & directory
│       └── UserManagementModule.tsx  # Admin user creation & password sharing
└── lib/
    └── db.ts                     # TypeScript schema & seeded local store
```

---

## Quick Start

See [INSTALLATION.md](./INSTALLATION.md) for full setup instructions.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.
