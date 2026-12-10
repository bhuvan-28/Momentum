import { DEFAULT_SETTINGS } from '../../config/settings';

export const CalendarGridMatrix = ({
  days = [],
  selectedDay = '24',
  onSelectDay
}) => {
  const weekdays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  return (
    <div className="w-full bg-[#121214] border border-[#27272A] rounded-lg p-5 flex flex-col shadow-sm">
      {/* Top Legend & Target Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#27272A]/60">
        <div className="flex items-center gap-4 text-xs font-mono text-[#A1A1AA]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-white rounded-xs inline-block" />
            <span>Executed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#27272A] rounded-xs inline-block" />
            <span>Skipped</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 border border-[#71717A] rounded-xs inline-block" />
            <span>Rest Scheduled</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A1A1AA] inline-block" />
            <span>Note</span>
          </div>
        </div>

        <div className="text-xs font-mono">
          <span className="text-[#71717A]">STANDARD TARGET: </span>
          <span className="text-white font-medium">{DEFAULT_SETTINGS.standardTarget} Units/Day</span>
        </div>
      </div>

      {/* Weekday Column Headers */}
      <div className="grid grid-cols-7 gap-1.5 pt-3 pb-2">
        {weekdays.map((day) => (
          <div
            key={day}
            className="text-center text-[11px] font-mono font-medium text-[#71717A] tracking-wider uppercase"
          >
            {day}
          </div>
        ))}
      </div>

      {/* 5-Week Grid Matrix */}
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((cell, idx) => {
          const isSelected = selectedDay === cell.dayNumber && !cell.isTrailing;
          const isToday = cell.isToday;
          const isPending = cell.isPending;
          const isTrailing = cell.isTrailing;

          return (
            <button
              key={idx}
              onClick={() => !isTrailing && onSelectDay && onSelectDay(cell)}
              disabled={isTrailing}
              className={`min-h-[82px] sm:min-h-[92px] p-2 rounded-md flex flex-col justify-between text-left transition-all ${
                isSelected
                  ? 'border-2 border-white bg-[#18181B] shadow-[0_0_15px_rgba(255,255,255,0.06)]'
                  : isTrailing
                  ? 'border border-[#27272A]/30 bg-[#09090B]/40 opacity-40 cursor-default'
                  : 'border border-[#27272A]/70 bg-[#09090B] hover:border-[#3F3F46] hover:bg-[#18181B]/50 cursor-pointer'
              }`}
            >
              {/* Cell Header: Day Number, Note Dot & Ratio Badge */}
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs sm:text-sm font-mono ${
                      isSelected
                        ? 'font-bold text-white flex items-center gap-1'
                        : isTrailing
                        ? 'text-[#3F3F46]'
                        : isPending
                        ? 'text-[#71717A]'
                        : 'font-semibold text-white'
                    }`}
                  >
                    {cell.dayLabel || cell.dayNumber}
                  </span>
                  {cell.hasNote && !cell.isTrailing && (
                    <span
                      title="Has reflection note"
                      className="w-1.5 h-1.5 rounded-full bg-[#A1A1AA] inline-block shrink-0"
                    />
                  )}
                  {isToday && (
                    <span className="text-[10px] text-white font-mono font-bold tracking-tight">
                      • TODAY
                    </span>
                  )}
                </div>

                {/* Status Badge */}
                {cell.badge && (
                  <span
                    className={`text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      isSelected
                        ? 'text-[#D4D4D8] bg-[#27272A]/70'
                        : isPending
                        ? 'text-[#52525B] bg-[#18181B]'
                        : isTrailing
                        ? 'text-[#3F3F46]'
                        : 'text-[#A1A1AA] bg-[#18181B] border border-[#27272A]/40'
                    }`}
                  >
                    {cell.badge}
                  </span>
                )}
              </div>

              {/* Sub-label for selected/today */}
              {isSelected && cell.percentage && (
                <div className="text-[10px] font-mono text-[#A1A1AA] mt-0.5">
                  {cell.percentage}
                </div>
              )}

              {/* Bottom Habit Units Indicators */}
              <div className="flex items-center gap-1 mt-auto pt-2">
                {!isTrailing ? (
                  Array.from({ length: DEFAULT_SETTINGS.standardTarget }).map((_, dotIdx) => {
                    const isCompleted = dotIdx < (cell.completedUnits || 0);
                    if (isPending) {
                      return (
                        <span
                          key={dotIdx}
                          className="w-1.5 h-1.5 rounded-full border border-[#3F3F46] inline-block"
                        />
                      );
                    }
                    if (isCompleted) {
                      return (
                        <span
                          key={dotIdx}
                          className="w-1.5 h-1.5 rounded-full bg-white inline-block"
                        />
                      );
                    }
                    return (
                      <span
                        key={dotIdx}
                        className="w-1.5 h-1.5 rounded-full bg-[#27272A] inline-block"
                      />
                    );
                  })
                ) : (
                  <span className="text-[10px] font-mono text-[#3F3F46]">
                    {cell.trailingSub || '0/5'}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
