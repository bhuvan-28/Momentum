import { useMemo } from 'react';
import { formatLocalDate } from '../../utils/date';

const DAYS = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun'];

export const ActivityHeatmap = ({ logs = [], totalCompletions, activePercentage }) => {
  // Compute dynamic stats from real logs if not explicitly passed
  const computedTotal = totalCompletions !== undefined
    ? totalCompletions
    : logs.filter(l => l.completed).length;

  const computedActivePercentage = activePercentage !== undefined
    ? activePercentage
    : (logs.length > 0
        ? Math.min(100, Math.round((new Set(logs.filter(l => l.completed).map(l => l.date)).size / 365) * 100))
        : 0);

  // Generate 52 weeks x 7 days data
  const gridData = useMemo(() => {
    const logMap = new Map();
    logs.forEach(log => {
      if (log.completed) {
        logMap.set(log.date, (logMap.get(log.date) || 0) + 1);
      }
    });

    const weeks = [];
    const today = new Date();
    // Monday-aligned calculation for the 52-week grid ending in current week
    const dayOfWeek = today.getDay(); // 0 is Sun, 1 is Mon...
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - (51 * 7) + diffToMonday);
    startDate.setHours(0, 0, 0, 0);

    let curDate = new Date(startDate);
    for (let w = 0; w < 52; w++) {
      const days = [];
      for (let d = 0; d < 7; d++) {
        const dateStr = formatLocalDate(curDate);
        const count = logMap.get(dateStr) || 0;

        days.push({
          date: dateStr,
          count,
          month: curDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
          dayOfMonth: curDate.getDate(),
        });
        curDate.setDate(curDate.getDate() + 1);
      }
      weeks.push(days);
    }
    return weeks;
  }, [logs]);

  // Determine month labels aligned to exact week columns where each month starts
  const monthLabelsByWeek = useMemo(() => {
    const labels = {};
    if (!gridData || gridData.length === 0) return labels;

    let lastLabelWeek = -5;

    gridData.forEach((week, wIdx) => {
      const firstOfMonthDay = week.find(d => d.dayOfMonth === 1);
      if (wIdx === 0) {
        labels[0] = week[0].month;
        lastLabelWeek = 0;
      } else if (firstOfMonthDay) {
        if (wIdx - lastLabelWeek >= 3 && wIdx <= 49) {
          labels[wIdx] = firstOfMonthDay.month;
          lastLabelWeek = wIdx;
        }
      }
    });

    return labels;
  }, [gridData]);

  // Color mapper for monochrome density
  const getCellBg = (count) => {
    if (count === 0) return 'bg-[#1C1C20] hover:ring-1 hover:ring-[#3F3F46]';
    if (count === 1) return 'bg-[#3F3F46] hover:ring-1 hover:ring-[#71717A]';
    if (count === 2) return 'bg-[#71717A] hover:ring-1 hover:ring-[#A1A1AA]';
    if (count === 3) return 'bg-[#A1A1AA] hover:ring-1 hover:ring-white';
    return 'bg-white hover:ring-1 hover:ring-white/80';
  };

  return (
    <div className="w-full bg-[#121214] border border-[#27272A] rounded-xl p-6 flex flex-col justify-between shadow-lg">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#27272A] gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-base font-bold text-white tracking-tight font-sans">
            Activity Heatmap
          </h2>
          <span className="text-xs text-[#71717A]">
            {computedTotal} check-ins across the past 52 weeks
          </span>
        </div>
        <div className="text-xs font-mono text-[#A1A1AA]">
          Total: <span className="text-white font-semibold">{computedActivePercentage}% Active</span>
        </div>
      </div>

      {/* Heatmap Matrix */}
      <div className="my-6 overflow-x-auto pb-2">
        <div className="min-w-[680px]">
          {/* Months header: aligned directly with each week column */}
          <div className="flex gap-2.5 items-center mb-1.5 select-none">
            {/* Same width spacer as the days column */}
            <div className="w-6 shrink-0" />

            {/* 52 Columns matching the grid below */}
            <div className="flex gap-[3px] flex-1">
              {gridData.map((week, wIdx) => {
                const label = monthLabelsByWeek[wIdx];
                return (
                  <div key={wIdx} className="flex-1 relative h-3.5">
                    {label && (
                      <span className="absolute left-0 top-0 text-[10px] font-mono tracking-wider text-[#71717A] whitespace-nowrap">
                        {label}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grid with days column */}
          <div className="flex gap-2.5 items-start">
            {/* Days of week axis */}
            <div className="flex flex-col justify-between h-[88px] text-[10px] font-mono text-[#71717A] pt-0.5 select-none w-6 shrink-0">
              {DAYS.map((day, idx) => (
                <span key={idx} className="h-[10px] leading-[10px]">{day}</span>
              ))}
            </div>

            {/* 52 Columns Grid */}
            <div className="flex gap-[3px] flex-1">
              {gridData.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-[3px] flex-1">
                  {week.map((day, dIdx) => (
                    <div
                      key={dIdx}
                      title={`${day.date}: ${day.count} completed`}
                      className={`h-[10px] rounded-[2px] transition-colors cursor-pointer ${getCellBg(day.count)}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer / Legend */}
      <div className="pt-4 border-t border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#71717A] font-mono">
        <div className="flex items-center gap-2">
          <span>Completed habits:</span>
          <span className="text-[11px]">Less</span>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#1C1C20]" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#3F3F46]" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#71717A]" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#A1A1AA]" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-white" />
          </div>
          <span className="text-[11px] text-[#D4D4D8]">More</span>
        </div>
      </div>

    </div>
  );
};
