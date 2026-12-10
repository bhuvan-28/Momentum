import mongoose from "mongoose";

// Habit Log Model Schema
const habitLogSchema = new mongoose.Schema(
    {
        habit: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Habit",
            required: true,
        },
        date: {
            type: String,   // Format: YYYY-MM-DD
            required: true,
        },
        completed: {
            type: Boolean,
            default: false,
        },
        time: {
            type: String, // e.g. "07:15 AM" or "07:15:22"
            default: null,
        },
        durationMinutes: {
            type: Number,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Compound unique index to prevent duplicate logs for the same habit on the same date
habitLogSchema.index({ habit: 1, date: 1 }, { unique: true });

export default mongoose.model("HabitLog", habitLogSchema);
