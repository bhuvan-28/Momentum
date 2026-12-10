import mongoose from "mongoose";

// Habit Model Schema
const habitSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Please add a habit title"],
            trim: true,
        },
        description: {
            type: String,
            default: "",
        },
        category: {
            type: String,
            default: "Health & Fitness",
        },
        domain: {
            type: String, // Kept for backwards compatibility
            default: "PHYSICAL",
        },
        frequency: {
            type: String,
            default: "Daily",
        },
        time: {
            type: String,
            default: "",
        },
        streak: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("Habit", habitSchema);
