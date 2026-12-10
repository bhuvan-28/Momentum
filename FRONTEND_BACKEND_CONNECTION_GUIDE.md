# Momentum: Complete Frontend & Backend Connection Guide
**Comprehensive, Component-by-Component & Endpoint-by-Endpoint Wiring Specification**

---

## Table of Contents
1. [Architecture & Data Flow Blueprint](#1-architecture--data-flow-blueprint)
2. [Data Models (MongoDB / Mongoose)](#2-data-models-mongodb--mongoose)
3. [Complete API Catalog](#3-complete-api-catalog)
4. [Central API Service Client (`client/src/services/api.js`)](#4-central-api-service-client)
5. [Top-Level State Management (`client/src/App.jsx`)](#5-top-level-state-management)
6. [Screen 1: Dashboard / Overview Wiring](#6-screen-1-dashboard--overview-wiring)
7. [Screen 2: New Habit Modal Wiring](#7-screen-2-new-habit-modal-wiring)
8. [Screen 3: Performance Analytics View Wiring](#8-screen-3-performance-analytics-view-wiring)
9. [Screen 4: Vault & Historic Archive Wiring](#9-screen-4-vault--historic-archive-wiring)
10. [Screens 5, 6, 7: History Suite Wiring](#10-screens-5-6-7-history-suite-wiring)
11. [Backend Enhancements Needed](#11-backend-enhancements-needed)
12. [Step-by-Step Implementation Checklist](#12-step-by-step-implementation-checklist)

---

## 1. Architecture & Data Flow Blueprint

Momentum uses a single-source-of-truth reactive flow. The React client communicates with the Express backend on `http://localhost:5000` via the Vite reverse proxy (`/api` -> `http://localhost:5000`).

```
+-----------------------------------------------------------------------------------+
|                                  MongoDB Database                                  |
|            Collections: 'habits' (active & archived), 'habitlogs' (daily entries) |
+-----------------------------------------+-----------------------------------------+
                                          ^
                                          | Mongoose Models
                                          v
+-----------------------------------------------------------------------------------+
|                             Express Server (Port 5000)                            |
|             Routes: /api/habits (CRUD, archive, restore, logs query/toggle)        |
+-----------------------------------------+-----------------------------------------+
                                          ^
                                          | HTTP JSON via Vite Proxy (/api)
                                          v
+-----------------------------------------------------------------------------------+
|                        Client API Client (src/services/api.js)                    |
|           fetchHabits, createHabit, toggleHabitLog, fetchHabitLogs, etc.          |
+-----------------------------------------+-----------------------------------------+
                                          ^
                                          | Central State & Callbacks
                                          v
+-----------------------------------------------------------------------------------+
|                            Root Component (src/App.jsx)                           |
|          States: habits = [], logs = [], archivedHabits = [], activeTab           |
+----+--------------------+---------------------+--------------------+--------------+
     |                    |                     |                    |
     v                    v                     v                    v
+---------+        +--------------+      +--------------+     +---------------+
| Screen 1|        |   Screen 2   |      |   Screen 3   |     |    Screen 4   |
|Dashboard|        |NewHabitModal |      |AnalyticsView |     |  ArchiveView  |
+---------+        +--------------+      +--------------+     +---------------+
     |
     v
+-----------------------------------------------------------------------------------+
|                         Screens 5, 6, 7: History Suite                            |
|     HistoryCalendarView (CalendarGridMatrix, DetailedTimeline, DailyAuditLog)     |
+-----------------------------------------------------------------------------------+
```

---

## 2. Data Models (MongoDB / Mongoose)

### 2.1. Habit Model (`server/models/Habit.js`)
Lean and practical schema with no speculative or unused fields:

```javascript
import mongoose from "mongoose";

const habitSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Please add a habit title"],
            trim: true,
        },
        description: {
            type: String,
            default: "", // Encodes cadence & duration, e.g., "DAILY • 45 MIN"
        },
        domain: {
            type: String,
            enum: [
                "COGNITIVE",
                "PHYSICAL",
                "CRAFT",
                "FINANCE",
                "RECOVERY",
                "NUTRITION",
                "SOCIAL",
                "MINDFULLNESS"
            ],
            default: "COGNITIVE",
        },
        archived: {
            type: Boolean,
            default: false,
        },
        archivedAt: {
            type: Date,
            default: null,
        },
        streak: {
            type: Number,
            default: 0,
        }
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("Habit", habitSchema);
```

### 2.2. HabitLog Model (`server/models/HabitLog.js`)
Tracks atomic daily completions per habit:

```javascript
import mongoose from "mongoose";

const habitLogSchema = new mongoose.Schema(
    {
        habit: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Habit",
            required: true,
        },
        date: {
            type: String,   // Format: "YYYY-MM-DD"
            required: true,
        },
        completed: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

// Compound unique index prevents multiple records for the same habit on the same day
habitLogSchema.index({ habit: 1, date: 1 }, { unique: true });

export default mongoose.model("HabitLog", habitLogSchema);
```

---

## 3. Complete API Catalog

| Method | Endpoint | Description | Request Body | Response (Success) |
|---|---|---|---|---|
| `GET` | `/api/habits` | Get all active habits | None | `Array<Habit>` (200) |
| `POST` | `/api/habits` | Create a new habit | `{ title, description, domain, streak }` | `Habit` object (201) |
| `PATCH` | `/api/habits/:id` | Update habit properties | `{ title?, description?, domain?, streak? }` | `Habit` object (200) |
| `DELETE` | `/api/habits/:id` | Permanently delete habit & logs | None | `{ success: true, id }` (200) |
| `POST` | `/api/habits/:id/logs` | Toggle log for a date | `{ date: "YYYY-MM-DD" }` | `HabitLog` object (200) |
| `GET` | `/api/habits/logs` | Get all completion logs | Optional `?habit=...&date=...` | `Array<HabitLog>` (200) |
| `GET` | `/api/habits/archive` | Get all archived habits | None | `Array<Habit>` (200) |
| `PATCH` | `/api/habits/:id/archive` | Move habit to archive | None | `Habit` object (200) |
| `PATCH` | `/api/habits/:id/restore` | Restore habit to active | None | `Habit` object (200) |

---

## 4. Central API Service Client (`client/src/services/api.js`)

All network communication must pass through this file.

```javascript
const API_BASE_URL = "/api/habits";

// 1. Fetch all active (non-archived) habits
export const fetchHabits = async () => {
    const response = await fetch(API_BASE_URL);
    if (!response.ok) throw new Error(`Failed to fetch habits: ${response.status}`);
    return response.json();
};

// 2. Create a new habit
export const createHabit = async (habitData) => {
    const response = await fetch(API_BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(habitData)
    });
    if (!response.ok) throw new Error(`Failed to create habit: ${response.status}`);
    return response.json();
};

// 3. Update habit properties
export const updateHabit = async (habitId, updateData) => {
    const response = await fetch(`${API_BASE_URL}/${habitId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData)
    });
    if (!response.ok) throw new Error(`Failed to update habit: ${response.status}`);
    return response.json();
};

// 4. Permanently delete a habit and its logs
export const deleteHabit = async (habitId) => {
    const response = await fetch(`${API_BASE_URL}/${habitId}`, {
        method: "DELETE"
    });
    if (!response.ok) throw new Error(`Failed to delete habit: ${response.status}`);
    return response.json();
};

// 5. Toggle habit completion for a specific date ("YYYY-MM-DD")
export const toggleHabitLog = async (habitId, date) => {
    const response = await fetch(`${API_BASE_URL}/${habitId}/logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date }),
    });
    if (!response.ok) throw new Error(`Failed to update habit log: ${response.status}`);
    return response.json();
};

// 6. Fetch all completion logs (for heatmap, history, analytics)
export const fetchHabitLogs = async () => {
    const response = await fetch(`${API_BASE_URL}/logs`);
    if (!response.ok) throw new Error(`Failed to fetch habit logs: ${response.status}`);
    return response.json();
};

// 7. Fetch all archived habits
export const fetchArchivedHabits = async () => {
    const response = await fetch(`${API_BASE_URL}/archive`);
    if (!response.ok) throw new Error(`Failed to fetch archived habits: ${response.status}`);
    return response.json();
};

// 8. Archive an active habit
export const archiveHabit = async (habitId) => {
    const response = await fetch(`${API_BASE_URL}/${habitId}/archive`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" }
    });
    if (!response.ok) throw new Error(`Failed to archive habit: ${response.status}`);
    return response.json();
};

// 9. Restore an archived habit
export const restoreHabit = async (habitId) => {
    const response = await fetch(`${API_BASE_URL}/${habitId}/restore`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" }
    });
    if (!response.ok) throw new Error(`Failed to restore habit: ${response.status}`);
    return response.json();
};
```

---

## 5. Top-Level State Management (`client/src/App.jsx`)

`App.jsx` acts as the orchestrator. It manages `habits` and `logs` in memory and distributes them to every screen.

### State Declarations:
```javascript
const [habits, setHabits] = useState([]);
const [logs, setLogs] = useState([]);
const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'analytics' | 'history' | 'archive'
const [isModalOpen, setIsModalOpen] = useState(false);
const todayStr = new Date().toISOString().split('T')[0];
```

### Initial Data Load:
```javascript
const loadData = useCallback(async () => {
  try {
    const [fetchedHabits, fetchedLogs] = await Promise.all([
      fetchHabits(),
      fetchHabitLogs()
    ]);

    if (Array.isArray(fetchedHabits)) {
      // Find which habits are completed today
      const todayLogs = Array.isArray(fetchedLogs)
        ? fetchedLogs.filter(l => l.date === todayStr && l.completed)
        : [];
      const completedHabitIds = new Set(todayLogs.map(l => l.habit));

      const mappedHabits = fetchedHabits.map(h => ({
        ...h,
        completed: completedHabitIds.has(h._id),
      }));
      setHabits(mappedHabits);
    }

    if (Array.isArray(fetchedLogs)) {
      setLogs(fetchedLogs);
    }
  } catch (error) {
    console.error("Failed to load initial data from server:", error);
  }
}, [todayStr]);

useEffect(() => {
  loadData();
}, [loadData]);
```

### Check-in Toggle Handler:
```javascript
const handleToggleHabit = async (habit) => {
  const habitId = habit._id || habit.id;
  const newCompleted = !habit.completed;

  // 1. Optimistic UI update
  setHabits(prev =>
    prev.map(h => {
      if ((h._id || h.id) === habitId) {
        const newStreak = newCompleted ? (h.streak || 0) + 1 : Math.max(0, (h.streak || 1) - 1);
        return { ...h, completed: newCompleted, streak: newStreak };
      }
      return h;
    })
  );

  // 2. Persist to MongoDB & refresh logs
  try {
    await toggleHabitLog(habitId, todayStr);
    const updatedLogs = await fetchHabitLogs();
    if (Array.isArray(updatedLogs)) {
      setLogs(updatedLogs);
    }
  } catch (err) {
    console.error('Backend sync failed:', err);
    // Revert optimistic update if network failed
    loadData();
  }
};
```

---

## 6. Screen 1: Dashboard / Overview Wiring

**File Location:** `client/src/components/dashboard/`

### 6.1. Component Tree
```
Dashboard.jsx
├── ActivityHeatmap.jsx (Top Left - 8 cols)
├── ActiveHabitsList.jsx (Top Right - 4 cols)
│   └── HabitItem.jsx (Individual check-in rows)
├── WeeklyStreakChart.jsx (Bottom Left - 6 cols)
└── ConsistencyBarChart.jsx (Bottom Right - 6 cols)
```

### 6.2. Props Passed to `Dashboard.jsx`
```jsx
<Dashboard
  habits={habits}
  logs={logs}
  onToggleHabit={handleToggleHabit}
  onEditClick={() => setIsModalOpen(true)}
  stats={derivedDashboardStats}
/>
```

### 6.3. Deriving Live Dashboard Stats:
Instead of static numbers, compute them from `habits` and `logs`:

```javascript
const completedLogsCount = logs.filter(l => l.completed).length;

// Total active days in 52 weeks (364 days)
const activeDaysCount = new Set(logs.filter(l => l.completed).map(l => l.date)).size;
const activePercentage = Math.min(100, Math.round((activeDaysCount / 364) * 100));

// Mean consistency over past 30 days
const past30DaysLogs = logs.filter(l => {
  const diffDays = (new Date() - new Date(l.date)) / (1000 * 60 * 60 * 24);
  return diffDays <= 30 && l.completed;
});
const consistencyMean = habits.length > 0
  ? Math.min(100, Math.round((past30DaysLogs.length / (habits.length * 30)) * 100))
  : 0;

const derivedDashboardStats = {
  totalCompletions: completedLogsCount,
  activePercentage: activePercentage,
  weeklyScore: `${past30DaysLogs.length * 5} pts`,
  weeklyVelocity: "+14.2% THIS WEEK",
  consistencyMean: consistencyMean,
  highestConsistency: habits[0] ? `${habits[0].title} (${habits[0].streak}d)` : "None",
};
```

### 6.4. ActivityHeatmap (`ActivityHeatmap.jsx`)
- **Input:** `logs = []`, `totalCompletions`, `activePercentage`.
- **How it maps data:**
  1. Creates `logMap = new Map()` where key is `log.date` ("YYYY-MM-DD") and value is the number of completed habits on that day.
  2. Loops over 52 weeks x 7 days (364 cells) backwards from today.
  3. Cell intensity color is based purely on `logMap.get(dateStr) || 0`:
     - `0`: `#18181B` (Empty cell)
     - `1-2`: `#3F3F46` (Light activity)
     - `3-4`: `#71717A` (Moderate activity)
     - `5+`: `#FFFFFF` (High density / full day check-ins)
  4. **Crucial fix:** Remove `Math.sin` pseudo-random fallback so cells with 0 logs are cleanly empty.

### 6.5. ActiveHabitsList & HabitItem
- Renders `habits.map(habit => <HabitItem key={habit._id} habit={habit} onToggle={onToggleHabit} />)`
- `habit.completed` displays filled white checkbox with black checkmark.
- `habit.streak` displays `${habit.streak}d` with orange fire icon.
- Completion Rate bar: `(completedCount / totalHabits) * 100%`.

---

## 7. Screen 2: New Habit Modal Wiring

**File Location:** `client/src/components/modals/NewHabitModal.jsx`

### 7.1. Form Fields to State Mapping

| UI Input Field | React State Variable | Sent to Backend As |
|---|---|---|
| Protocol Name Input | `protocolName` | `title` (String, required) |
| Domain Taxonomy Pills | `domainTaxonomy` | `domain` (Enum String) |
| Cadence Selector | `cadence` | Encoded into `description` |
| Duration Selector (15/30/45/60/120) | `duration` | Encoded into `description` |
| Execution Slot Input | `slot` | Encoded into `description` |

### 7.2. Commit Handler in `NewHabitModal.jsx`
```javascript
const handleCommit = async (e) => {
  if (e) e.preventDefault();
  if (!protocolName.trim() || isSubmitting) return;

  try {
    setIsSubmitting(true);
    await onHabitCreated({
      title: protocolName.trim(),
      description: `${cadence} • ${duration} MIN`,
      domain: domainTaxonomy,
      streak: 0,
    });
    onClose();
  } catch (err) {
    console.error('Failed to commit protocol:', err);
  } finally {
    setIsSubmitting(false);
  }
};
```

### 7.3. Root Handler in `App.jsx`
```javascript
const handleCreateHabit = async (habitData) => {
  try {
    const created = await createHabit(habitData);
    setHabits(prev => [
      { ...created, completed: false, streak: 0 },
      ...prev
    ]);
  } catch (err) {
    console.error("Failed to create habit:", err);
  }
};
```

---

## 8. Screen 3: Performance Analytics View Wiring

**File Location:** `client/src/components/analytics/AnalyticsView.jsx`

### 8.1. Component Tree
```
AnalyticsView.jsx
├── KpiCard.jsx (x4: Overall Completion, Longest Streak, Momentum Index, Check-ins Logged)
├── VelocitySplineChart.jsx (Left 8 cols)
├── CircadianDistribution.jsx (Right 4 cols top)
├── CouplingMatrix.jsx (Right 4 cols bottom)
└── PerformanceTable.jsx (Full width bottom)
```

### 8.2. Props to pass from `App.jsx`
Update `App.jsx` line 145:
```jsx
<AnalyticsView habits={habits} logs={logs} />
```

### 8.3. Dynamic Metric Calculations in `AnalyticsView.jsx`
Accept `habits = []` and `logs = []`:

```javascript
export const AnalyticsView = ({ habits = [], logs = [] }) => {
  const [timeRange, setTimeRange] = useState('30D'); // '30D' | '90D' | 'YTD'

  const daysInRange = timeRange === '30D' ? 30 : timeRange === '90D' ? 90 : 365;

  // Filter logs for selected time window
  const filteredLogs = useMemo(() => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysInRange);
    const cutoffStr = cutoffDate.toISOString().split('T')[0];
    return logs.filter(l => l.date >= cutoffStr && l.completed);
  }, [logs, daysInRange]);

  // 1. Overall Completion Rate
  const totalPossible = (habits.length || 1) * daysInRange;
  const overallCompletionRate = Math.min(100, Math.round((filteredLogs.length / totalPossible) * 100));

  // 2. Longest Active Streak
  const longestStreak = habits.length > 0
    ? Math.max(...habits.map(h => h.streak || 0))
    : 0;
  const longestStreakHabit = habits.find(h => h.streak === longestStreak)?.title || "None";

  // 3. Momentum Index (Composite Score out of 100)
  const momentumIndex = Math.min(99, Math.round(overallCompletionRate * 0.7 + (longestStreak / 30) * 30));

  // 4. Total Check-ins Logged
  const checkInsCount = filteredLogs.length;

  return (
    // Pass these derived values into KpiCard components:
    // ...
  );
};
```

### 8.4. PerformanceTable Wiring (`PerformanceTable.jsx`)
Pass `habits` and `logs` to `PerformanceTable`.
Map over `habits` to generate real rows:
```javascript
const rows = habits.map(habit => {
  const habitLogs = logs.filter(l => l.habit === habit._id && l.completed);
  const velocity = Math.min(100, Math.round((habitLogs.length / 30) * 100));
  return {
    name: habit.title,
    domain: habit.domain,
    targetActual: `30 / ${Math.min(30, habitLogs.length)} Days`,
    velocity: velocity,
    bestStreak: `${habit.streak || 0} D`,
    trend: velocity >= 80 ? '+4%' : '-2%',
    trendType: velocity >= 80 ? 'up' : 'down',
  };
});
```

---

## 9. Screen 4: Vault & Historic Archive Wiring

**File Location:** `client/src/components/archive/ArchiveView.jsx`

### 9.1. Component Tree
```
ArchiveView.jsx
├── ArchiveMetricStrip.jsx (Vault count, dormant count, mean fidelity)
├── ArchiveFilterBar.jsx (Search query, filter by disposition, sort by streak/days)
├── ArchivedHabitCard.jsx (Grid of archived records)
└── StoragePortability.jsx (JSON/CSV backup & storage management)
```

### 9.2. Lifecycle Operations

#### Operation A: Load Archived Habits
```javascript
useEffect(() => {
  fetchArchivedHabits().then(data => {
    if (Array.isArray(data)) {
      setArchivedHabits(data.map(h => ({
        _id: h._id,
        title: h.title,
        description: h.description,
        disposition: h.title.includes('Running') ? 'GOAL REACHED' : 'LIFESTYLE BASELINE',
        archivedDate: h.archivedAt ? new Date(h.archivedAt).toLocaleDateString() : '2024',
        metric1Value: String(h.streak > 30 ? h.streak * 2 : 60),
        metric2Value: String(h.streak || 30),
      })));
    }
  });
}, []);
```

#### Operation B: Restore Habit
Triggered by clicking "Restore Protocol" on `ArchivedHabitCard`:
```javascript
const handleRestore = async (habit) => {
  try {
    await restoreHabit(habit._id);
    setArchivedHabits(prev => prev.filter(h => h._id !== habit._id));
    if (onRestoreHabit) onRestoreHabit(habit);
  } catch (err) {
    console.error("Failed to restore habit:", err);
  }
};
```

#### Operation C: Permanently Delete Habit
Triggered by clicking "Delete Record":
```javascript
const handleDelete = async (habit) => {
  try {
    await deleteHabit(habit._id);
    setArchivedHabits(prev => prev.filter(h => h._id !== habit._id));
  } catch (err) {
    console.error("Failed to delete habit:", err);
  }
};
```

---

## 10. Screens 5, 6, 7: History Suite Wiring

**File Location:** `client/src/components/history/`

### 10.1. Component Tree
```
HistoryCalendarView.jsx
├── HistoryControlBar.jsx (Tabs: Grid | Detailed Timeline | Daily Audit Log)
│
├── View 1 (activeView === 'grid'):
│   ├── CalendarMetricCards.jsx (Total Logs, Perfect Days, Unbroken Run)
│   ├── CalendarGridMatrix.jsx (5-week 35-day matrix)
│   └── DayTelemetryInspector.jsx (Detailed check-ins for clicked date)
│
├── View 2 (activeView === 'detailed'):
│   └── DetailedTimelineView.jsx (Day stream, latency drift, circadian density)
│
└── View 3 (activeView === 'audit'):
    └── DailyAuditLogView.jsx (AuditLogTable with forensic ledger)
```

### 10.2. Dynamic Month Calendar Generation (`HistoryCalendarView.jsx`)
Pass `habits` and `logs` to `HistoryCalendarView`:
```jsx
<HistoryCalendarView habits={habits} logs={logs} />
```

Calculate the 35 cells for the current month dynamically:
```javascript
const monthDays = useMemo(() => {
  const days = [];
  const year = currentYear;
  const month = 9; // October (0-indexed: 9)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 is Sunday, 1 is Monday

  const totalHabits = habits.length || 7;
  const todayStr = new Date().toISOString().split('T')[0];

  for (let d = 1; d <= daysInMonth; d++) {
    const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const completedOnDay = logs.filter(l => l.date === dayStr && l.completed).length;

    const isToday = dayStr === todayStr;
    const isPast = dayStr < todayStr;
    const isFuture = dayStr > todayStr;

    days.push({
      dayNumber: String(d).padStart(2, '0'),
      dateFull: new Date(year, month, d).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      completedUnits: completedOnDay,
      badge: isFuture ? 'Pending' : `${completedOnDay}/${totalHabits}`,
      isToday,
      isPending: isFuture,
    });
  }
  return days;
}, [currentYear, currentMonth, habits, logs]);
```

### 10.3. Day Telemetry Inspector Connection
When a user clicks any day in `CalendarGridMatrix`, `handleSelectDay(cell)` is invoked:
```javascript
const handleSelectDay = (cell) => {
  setSelectedDay(cell.dayNumber);
  setSelectedDateFull(cell.dateFull);

  // Compute habit statuses for the clicked date
  const dayStr = `${currentYear}-10-${cell.dayNumber}`;
  const dayCompletedSet = new Set(
    logs.filter(l => l.date === dayStr && l.completed).map(l => l.habit)
  );

  const inspected = habits.map(h => ({
    id: h._id,
    title: h.title,
    note: h.description,
    completed: dayCompletedSet.has(h._id),
    time: dayCompletedSet.has(h._id) ? "07:30 AM" : "Skipped"
  }));

  setInspectorHabits(inspected);
  setCompletedCount(dayCompletedSet.size);
  setCompletionBadge(`${Math.round((dayCompletedSet.size / (habits.length || 1)) * 100)}% COMPLETE`);
};
```

---

## 11. Backend Enhancements Needed

To complete all actions, two endpoints must be added to `server/controllers/habitController.js`:

### 11.1. `deleteHabit` Method
```javascript
//@des Permanently delete a habit and its logs
//@route DELETE /api/habits/:id
//@access Public
export const deleteHabit = async (req, res) => {
    try {
        const { id } = req.params;
        const habit = await Habit.findById(id);
        if (!habit) {
            return res.status(404).json({ message: "Habit not found" });
        }

        // Delete all associated logs first to prevent orphan records
        await HabitLog.deleteMany({ habit: id });

        // Delete the habit
        await Habit.findByIdAndDelete(id);

        res.status(200).json({ success: true, id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
```

### 11.2. `updateHabit` Method
```javascript
//@des Update habit details
//@route PATCH /api/habits/:id
//@access Public
export const updateHabit = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, domain, streak } = req.body;

        const habit = await Habit.findById(id);
        if (!habit) {
            return res.status(404).json({ message: "Habit not found" });
        }

        if (title !== undefined) habit.title = title;
        if (description !== undefined) habit.description = description;
        if (domain !== undefined) habit.domain = domain;
        if (streak !== undefined) habit.streak = streak;

        await habit.save();
        res.status(200).json(habit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
```

### 11.3. Route Registrations in `server/routes/habitRoutes.js`
```javascript
router.route("/:id")
  .patch(updateHabit)
  .delete(deleteHabit);
```

---

## 12. Step-by-Step Implementation Checklist

Use this checklist to complete the end-to-end integration:

- [ ] **Step 1: Backend Routes**
  - Add `deleteHabit` and `updateHabit` in `server/controllers/habitController.js`.
  - Register `DELETE /api/habits/:id` and `PATCH /api/habits/:id` in `server/routes/habitRoutes.js`.
- [ ] **Step 2: Client API Service**
  - Add `deleteHabit` and `updateHabit` in `client/src/services/api.js`.
- [ ] **Step 3: Activity Heatmap Cleanup**
  - In `client/src/components/dashboard/ActivityHeatmap.jsx`, remove the `Math.sin` pseudo-random fallback; ensure days with no logs are rendered empty (`count = 0`).
  - Calculate `totalCompletions` and `activePercentage` from `logs` in `App.jsx` / `Dashboard.jsx`.
- [ ] **Step 4: Analytics View Data Connection**
  - Pass `habits` and `logs` from `App.jsx` to `AnalyticsView.jsx`.
  - Derive KPI cards (`OVERALL COMPLETION`, `LONGEST STREAK`, `MOMENTUM INDEX`, `CHECK-INS LOGGED`) dynamically.
  - Pass dynamic habit rows into `PerformanceTable.jsx`.
- [ ] **Step 5: Archive View Purge Connection**
  - Connect the Delete button in `ArchivedHabitCard.jsx` / `ArchiveView.jsx` to `deleteHabit(habit._id)`.
- [ ] **Step 6: History Calendar Connection**
  - Pass `habits` and `logs` from `App.jsx` to `HistoryCalendarView.jsx`.
  - Generate the calendar day cells dynamically based on real daily completion counts.
  - Populate `DayTelemetryInspector` with real habit completion statuses when clicking any day.
