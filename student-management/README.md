# MNB School Management System

A complete school management system with **Neon** (PostgreSQL) and **Clerk** authentication.

## Setup

### 1. Create a Neon database

1. Go to [neon.tech](https://neon.tech) and create a project
2. Copy the connection string (use the **pooled** connection for `DATABASE_URL`)

### 2. Create a Clerk application

1. Go to [dashboard.clerk.com](https://dashboard.clerk.com) and create an application
2. Copy your **Publishable key** and **Secret key**

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and add:

```
# Neon - use your connection string from the Neon dashboard
DATABASE_URL="postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require"

# Clerk - from dashboard.clerk.com
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
```

### 4. Set up the database

```bash
npm install
npx prisma db push
npm run db:seed
```

### 5. Assign user roles (Clerk)

User roles control which modules each user can access. In the [Clerk Dashboard](https://dashboard.clerk.com):

1. Go to **Users** → select a user → **Metadata**
2. Add **Public metadata** → `{ "role": "admin" }`

Allowed roles: `admin` | `teacher` | `parent` | `finance`. Default is `parent`.

### 6. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up or sign in with Clerk.

## Modules

- **Administration** – Classes, subjects, users
- **Students** – Registration, directory, CRUD
- **Finance** – Fees, payments
- **Teacher** – Classes, performance
- **Parent** – View child progress
- **Examinations** – Exam schedules, marks
- **Reports** – Analytics
- **Timetable** – Class schedules

## Tech Stack

- Next.js 14, TypeScript, Tailwind CSS
- **Neon** – Serverless PostgreSQL
- **Clerk** – Authentication
- Prisma ORM
- Lucide React
