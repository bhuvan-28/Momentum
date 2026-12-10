import { HabitItem } from './HabitItem';

export const ActiveHabitsList = ({ habits = [], onToggleHabit, onDeleteHabit }) => {
  const total = habits.length;
  const completedCount = habits.filter(h => h.completed).length;
  const completionPercent = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  return (
    <div className="w-full bg-[#121214] border border-[#27272A] rounded-xl p-6 flex flex-col justify-between shadow-lg">
      
      {/* Header */}
      <div>
        <div className="flex items-center justify-between pb-4 border-b border-[#27272A] mb-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-white tracking-tight font-sans">
              Active Habits
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white text-xs font-mono">
              {total} Today
            </span>
          </div>
        </div>

        {/* Habit Checklist items */}
        <div className="flex flex-col gap-2.5">
          {habits.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#71717A] font-mono">
              No active habits. Click + New Habit to get started.
            </div>
          ) : (
            habits.map((habit) => (
              <HabitItem
                key={habit._id || habit.id}
                habit={habit}
                onToggle={onToggleHabit}
                onDelete={onDeleteHabit}
              />
            ))
          )}
        </div>
      </div>

      {/* Completion Rate Footer */}
      <div className="pt-4 border-t border-[#27272A] mt-4 flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#71717A]">Completion Rate</span>
          <span className="font-mono font-semibold text-white">
            {completionPercent}% Completed
          </span>
        </div>
        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-[#18181B] rounded-full overflow-hidden border border-[#27272A]">
          <div
            className="h-full bg-white transition-all duration-300 rounded-full"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>

    </div>
  );
};
