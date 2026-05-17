# Team Task Manager

A professional, full-stack project and task management application built with Next.js, PostgreSQL, Prisma, and Tailwind CSS.

## Features

- **Authentication & RBAC:** Secure login/signup with role-based access control (Admin and Member).
- **Dashboard:** At-a-glance view of task statistics and project progress.
- **Project Management:** Admins can create and manage projects; members can view assigned projects.
- **Task Tracking:** Full task lifecycle management with assignment, due dates, priority, and status.
- **Project Pulse:** A unique dashboard module providing project health scores, workload balance, and at-risk task alerts.
- **Responsive Design:** Clean, modern UI that works across desktop and mobile.

- **Vercel Build Fixes:** Implemented strict typing for Prisma transactions and NextAuth session augmentation.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui.
- **Backend:** Next.js Route Handlers, NextAuth.js (Auth.js) v5.
- **Database:** PostgreSQL with Prisma ORM.

## Setup Instructions

### Prerequisites

- Node.js 18+
- PostgreSQL database (Local or Cloud like Railway)

### Installation

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd team-task-manager
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public"
   AUTH_SECRET="your-random-secret-key"
   ```

4. Initialize the database:
   ```bash
   npx prisma db push
   npx prisma db seed
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

## Database Schema

- **User:** Stores user profiles and roles.
- **Project:** Stores project details and overall health metadata.
- **ProjectMember:** Connects users to projects (Many-to-Many).
- **Task:** Stores task details, assignment, and status linked to projects.

## Project Pulse Section

The **Project Pulse** is the crown jewel of this application. It provides:
- **Health Score:** A dynamic percentage (0-100%) calculated based on completion rates and overdue/blocked task penalties.
- **Insights:** Automated feedback on project status (e.g., "Attention needed!", "On track").
- **Workload:** A visual breakdown of task distribution across team members to prevent burnout.
- **Alerts:** Immediate visibility of overdue and blocked tasks.

## Deployment on Railway

1. **Create a Project:** In Railway, create a new project.
2. **Add PostgreSQL:** Add a PostgreSQL service to your Railway project.
3. **Connect Github:** Connect your repository.
4. **Environment Variables:**
   - Railway will automatically provide `DATABASE_URL`.
   - Add `AUTH_SECRET` (generate a random string).
   - Add `NEXTAUTH_URL` (your Railway app URL).
5. **Build Commands:** Railway should detect the Next.js project. Ensure the build command includes `npx prisma generate`.

---

