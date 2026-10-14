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
            types: String,
            default: "",
        },
        archived: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("Habit", habitSchema);
