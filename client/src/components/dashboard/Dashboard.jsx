import { useState, useEffect } from 'react';
import { ActivityHeatmap } from './ActivityHeatmap';
import { ActiveHabitsList } from './ActiveHabitsList';
import { fetchReflectionByDate, saveDailyReflection } from '../../services/api';
import { formatLocalDate } from '../../utils/date';
import { DEFAULT_SETTINGS } from '../../config/settings';

export const Dashboard = ({
  habits = [],
  logs = [],
  onToggleHabit,
  onDeleteHabit,
}) => {
  const todayStr = formatLocalDate(new Date());
  const [note, setNote] = useState('');
  const [savedNote, setSavedNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    let active = true;
    fetchReflectionByDate(todayStr)
      .then((data) => {
        if (active) {
          const text = data?.note || '';
          setNote(text);
          setSavedNote(text);
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, [todayStr]);

  const handleSaveReflection = async () => {
    setSaving(true);
    setStatus('');
    try {
      const res = await saveDailyReflection(todayStr, note);
      const text = res?.note ?? note.trim();
      setNote(text);
      setSavedNote(text);
      setStatus('Saved');
      setTimeout(() => setStatus(''), 2500);
    } catch {
      setStatus('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const completedLogs = logs.filter(l => l.completed);
  const completedLogsCount = completedLogs.length;
  const activeDaysCount = new Set(completedLogs.map(l => l.date)).size;
  const activePercentage = activeDaysCount > 0
    ? Math.min(100, Math.round((activeDaysCount / 365) * 100))
    : 0;

  const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak || 0), 0);

  const windowDays = DEFAULT_SETTINGS.consistencyWindowDays;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - windowDays);
  const cutoffStr = formatLocalDate(cutoff);
  const pastWindowCount = completedLogs.filter(l => l.date >= cutoffStr).length;
  const consistencyRate = habits.length > 0
    ? Math.min(100, Math.round((pastWindowCount / (habits.length * windowDays)) * 100))
    : 0;

  const quickStats = [
    { label: 'BEST STREAK', value: bestStreak, unit: 'DAYS' },
    { label: 'TOTAL CHECK-INS', value: completedLogsCount, unit: 'LOGS' },
    { label: `${windowDays}-DAY CONSISTENCY`, value: `${consistencyRate}%`, unit: 'RATE' },
    { label: 'ACTIVE DAYS', value: activeDaysCount, unit: 'DAYS' },
  ];

  const isDirty = note.trim() !== savedNote.trim();

  return (
    <main className="w-full max-w-[1280px] mx-auto px-6 py-8 flex flex-col gap-6">
      {/* Top Row: Activity Heatmap & Active Habits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 flex">
          <ActivityHeatmap
            logs={logs}
            totalCompletions={completedLogsCount}
            activePercentage={activePercentage}
          />
        </div>

        <div className="lg:col-span-4 flex">
          <ActiveHabitsList
            habits={habits}
            onToggleHabit={onToggleHabit}
            onDeleteHabit={onDeleteHabit}
          />
        </div>
      </div>

      {/* Bottom Row: Quick Stats & Today's Reflection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          {quickStats.map((stat) => (
            <div
              key={stat.label}
              className="bg-[#121214] border border-[#27272A] rounded-xl p-5 flex flex-col justify-between shadow-lg"
            >
              <span className="text-[11px] font-mono text-[#71717A] tracking-wider uppercase">
                {stat.label}
              </span>
              <div className="flex items-baseline gap-2 mt-3">
                <span className="text-3xl font-bold font-mono text-white tracking-tight">
                  {stat.value}
                </span>
                <span className="text-xs font-mono text-[#71717A]">
                  {stat.unit}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-6 bg-[#121214] border border-[#27272A] rounded-xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between pb-3 border-b border-[#27272A] mb-3">
            <h2 className="text-base font-bold text-white tracking-tight font-sans">
              Today&apos;s Reflection
            </h2>
            <span className="text-[11px] font-mono text-[#71717A]">
              {todayStr}
            </span>
          </div>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Jot down a quick note about today's progress..."
            rows={4}
            className="w-full flex-1 bg-[#18181B] border border-[#27272A] rounded-lg p-3 text-sm text-white placeholder-[#52525B] focus:outline-none focus:border-[#52525B] resize-none font-sans"
          />

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#27272A]">
            <span className="text-xs font-mono text-[#A1A1AA]">
              {status}
            </span>
            <button
              type="button"
              onClick={handleSaveReflection}
              disabled={saving || !isDirty}
              className="px-4 py-1.5 rounded-[6px] bg-white text-black text-xs font-mono font-semibold uppercase tracking-wider hover:bg-[#E4E4E7] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Note'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
