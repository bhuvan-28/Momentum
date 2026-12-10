import Habit from "../models/Habit.js";
import HabitLog from "../models/HabitLog.js";

//@des Get all habits
//@route GET /api/habits
//@access Public
export const getHabits = async (req, res) => {
    try {
        const habits = await Habit.find({}).sort({ createdAt: -1 });
        res.status(200).json(habits);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

//@des Create a new habit
//@route POST /api/habits
//@access Public
export const createHabit = async (req, res) => {
    try {
        const { title, description, category, domain, frequency, cadence, time, streak } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: "Please provide a habit title" });
        }

        const habitCategory = category || domain || "Health & Fitness";
        const habitFrequency = frequency || cadence || "Daily";

        const habit = await Habit.create({
            title: title.trim(),
            description: description || "",
            category: habitCategory,
            domain: habitCategory,
            frequency: habitFrequency,
            time: time || "",
            streak: Number(streak) || 0,
        });

        res.status(201).json(habit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

//@des Toggle a habit log (Mark as done or undone)
//@route POST /api/habits/:id/logs
//@access Public
export const toggleHabitLog = async (req, res) => {
    try {
        const { id } = req.params;
        const { date } = req.body;

        if (!date) {
            return res.status(400).json({ message: "Please provide a date" });
        }

        let log = await HabitLog.findOne({
            habit: id,
            date: date
        });

        if (log) {
            log.completed = !log.completed;
            await log.save();
        } else {
            log = await HabitLog.create({
                habit: id,
                date,
                completed: true,
            });
        }
        res.status(200).json(log);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

//@des Get all habit logs
//@route GET /api/habits/logs
//@access Public
export const getHabitLogs = async (req, res) => {
    try {
        const logs = await HabitLog.find({});
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

//@des Update habit details
//@route PATCH /api/habits/:id
//@access Public
export const updateHabit = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, category, domain, frequency, cadence, time, streak } = req.body;

        const habit = await Habit.findById(id);
        if (!habit) {
            return res.status(404).json({ message: "Habit not found" });
        }

        if (title !== undefined) habit.title = title.trim();
        if (description !== undefined) habit.description = description;
        if (category !== undefined) {
            habit.category = category;
            habit.domain = category;
        } else if (domain !== undefined) {
            habit.category = domain;
            habit.domain = domain;
        }
        if (frequency !== undefined) habit.frequency = frequency;
        if (cadence !== undefined) habit.frequency = cadence;
        if (time !== undefined) habit.time = time;
        if (streak !== undefined) habit.streak = Number(streak) || 0;

        await habit.save();
        res.status(200).json(habit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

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

        // Clean up associated logs
        await HabitLog.deleteMany({ habit: id });

        // Delete the habit
        await Habit.findByIdAndDelete(id);

        res.status(200).json({ success: true, id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};