import { ActivityIcon, CheckCircleIcon, ZapIcon } from '../common/Icons';

export const CalendarMetricCards = ({
  totalLogs = 0,
  perfectDays = '0 / 0',
  unbrokenRun = '0 Days',
  monthLabel = new Date().toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
}) => {
  const metrics = [
    {
      label: `${monthLabel} TOTAL LOGS`,
      value: totalLogs,
      icon: <ActivityIcon className="w-4 h-4 text-[#71717A]" />,
    },
    {
      label: 'PERFECT 5/5 DAYS',
      value: perfectDays,
      icon: <CheckCircleIcon className="w-4 h-4 text-[#71717A]" />,
    },
    {
      label: 'UNBROKEN RUN',
      value: unbrokenRun,
      icon: <ZapIcon className="w-4 h-4 text-[#71717A]" />,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {metrics.map((metric, idx) => (
        <div
          key={idx}
          className="bg-[#121214] border border-[#27272A] rounded-lg p-3.5 flex items-center justify-between"
        >
          <div>
            <div className="text-[11px] font-mono text-[#71717A] tracking-wider uppercase">
              {metric.label}
            </div>
            <div className="text-xl sm:text-2xl font-bold font-mono text-white mt-1">
              {metric.value}
            </div>
          </div>

          <div className="w-8 h-8 rounded bg-[#18181B] border border-[#27272A] flex items-center justify-center">
            {metric.icon}
          </div>
        </div>
      ))}
    </div>
  );
};
