import { useState, useEffect } from 'react';
import {
  CheckIcon,
  EditIcon,
} from '../common/Icons';
import { saveDailyReflection } from '../../services/api';

export const DayTelemetryInspector = ({
  dateKey = '',
  dateTitle = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
  completionBadge = '0% COMPLETE',
  completedCount = 0,
  totalCount = 0,
  timezone = 'Local Time',
  habits = [],
  reflectionNote = '',
  canEditNote = true,
  onNoteChange,
}) => {
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNote, setSavedNote] = useState(() => {
    if (reflectionNote) return reflectionNote;
    if (dateKey) {
      return localStorage.getItem(`momentum_note_${dateKey}`) || '';
    }
    return '';
  });
  const [draftNote, setDraftNote] = useState(savedNote);

  useEffect(() => {
    const loaded = reflectionNote || (dateKey ? (localStorage.getItem(`momentum_note_${dateKey}`) || '') : '');
    setSavedNote(loaded);
    setDraftNote(loaded);
    setIsEditingNote(false);
  }, [dateKey, reflectionNote]);

  const handleSaveNote = async () => {
    if (!canEditNote) return;
    const trimmed = draftNote.trim();
    setIsSaving(true);
    if (dateKey) {
      if (trimmed) {
        localStorage.setItem(`momentum_note_${dateKey}`, trimmed);
      } else {
        localStorage.removeItem(`momentum_note_${dateKey}`);
      }
      try {
        await saveDailyReflection(dateKey, trimmed);
      } catch (err) {
        console.warn('Saved to localStorage, MongoDB sync failed:', err);
      }
    }
    setSavedNote(trimmed);
    setIsSaving(false);
    setIsEditingNote(false);
    if (onNoteChange) {
      onNoteChange(dateKey, trimmed);
    }
  };

  const handleCancelNote = () => {
    setDraftNote(savedNote);
    setIsEditingNote(false);
  };

  return (
    <div className="w-full bg-[#121214] border border-[#27272A] rounded-xl p-5 flex flex-col justify-between gap-5 shadow-sm">
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono text-[#71717A] tracking-wider uppercase font-medium">
            DAY SUMMARY
          </span>
          <span className="bg-white text-black text-[10px] font-mono font-bold px-2 py-0.5 rounded tracking-wider uppercase">
            {completionBadge}
          </span>
        </div>

        <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight mt-1">
          {dateTitle}
        </h2>

        <div className="flex items-center gap-2 text-xs font-mono text-[#A1A1AA] mt-0.5">
          <span>{completedCount} of {totalCount} completed</span>
          <span>•</span>
          <span>{totalCount - completedCount === 0 ? 'All habits done' : `${totalCount - completedCount} remaining`}</span>
        </div>
      </div>

      {/* Habits List for the Day */}
      <div>
        <div className="flex items-center justify-between pb-2 border-b border-[#27272A]/50 mb-3">
          <span className="text-[11px] font-mono text-[#71717A] tracking-wider uppercase font-medium">
            HABITS FOR THIS DAY
          </span>
          <span className="text-[11px] font-mono text-[#52525B]">
            {timezone}
          </span>
        </div>

        <div className="space-y-2">
          {habits.length === 0 && (
            <div className="text-xs text-[#71717A] font-mono p-3 bg-[#18181B] rounded-lg border border-[#27272A]/40 text-center">
              No habits scheduled for this date.
            </div>
          )}
          {habits.map((habit) => (
            <div
              key={habit.id}
              className="bg-[#18181B] border border-[#27272A]/40 rounded-lg p-3 flex items-start justify-between gap-3 transition-colors hover:border-[#3F3F46]"
            >
              <div className="flex items-start gap-2.5">
                <div
                  className={`w-4 h-4 rounded-[3px] mt-0.5 flex items-center justify-center shrink-0 transition-colors ${
                    habit.completed
                      ? 'bg-white text-black'
                      : 'border border-[#3F3F46] bg-transparent'
                  }`}
                >
                  {habit.completed && <CheckIcon className="w-3 h-3 text-black stroke-[3.5]" />}
                </div>

                <div>
                  <div className="text-sm font-semibold text-white leading-tight">
                    {habit.title}
                  </div>
                  {habit.note && (
                    <div className="text-xs text-[#71717A] font-mono mt-0.5 leading-snug">
                      {habit.note}
                    </div>
                  )}
                </div>
              </div>

              <div className="text-xs font-mono text-[#A1A1AA] shrink-0">
                {habit.time || '--:--'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Reflection Note */}
      <div>
        <div className="flex items-center justify-between pb-1.5 mb-2">
          <span className="text-[11px] font-mono text-[#71717A] tracking-wider uppercase font-medium">
            DAILY REFLECTION NOTE
          </span>
          {canEditNote && (
            <button
              onClick={() => {
                if (isEditingNote) {
                  handleCancelNote();
                } else {
                  setDraftNote(savedNote);
                  setIsEditingNote(true);
                }
              }}
              className="text-[#71717A] hover:text-white transition-colors cursor-pointer"
              title={isEditingNote ? 'Cancel' : 'Edit Note'}
            >
              <EditIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {canEditNote && isEditingNote ? (
          <div className="space-y-2">
            <textarea
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleSaveNote();
                }
              }}
              placeholder="What went well today? Any blockers or reflections?"
              className="w-full bg-[#18181B] border border-[#3F3F46] rounded-lg p-3 text-xs text-white placeholder-[#52525B] focus:outline-none focus:border-white font-sans leading-relaxed resize-none h-24"
              autoFocus
            />
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-[#52525B]">
                Ctrl + Enter to save
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCancelNote}
                  className="px-2.5 py-1 text-xs text-[#A1A1AA] hover:text-white cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveNote}
                  disabled={isSaving}
                  className="px-3 py-1 bg-white text-black font-semibold text-xs rounded-md cursor-pointer hover:bg-[#E4E4E7] transition-colors disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save Note'}
                </button>
              </div>
            </div>
          </div>
        ) : savedNote ? (
          <div
            onClick={canEditNote ? () => {
              setDraftNote(savedNote);
              setIsEditingNote(true);
            } : undefined}
            className={`bg-[#18181B] border border-[#27272A]/40 rounded-lg p-3 text-xs text-[#D4D4D8] leading-relaxed whitespace-pre-wrap ${
              canEditNote ? 'cursor-pointer hover:border-[#3F3F46] transition-colors' : ''
            }`}
            title={canEditNote ? 'Click to edit' : undefined}
          >
            {savedNote}
          </div>
        ) : canEditNote ? (
          <div
            onClick={() => {
              setDraftNote('');
              setIsEditingNote(true);
            }}
            className="bg-[#18181B] border border-dashed border-[#27272A] rounded-lg p-3 text-xs text-[#71717A] hover:text-[#A1A1AA] hover:border-[#3F3F46] cursor-pointer transition-colors"
          >
            + Add a reflection or note for this day...
          </div>
        ) : (
          <div className="bg-[#18181B] border border-[#27272A]/40 rounded-lg p-3 text-xs text-[#52525B] font-mono">
            No reflection recorded for this day.
          </div>
        )}
      </div>

      {/* Bottom Action CTA */}
      {canEditNote && (
        <div className="pt-2 border-t border-[#27272A]/60 flex items-center">
          <button
            onClick={() => {
              setDraftNote(savedNote);
              setIsEditingNote(true);
            }}
            className="text-xs text-[#A1A1AA] hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            <EditIcon className="w-3.5 h-3.5" />
            <span>{savedNote ? 'Edit note' : 'Write note'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
