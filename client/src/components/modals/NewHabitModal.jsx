import { useState, useEffect } from 'react';
import { CloseIcon } from '../common/Icons';

const CATEGORIES = [
  { id: 'PHYSICAL', label: 'Health & Fitness' },
  { id: 'COGNITIVE', label: 'Mind & Focus' },
  { id: 'CRAFT', label: 'Work & Learning' },
  { id: 'RECOVERY', label: 'Rest & Recovery' },
  { id: 'MINDFULLNESS', label: 'Personal & Habits' },
];

const CADENCES = ['Daily', 'Weekdays', 'Weekends'];

export const NewHabitModal = ({ isOpen, onClose, onHabitCreated }) => {
  const [habitName, setHabitName] = useState('');
  const [category, setCategory] = useState('PHYSICAL');
  const [cadence, setCadence] = useState('Daily');
  const [targetTime, setTargetTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setHabitName('');
      setCategory('PHYSICAL');
      setCadence('Daily');
      setTargetTime('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!habitName.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onHabitCreated({
        title: habitName.trim(),
        description: `${cadence.toUpperCase()}${targetTime ? ` • ${targetTime}` : ''}`,
        category,
        domain: category,
        frequency: cadence,
        time: targetTime,
        streak: 0,
      });
      onClose();
    } catch (err) {
      console.error('Failed to create habit:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-[#121214] border border-[#27272A] rounded-xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-[#27272A] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Create New Habit
            </h2>
            <p className="text-xs text-[#71717A] mt-0.5">
              Set up a daily routine you want to track consistently.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-[#71717A] hover:text-white hover:bg-[#18181B] transition-colors cursor-pointer"
            title="Close"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* Habit Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D4D4D8]">
              Habit Name
            </label>
            <input
              type="text"
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              placeholder="e.g. Morning Run, Read 20 pages, Meditate"
              autoFocus
              className="w-full bg-[#18181B] border border-[#27272A] rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-[#52525B] focus:outline-none focus:border-white transition-colors"
            />
          </div>

          {/* Category Chips */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D4D4D8]">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white text-black font-semibold'
                        : 'bg-[#18181B] text-[#A1A1AA] border border-[#27272A] hover:text-white hover:border-[#3F3F46]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Frequency & Time Row */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D4D4D8]">
                Frequency
              </label>
              <select
                value={cadence}
                onChange={(e) => setCadence(e.target.value)}
                className="w-full bg-[#18181B] border border-[#27272A] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white transition-colors cursor-pointer"
              >
                {CADENCES.map((c) => (
                  <option key={c} value={c} className="bg-[#18181B] text-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D4D4D8]">
                Time (Optional)
              </label>
              <input
                type="text"
                value={targetTime}
                onChange={(e) => setTargetTime(e.target.value)}
                placeholder="e.g. 07:30 AM"
                className="w-full bg-[#18181B] border border-[#27272A] rounded-lg px-3 py-2 text-xs text-white placeholder-[#52525B] focus:outline-none focus:border-white transition-colors"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-[#27272A] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-[#A1A1AA] hover:text-white hover:bg-[#18181B] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!habitName.trim() || isSubmitting}
              className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-all shadow-sm active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? 'Creating...' : 'Create Habit'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
