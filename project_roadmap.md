# Momentum - Minimalist Habit Tracker Roadmap

A comprehensive checklist and roadmap for building **Momentum**, a minimalist black-and-white MERN stack habit tracker focused on daily consistency and visual progress tracking.

---

## 1. Database & Infrastructure
- [x] Set up environment variables configuration (`dotenv`).
- [x] Establish MongoDB connection handshake via Mongoose (`config/db.js`).
- [x] Create **`Habit`** Schema:
  - `title` (String, required)
  - `description` (String)
  - `archived` (Boolean, default: `false`)
  - `timestamps` (`createdAt`, `updatedAt`)
- [x] Create **`HabitLog`** Schema:
  - `habit` (ObjectId ref to `Habit`, required)
  - `date` (String formatted as `YYYY-MM-DD`, required)
  - `completed` (Boolean, default: `false`)
  - Compound unique index on `{ habit: 1, date: 1 }` to prevent duplicates.

---

## 2. Backend API Services (Express + Mongoose)
- [x] Express middleware configuration (`cors`, `express.json()`).
- [x] API Router mounted on `/api/habits`.
- [x] **`GET /api/habits`**: Fetch all active habits (sorted by creation date).
- [x] **`POST /api/habits`**: Create a new habit entry.
- [x] **`GET /api/habits/logs`**: Fetch habit log entries for visual rendering.
- [x] **`POST /api/habits/:id/logs`**: Toggle completion status for a habit on a given date.
- [x] **`PATCH /api/habits/:id`**: Update habit details (title, archive status) *(Optional extension)*.
- [ ] **`DELETE /api/habits/:id`**: Delete or hard-archive a habit *(Optional extension)*.

---

## 3. Frontend Setup & Configuration (React + Vite + Tailwind CSS)
- [x] Initialize React app using Vite (`npm create vite@latest`).
- [x] Install and configure Tailwind CSS for monochrome design palette.
- [x] Configure **Vite Proxy** (`vite.config.js`) to target `http://localhost:5000` to streamline frontend-backend API calls.
- [x] Create central API service utility/helper module (`src/api/habits.js`) using `fetch`.

---

## 4. Frontend UI & Components
- [x] **Dashboard Layout**: Minimalist header, dark/monochrome aesthetic, and quick-add action bar.
- [x] **Daily Habit List**:
  - List view displaying active habits.
  - One-click completion toggles for the current day.
- [x] **New Habit Modal/Form**: Simple modal or inline form to submit new habits.
- [x] **Contribution Heatmap Component**:
  - Grid matrix showing past habit history (GitHub contribution style).
  - Cell intensity based on completion data across dates (`YYYY-MM-DD`).
- [x] **Streak Analytics**: Calculate and display current and longest active streaks.

---

## 5. Authentication & Multi-Tenancy (Future Phase / Optional)
- [ ] Define User Schema (`email`, `passwordHash`).
- [ ] Create Auth endpoints (`/api/auth/register`, `/api/auth/login`).
- [ ] Implement JWT token generation & auth middleware.
- [ ] Link `Habit` and `HabitLog` records to unique `user` IDs.