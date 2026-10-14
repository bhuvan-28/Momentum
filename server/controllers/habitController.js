import Habit from "../models/Habit";
import HabitLog from "../models/HabitLog";

//@des Get all habits
//@route GET /api/habits
//@access Public
export const getHabits = async (req, res) => {
    try {
        const habits = await Habit.find({ archived: false }).sort({ createdAt: -1 });
        res.status(200).json(habits);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

//@desc Create a new habit
//@route POST /api/habits
//@access Public
export const createHabit = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title) {
            return res.status(400).json({ message: "Please provide a habit title" });
        }

        const habit = await Habit.create({
            title,
            description,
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