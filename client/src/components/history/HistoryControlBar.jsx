import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from '../common/Icons';

export const HistoryControlBar = ({
  currentMonth = new Date().toLocaleDateString('en-US', { month: 'long' }),
  currentYear = new Date().getFullYear(),
  onPrevMonth,
  onNextMonth,
  onJumpToCurrent
}) => {
  return (
    <div className="w-full bg-[#121214] border border-[#27272A] rounded-xl p-3 flex items-center justify-between shadow-sm">
      {/* Month Navigator & Today Button */}
      <div className="flex items-center gap-2">
        <div className="flex items-center bg-[#09090B] border border-[#27272A] rounded-lg px-2 py-1">
          <button
            onClick={onPrevMonth}
            className="p-1 rounded text-[#71717A] hover:text-white hover:bg-[#18181B] transition-colors cursor-pointer"
            title="Previous Month"
          >
            <ChevronLeftIcon className="w-3.5 h-3.5" />
          </button>
          
          <div className="px-3 flex items-center gap-1.5 select-none">
            <span className="text-white text-xs sm:text-sm font-bold tracking-tight">
              {currentMonth}
            </span>
            <span className="text-[#71717A] text-xs sm:text-sm font-mono">
              {currentYear}
            </span>
          </div>

          <button
            onClick={onNextMonth}
            className="p-1 rounded text-[#71717A] hover:text-white hover:bg-[#18181B] transition-colors cursor-pointer"
            title="Next Month"
          >
            <ChevronRightIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={onJumpToCurrent}
          className="px-3 py-1.5 bg-[#09090B] border border-[#27272A] hover:border-[#3F3F46] hover:bg-[#18181B] text-[#D4D4D8] text-xs font-mono font-medium tracking-wider uppercase rounded-lg transition-colors active:scale-95 cursor-pointer"
        >
          TODAY
        </button>
      </div>
    </div>
  );
};
