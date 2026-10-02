import { useState } from 'react';

function App() {
  const [habits, setHabits] = useState([
    { id: 1, title: 'Morning Workout', streak: 5 },
    { id: 2, title: 'Read 20 Pages', streak: 3 },
    { id: 3, title: 'Code for 1 Hour', streak: 12 },
  ]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      {/* Header */}
      <header className="max-w-5xl mx-auto flex justify-between items-center mb-8 pb-4 border-b border-slate-800">
        <h1 className="text-2xl font-bold tracking-tight text-emerald-400">Momentum</h1>
        <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          + New Habit
        </button>
      </header>

      {/* Main Dashboard Grid */}
      <main className="max-w-5xl mx-auto grid gap-6">

        {/* Contribution Heatmap Section (Placeholder) */}
        <section className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-lg">
          <h2 className="text-lg font-semibold mb-4 text-slate-300">Activity Heatmap</h2>
          <div className="h-32 flex items-center justify-center border border-dashed border-slate-700 rounded-lg text-slate-500">
            [ GitHub-style Contribution Grid Goes Here ]
          </div>
        </section>

        {/* Habits List Section */}
        <section className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-lg">
          <h2 className="text-lg font-semibold mb-4 text-slate-300">Today's Habits</h2>
          <div className="space-y-3">
            {habits.map((habit) => (
              <div key={habit.id} className="flex items-center justify-between p-4 bg-slate-950 border border-slate-800 rounded-lg">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="w-5 h-5 accent-emerald-500 rounded cursor-pointer" />
                  <span className="font-medium text-slate-200">{habit.title}</span>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-950 text-emerald-400 rounded-full border border-emerald-800/50">
                  🔥 {habit.streak} day streak
                </span>
              </div>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}

export default App;