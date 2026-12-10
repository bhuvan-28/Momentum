import DailyReflection from "../models/DailyReflection.js";

// @desc    Get all daily reflection notes
// @route   GET /api/reflections
export const getReflections = async (req, res) => {
  try {
    const reflections = await DailyReflection.find({}).sort({ date: -1 });
    res.status(200).json(reflections);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch reflections", error: error.message });
  }
};

// @desc    Get reflection note for a specific date (YYYY-MM-DD)
// @route   GET /api/reflections/:date
export const getReflectionByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const reflection = await DailyReflection.findOne({ date });
    if (!reflection) {
      return res.status(200).json({ date, note: "" });
    }
    res.status(200).json(reflection);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch reflection", error: error.message });
  }
};

// @desc    Create or update reflection note for a date
// @route   PUT /api/reflections/:date
export const saveReflection = async (req, res) => {
  try {
    const { date } = req.params;
    const { note } = req.body;
    const trimmedNote = (note || "").trim();

    if (!trimmedNote) {
      // If note is cleared, remove the document from database
      await DailyReflection.findOneAndDelete({ date });
      return res.status(200).json({ date, note: "" });
    }

    const updated = await DailyReflection.findOneAndUpdate(
      { date },
      { note: trimmedNote },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to save reflection", error: error.message });
  }
};

// @desc    Delete reflection note for a date
// @route   DELETE /api/reflections/:date
export const deleteReflection = async (req, res) => {
  try {
    const { date } = req.params;
    await DailyReflection.findOneAndDelete({ date });
    res.status(200).json({ message: "Reflection deleted successfully", date });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete reflection", error: error.message });
  }
};
