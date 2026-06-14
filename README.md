# TaskMaster AI: Gamified Smart Productivity Tracker & Task Management System

TaskMaster AI is a gamified task management tool designed to keep users motivated. It models daily tasks as tactical game missions, tracking stats such as Streaks, Experience Points (XP), Coins, and Levels.

## Core Stack
- **Frontend**: Next.js 15 (App Router), React, Tailwind CSS, Framer Motion, Recharts, Lucide Icons.
- **Backend**: Node.js, Express, TypeScript, Prisma ORM.
- **Database**: SQLite (local development `dev.db`), PostgreSQL-ready.
- **AI Engine**: Local regex NLP parsing for voice-to-task translations and heuristic metrics analyzer.

---

## Folder Layout
- `backend/`: Express server, controller endpoints, database schema.
- `frontend/`: Next.js web interface client.

---

## Instructions to Run Locally

First, download and configure packages for the backend and frontend.

### 1. Launch the Backend API Server
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Setup database schema (SQLite):
   ```bash
   npx prisma db push
   ```
3. Start the Express server in development mode:
   ```bash
   npm run dev
   ```
   The backend API will run on `http://localhost:5001`.

### 2. Launch the Next.js Frontend
1. Navigate to the frontend folder:
   ```bash
   cd ../frontend
   ```
2. Start the next dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

## Evaluation Guidelines & Features
- **Landing Page Demo**: Click "GO" on any task on the landing page's interactive preview card to see immediate XP updates and level progress!
- **Auto-Admin Assignment**: The first user registering via the sign-up page gets assigned the `ADMIN` role. This allows immediate testing of the Admin Dashboard.
- **Quick-Login Options**: On the login page, you can click "Admin Mode" or "Warrior Mode" for single-click onboarding!
- **Voice-Task Parsing**: Open Task Manager (Missions page), click the microphone icon, say a command like `"Schedule meeting with team tomorrow at 2:00 PM category work priority high"`, and watch the system parse NLP parameters to pre-fill the form!
- **Deduction Engine**: Complete an In-Progress task after its deadline, and verify points deductions are active: `Points = Max(0, 100 - LateMinutes * 2)`.
