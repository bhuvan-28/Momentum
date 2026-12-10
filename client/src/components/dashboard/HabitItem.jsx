import { CheckIcon } from '../common/Icons';

export const HabitItem = ({ habit, onToggle, onDelete }) => {
  const isCompleted = habit.completed;

  return (
    <div
      onClick={() => onToggle && onToggle(habit)}
      className={`group flex items-center justify-between p-3.5 rounded-lg border transition-all cursor-pointer select-none ${
        isCompleted
          ? 'bg-[#18181B]/80 border-[#27272A] hover:border-[#3F3F46]'
          : 'bg-[#121214] border-[#27272A]/70 hover:border-[#3F3F46]'
      }`}
    >
      {/* Left: Custom Checkbox + Title & Tag */}
      <div className="flex items-center gap-3.5 min-w-0">
        <button
          type="button"
          aria-checked={isCompleted}
          className={`w-[18px] h-[18px] rounded-[4px] flex items-center justify-center transition-all ${
            isCompleted
              ? 'bg-white border border-white text-black'
              : 'border border-[#3F3F46] bg-[#18181B] group-hover:border-[#71717A]'
          }`}
        >
          {isCompleted && <CheckIcon className="w-3 h-3 text-black stroke-[3.5]" />}
        </button>

        <div className="flex flex-col min-w-0">
          <span
            className={`text-sm font-medium tracking-tight truncate ${
              isCompleted ? 'text-white' : 'text-[#D4D4D8]'
            }`}
          >
            {habit.title}
          </span>
          {habit.description && (
            <span className="text-[11px] text-[#71717A] truncate font-sans">
              {habit.description}
            </span>
          )}
        </div>
      </div>

      {/* Right: Streak Pill & Delete Button */}
      <div className="flex items-center gap-2 shrink-0 ml-3">
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border text-xs font-mono transition-colors ${
            isCompleted
              ? 'bg-[#121214] border-[#27272A] text-[#D4D4D8]'
              : 'bg-[#18181B] border-[#27272A]/60 text-[#71717A]'
          }`}
        >
          <span className={isCompleted ? 'text-orange-400' : 'grayscale opacity-60'}>🔥</span>
          <span>{habit.streak || 1}d</span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete && onDelete(habit);
          }}
          title="Delete habit"
          aria-label={`Delete ${habit.title}`}
          className="p-1.5 rounded-[4px] border border-[#27272A]/70 text-[#71717A] hover:text-rose-400 hover:border-rose-900 hover:bg-rose-950/30 transition-colors cursor-pointer"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      </div>
    </div>
  );
};
