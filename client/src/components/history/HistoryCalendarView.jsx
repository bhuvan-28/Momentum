import { useState, useEffect, useMemo } from 'react';
import { HistoryControlBar } from './HistoryControlBar';
import { CalendarGridMatrix } from './CalendarGridMatrix';
import { CalendarMetricCards } from './CalendarMetricCards';
import { DayTelemetryInspector } from './DayTelemetryInspector';
import { fetchReflections } from '../../services/api';
import { formatLocalDate } from '../../utils/date';

const getHabitsForDate = (habits, dateStr, dayCompletedSet) =>
  habits.filter((h) => {
    if (dayCompletedSet.has(h._id)) return true;
    if (!h.createdAt) return true;
    return formatLocalDate(new Date(h.createdAt)) <= dateStr;
  });

export const HistoryCalendarView = ({ habits = [], logs = [] }) => {
  const today = useMemo(() => new Date(), []);
  const todayStr = useMemo(() => formatLocalDate(today), [today]);

  // View date controls the month and year currently displayed
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(String(today.getDate()).padStart(2, '0'));
  const [selectedDateFull, setSelectedDateFull] = useState(
    today.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  );

  const currentYear = viewDate.getFullYear();
  const currentMonth = viewDate.toLocaleDateString('en-US', { month: 'long' });
  const currentMonthNum = String(viewDate.getMonth() + 1).padStart(2, '0');

  const [noteRevision, setNoteRevision] = useState(0);
  const [reflectionsMap, setReflectionsMap] = useState({});

  useEffect(() => {
    let isMounted = true;
    fetchReflections()
      .then((data) => {
        if (!isMounted) return;
        const map = {};
        (data || []).forEach((item) => {
          if (item.date && item.note) {
            map[item.date] = item.note;
            localStorage.setItem(`momentum_note_${item.date}`, item.note);
          }
        });
        setReflectionsMap(map);
      })
      .catch((err) => {
        console.warn('Failed to load reflections from MongoDB, using local cache:', err);
      });
    return () => {
      isMounted = false;
    };
  }, [noteRevision]);

  // Month navigation handlers
  const handlePrevMonth = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleJumpToCurrent = () => {
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDay(String(now.getDate()).padStart(2, '0'));
    setSelectedDateFull(
      now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    );
  };

  // Dynamically generate the full calendar matrix for the currently viewed month
  const dynamicDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay(); // 0 is Sun, 1 is Mon
    const startDayIndex = (firstDay + 6) % 7; // Convert to Mon-first (0 is Mon)

    const days = [];

    // 1. Previous month trailing days
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    for (let i = startDayIndex - 1; i >= 0; i--) {
      days.push({
        dayNumber: String(daysInPrevMonth - i).padStart(2, '0'),
        isTrailing: true,
        trailingSub: '0/0',
      });
    }

    // 2. Active month days
    for (let d = 1; d <= daysInMonth; d++) {
      const dayNumStr = String(d).padStart(2, '0');
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${dayNumStr}`;
      const dateObj = new Date(year, month, d);

      const isToday = dateStr === todayStr;
      const isPending = dateStr > todayStr;

      const dayCompletedSet = new Set(
        logs.filter((l) => l.date === dateStr && l.completed).map((l) => l.habit)
      );
      const dayHabits = getHabitsForDate(habits, dateStr, dayCompletedSet);
      const totalHabits = dayHabits.length;
      const completedCount = dayCompletedSet.size;
      const hasNote = Boolean(reflectionsMap[dateStr] || localStorage.getItem(`momentum_note_${dateStr}`));

      days.push({
        dayNumber: dayNumStr,
        dateStr,
        dateFull: dateObj.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        completedUnits: completedCount,
        totalHabits,
        badge: isPending ? 'Pending' : `${completedCount}/${totalHabits}`,
        percentage: isToday && totalHabits > 0
          ? `${completedCount}/${totalHabits} (${Math.round((completedCount / totalHabits) * 100)}%)`
          : undefined,
        isToday,
        isPending,
        hasNote,
      });
    }

    // 3. Next month trailing days to complete full grid rows (minimum 35 cells)
    const remaining = (7 - (days.length % 7)) % 7;
    const targetLength = days.length + remaining < 35 ? 35 : days.length + remaining;
    let nextD = 1;
    while (days.length < targetLength) {
      days.push({
        dayNumber: String(nextD).padStart(2, '0'),
        isTrailing: true,
        trailingSub: '0/0',
      });
      nextD++;
    }

    return days;
  }, [viewDate, habits, logs, todayStr, noteRevision, reflectionsMap]);

  const selectedDateKey = `${currentYear}-${currentMonthNum}-${selectedDay}`;

  // Compute inspector habit trace for the selected day
  const inspectedHabits = useMemo(() => {
    if (habits.length === 0) return [];

    const dayCompletedSet = new Set(
      logs.filter((l) => l.date === selectedDateKey && l.completed).map((l) => l.habit)
    );

    const isFuture = selectedDateKey > todayStr;
    const dayHabits = isFuture
      ? habits
      : getHabitsForDate(habits, selectedDateKey, dayCompletedSet);

    return dayHabits.map((h) => ({
      id: h._id,
      title: h.title,
      note: h.description,
      completed: dayCompletedSet.has(h._id),
      time: dayCompletedSet.has(h._id) ? '07:30 AM' : isFuture ? '--:--' : 'Skipped',
    }));
  }, [habits, logs, selectedDateKey, todayStr]);

  const selectedCompletedCount = inspectedHabits.filter((h) => h.completed).length;
  const isSelectedPending = selectedDateKey > todayStr;
  const completionBadge = isSelectedPending
    ? 'PENDING'
    : `${inspectedHabits.length > 0 ? Math.round((selectedCompletedCount / inspectedHabits.length) * 100) : 0}% COMPLETE`;

  // Day selection in calendar grid
  const handleSelectDay = (cell) => {
    setSelectedDay(cell.dayNumber);
    setSelectedDateFull(cell.dateFull);
  };

  // Month metric totals
  const totalMonthCompletions = logs.filter(
    (l) => l.date?.startsWith(`${currentYear}-${currentMonthNum}`) && l.completed
  ).length;

  const activeMonthDays = dynamicDays.filter((d) => !d.isTrailing);
  const elapsedDays = activeMonthDays.filter((d) => !d.isPending);
  const perfectDaysCount = elapsedDays.filter(
    (d) => d.totalHabits > 0 && d.completedUnits === d.totalHabits
  ).length;

  const handleNoteChange = (date, note) => {
    setReflectionsMap((prev) => {
      const next = { ...prev };
      if (note) {
        next[date] = note;
      } else {
        delete next[date];
      }
      return next;
    });
    setNoteRevision((prev) => prev + 1);
  };

  return (
    <main className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* 1. Month Navigator Bar */}
      <HistoryControlBar
        currentMonth={currentMonth}
        currentYear={currentYear}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onJumpToCurrent={handleJumpToCurrent}
      />

      {/* 2. Main History Content: Calendar Grid + Day Summary Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column (8 cols): Calendar Grid Matrix + Bottom Metric Cards */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <CalendarGridMatrix
            days={dynamicDays}
            selectedDay={selectedDay}
            onSelectDay={handleSelectDay}
          />

          <CalendarMetricCards
            totalLogs={totalMonthCompletions}
            perfectDays={`${perfectDaysCount} / ${elapsedDays.length || activeMonthDays.length}`}
            unbrokenRun={`${Math.max(...habits.map((h) => h.streak || 0), 0)} Days`}
            monthLabel={viewDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}
          />
        </div>

        {/* Right Column (4 cols): Day Summary Inspector */}
        <div className="lg:col-span-4">
          <DayTelemetryInspector
            dateKey={selectedDateKey}
            dateTitle={selectedDateFull}
            completionBadge={completionBadge}
            completedCount={selectedCompletedCount}
            totalCount={inspectedHabits.length}
            habits={inspectedHabits}
            reflectionNote={reflectionsMap[selectedDateKey] || ''}
            canEditNote={selectedDateKey === todayStr}
            onNoteChange={handleNoteChange}
          />
        </div>
      </div>
    </main>
  );
};
