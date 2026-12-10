import mongoose from "mongoose";
import dotenv from "dotenv";
import Habit from "./models/Habit.js";
import HabitLog from "./models/HabitLog.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/momentum";

const activeHabitsData = [
  {
    title: "Morning Workout",
    description: "07:00 AM • 45 mins",
    domain: "PHYSICAL",
    streak: 24,
  },
  {
    title: "Read 20 Pages",
    description: "Philosophy / Design",
    domain: "COGNITIVE",
    streak: 18,
  },
  {
    title: "Code 2 Hours",
    description: "Algorithms & Systems",
    domain: "CRAFT",
    streak: 12,
  },
  {
    title: "Deep Meditation",
    description: "Evening • 15 mins",
    domain: "MINDFULLNESS",
    streak: 8,
  },
  {
    title: "Hydrate 3 Liters",
    description: "Daily Target",
    domain: "NUTRITION",
    streak: 5,
  },
  {
    title: "Cold Plunge / Recovery",
    description: "5 min immersion somatic protocol",
    domain: "RECOVERY",
    streak: 14,
  },
  {
    title: "Asset Allocation & Budget",
    description: "Weekly telemetry & burn check",
    domain: "FINANCE",
    streak: 4,
  },
];

// Helper to format date as YYYY-MM-DD
function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function seedDatabase() {
  try {
    console.log(`[Seed] Connecting to MongoDB at ${MONGO_URI}...`);
    await mongoose.connect(MONGO_URI);
    console.log("[Seed] Connected successfully.");

    // Clean existing data
    console.log("[Seed] Clearing old habits and logs...");
    await Habit.deleteMany({});
    await HabitLog.deleteMany({});

    // Insert habits
    console.log("[Seed] Inserting habits...");
    const createdActiveHabits = await Habit.insertMany(activeHabitsData);
    console.log(`[Seed] Inserted ${createdActiveHabits.length} habits.`);

    // Generate realistic logs for the past 120 days
    console.log("[Seed] Generating completion logs for heatmap and history...");
    const logs = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const habitMap = {};
    createdActiveHabits.forEach((h) => {
      habitMap[h.title] = h;
    });

    // Seed logs for the past 120 days
    for (let dayOffset = 120; dayOffset >= 0; dayOffset--) {
      const currentDate = new Date(today);
      currentDate.setDate(today.getDate() - dayOffset);
      const dateStr = formatDate(currentDate);

      for (const habit of createdActiveHabits) {
        let isCompleted = false;

        if (dayOffset === 0) {
          // Today's completion state
          // Complete top 3, leaving others pending for user interaction
          if (["Morning Workout", "Read 20 Pages", "Code 2 Hours", "Cold Plunge / Recovery"].includes(habit.title)) {
            isCompleted = true;
          }
        } else if (dayOffset <= (habit.streak || 0)) {
          // Consecutive days within current streak are always completed
          isCompleted = true;
        } else {
          // Historical distribution before the streak
          // Deterministic pseudo-random pattern based on habit and dayOffset
          const hash = (dayOffset * 17 + habit.title.length * 31) % 100;
          isCompleted = hash > 22; // ~78% consistency rate
        }

        if (isCompleted) {
          logs.push({
            habit: habit._id,
            date: dateStr,
            completed: true,
          });
        }
      }
    }

    await HabitLog.insertMany(logs);
    console.log(`[Seed] Created ${logs.length} habit logs across 120 days.`);

    console.log("\n[Seed] Database seeding completed successfully! ✨");
    console.log("Habits:", createdActiveHabits.length);
    console.log("Logs Count:", logs.length);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("[Seed] Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
