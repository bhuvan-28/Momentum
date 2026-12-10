# Momentum

A minimalist full-stack habit tracker with a GitHub-style contribution heatmap, quick stats, calendar history, and daily reflections.

## Features

- **Overview Dashboard**: Track daily habits, toggle or delete habits, view your GitHub-style activity heatmap, quick stats, and write today's reflection.
- **History & Reflections**: Browse a monthly calendar matrix with per-day completion counts (scoped to habits created by that date), day telemetry, and daily reflections (past days are read-only).
- **Habit Management**: Create habits with a title, description, category, frequency, and scheduled time.
- **Configurable Defaults**: Customize profile initials, daily target, and consistency window in `client/src/config/settings.js`.

## Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS 4
- **Backend**: Node.js (ES Modules), Express 5, Mongoose 9, MongoDB

## Project Structure

```text
Momentum (HabitTracker)/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/      # Shared icons
│   │   │   ├── dashboard/   # Overview dashboard, heatmap, habit list
│   │   │   ├── history/     # Calendar matrix and day telemetry
│   │   │   ├── layout/      # Header and footer
│   │   │   └── modals/      # New habit modal
│   │   ├── config/          # Default user & target settings (settings.js)
│   │   ├── services/        # API client (/api/habits, /api/reflections)
│   │   └── utils/           # Date utilities
│   └── vite.config.js       # Dev server on port 5174 with /api proxy
├── server/                  # Express + MongoDB backend
│   ├── config/              # MongoDB connection (db.js)
│   ├── controllers/         # Habit and reflection controllers
│   ├── models/              # Mongoose schemas (Habit, HabitLog, DailyReflection)
│   ├── routes/              # Express route definitions
│   ├── seed.js              # Database seed script
│   └── server.js            # Express app entry point
```

## Getting Started

### Prerequisites

- Node.js
- MongoDB (local instance or MongoDB Atlas URI)

### 1. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file in `server/` with your MongoDB connection string:

```env
MONGO_URI=mongodb://localhost:27017/momentum
PORT=5000
```

*(Optional)* Seed the database with sample data:

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

The API server runs on `http://localhost:5000` by default.

### 2. Frontend Setup

In a separate terminal:

```bash
cd client
npm install
npm run dev
```

The Vite dev server runs on `http://localhost:5174` and proxies `/api` requests to `http://localhost:5000`.

### 3. Default Settings (`client/src/config/settings.js`)

Edit `client/src/config/settings.js` to customize:
- `profileInitials` — Letters shown in the header profile badge (default: `'BH'`)
- `standardTarget` — Daily habit target shown in the History calendar legend and dots (default: `5`)
- `consistencyWindowDays` — Day window used for the consistency rate on the Overview dashboard (default: `30`)

### Available Scripts

**Server (`server/`)**:
- `npm run dev` — Start the server with `node --watch server.js`
- `npm start` — Start the server with `node server.js`
- `npm run seed` — Run `seed.js` to populate sample data

**Client (`client/`)**:
- `npm run dev` — Start the Vite development server
- `npm run build` — Build for production
- `npm run lint` — Run ESLint
- `npm run preview` — Preview the production build

## API Endpoints

### Habits (`/api/habits`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/habits` | Get all habits |
| `POST` | `/api/habits` | Create a new habit |
| `PATCH` | `/api/habits/:id` | Update a habit |
| `DELETE` | `/api/habits/:id` | Delete a habit |
| `GET` | `/api/habits/logs` | Get habit completion logs |
| `POST` | `/api/habits/:id/logs` | Toggle habit completion for a date |

### Reflections (`/api/reflections`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/reflections` | Get all daily reflections |
| `GET` | `/api/reflections/:date` | Get reflection for a specific date |
| `PUT` | `/api/reflections/:date` | Create or update reflection for a date |
| `DELETE` | `/api/reflections/:date` | Delete reflection for a date |
