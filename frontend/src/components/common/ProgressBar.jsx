import React from 'react';

export const ProgressBar = ({
  value = 0,
  max = 100,
  variant, // 'auto' | 'blue' | 'pink' | 'green' | 'yellow'
  height = 'h-3',
  showLabel = true,
  labelPrefix = '',
  className = ''
}) => {
  const numValue = Number(value) || 0;
  const numMax = Number(max) || 100;
  const percentage = numMax > 0 ? Math.min(Math.max((numValue / numMax) * 100, 0), 100) : 0;
  const rawPercentage = numMax > 0 ? Math.round((numValue / numMax) * 100) : 0;

  // Xác định màu sắc theo mức độ hoặc variant
  const getColorClass = () => {
    if (variant === 'pink') return 'bg-[#FFC6FF]';
    if (variant === 'blue') return 'bg-[#A0C4FF]';
    if (variant === 'green') return 'bg-[#CAFFBF]';

    // Auto cảnh báo ngân sách
    if (rawPercentage >= 100) {
      return 'bg-rose-400'; // Đã vượt ngân sách
    }
    if (rawPercentage >= 80) {
      return 'bg-[#FFD6A5]'; // Cảnh báo chạm 80% (cam đào)
    }
    return 'bg-[#A0C4FF]'; // An toàn (xanh pastel)
  };

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center text-xs font-semibold mb-1.5">
          <span className="text-slate-500">{labelPrefix}</span>
          <span
            className={`${
              rawPercentage >= 100
                ? 'text-rose-600 font-bold'
                : rawPercentage >= 80
                ? 'text-amber-600 font-bold'
                : 'text-slate-600'
            }`}
          >
            {rawPercentage}%
          </span>
        </div>
      )}
      <div className={`w-full bg-slate-100/90 rounded-full overflow-hidden ${height} p-0.5`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${getColorClass()}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;

