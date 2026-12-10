import { LogoMark, PlusIcon } from '../common/Icons';
import { DEFAULT_SETTINGS } from '../../config/settings';

export const Header = ({ onNewHabitClick, streakCount = 0, activeTab = 'overview', onTabChange }) => {
  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date()).toUpperCase();

  return (
    <header className="sticky top-0 z-50 w-full h-16 bg-[#09090B]/90 backdrop-blur-md border-b border-[#27272A] px-6">
      <div className="max-w-[1280px] mx-auto h-full flex items-center justify-between">

        {/* Left: Logo & Navigation */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5 cursor-pointer">
            <LogoMark className="w-4 h-4" />
            <span className="font-bold text-sm tracking-[0.1em] text-white uppercase font-sans">
              MOMENTUM
            </span>
          </div>

          <div className="h-4 w-px bg-[#27272A]" />

          <nav className="flex items-center gap-1">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'history', label: 'History' },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => onTabChange && onTabChange(tab.id)}
                  className={`px-3 py-1 rounded-[4px] text-xs font-medium transition-all flex items-center cursor-pointer ${isActive
                    ? 'bg-[#18181B] text-white border border-[#27272A]'
                    : 'text-[#A1A1AA] hover:text-white'
                    }`}
                >
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white mr-1.5 inline-block" />
                  )}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Date, Streak, User Avatar & Action CTA */}
        <div className="flex items-center gap-3">
          {/* Date Chip */}
          <div className="flex items-center px-2.5 py-1 rounded-[4px] bg-[#121214] border border-[#27272A] text-[11px] font-mono font-medium tracking-wider text-[#D4D4D8]">
            TODAY, {todayFormatted}
          </div>

          {/* Streak Badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#121214] border border-[#27272A] text-[11px] font-mono font-medium tracking-wider text-[#D4D4D8]">
            <span>{streakCount} DAY RUN</span>
          </div>

          {/* User Avatar */}
          <div className="w-8 h-8 rounded-[4px] bg-[#121214] border border-[#27272A] flex items-center justify-center text-xs font-mono font-semibold text-white">
            {DEFAULT_SETTINGS.profileInitials}
          </div>

          {/* + New Habit CTA */}
          <button
            onClick={onNewHabitClick}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-white text-black text-xs font-bold tracking-wider uppercase hover:bg-neutral-200 transition-all cursor-pointer shadow-sm active:scale-95"
          >
            <PlusIcon className="w-3.5 h-3.5 stroke-[3]" />
            <span>NEW HABIT</span>
          </button>
        </div>

      </div>
    </header>
  );
};
