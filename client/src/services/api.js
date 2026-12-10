const API_BASE_URL = "/api/habits";
const REFLECTIONS_API_URL = "/api/reflections";

const request = async (url, options = {}, errorLabel = "Request failed") => {
    const response = await fetch(url, {
        headers: { "Content-Type": "application/json", ...options.headers },
        ...options,
    });
    if (!response.ok) {
        throw new Error(`${errorLabel} ${response.status}`);
    }
    return response.json();
};

// Habits
export const fetchHabits = () =>
    request(API_BASE_URL, {}, "Failed to fetch habits");

export const createHabit = (habitData) =>
    request(API_BASE_URL, { method: "POST", body: JSON.stringify(habitData) }, "Failed to create habit");

export const toggleHabitLog = (habitID, date) =>
    request(`${API_BASE_URL}/${habitID}/logs`, { method: "POST", body: JSON.stringify({ date }) }, "Failed to update habit log");

export const fetchHabitLogs = () =>
    request(`${API_BASE_URL}/logs`, {}, "Failed to fetch habit logs");

export const updateHabit = (habitID, updateData) =>
    request(`${API_BASE_URL}/${habitID}`, { method: "PATCH", body: JSON.stringify(updateData) }, "Failed to update habit");

export const deleteHabit = (habitID) =>
    request(`${API_BASE_URL}/${habitID}`, { method: "DELETE" }, "Failed to delete habit");

// Daily Reflections
export const fetchReflections = () =>
    request(REFLECTIONS_API_URL, {}, "Failed to fetch reflections");

export const fetchReflectionByDate = (date) =>
    request(`${REFLECTIONS_API_URL}/${date}`, {}, "Failed to fetch reflection");

export const saveDailyReflection = (date, note) =>
    request(`${REFLECTIONS_API_URL}/${date}`, { method: "PUT", body: JSON.stringify({ note }) }, "Failed to save reflection");

export const deleteDailyReflection = (date) =>
    request(`${REFLECTIONS_API_URL}/${date}`, { method: "DELETE" }, "Failed to delete reflection");
