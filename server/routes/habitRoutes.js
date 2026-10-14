import express from "express";
import {
    getHabits,
    createHabit,
    toggleHabitLog,
    getHabitLogs,
} from "../controllers/habitController.js"

const router = express.Router();

router.route("/").get(getHabits).post(createHabit);
router.route("/:id/logs").post(toggleHabitLog);
router.route("/logs").get(getHabitLogs);

export default router;