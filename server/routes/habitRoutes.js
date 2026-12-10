import express from "express";
import {
    getHabits,
    createHabit,
    toggleHabitLog,
    getHabitLogs,
    updateHabit,
    deleteHabit,
} from "../controllers/habitController.js"

const router = express.Router();

router.route("/").get(getHabits).post(createHabit);
router.route("/logs").get(getHabitLogs);
router.route("/:id").patch(updateHabit).delete(deleteHabit);
router.route("/:id/logs").post(toggleHabitLog);

export default router;