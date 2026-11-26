import React from 'react';
import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from 'lucide-react';

const BADGE_TYPES = {
  INCOME: {
    label: 'Thu nhập',
    bg: 'bg-[#CAFFBF]/70 text-[#226117] border border-[#CAFFBF]',
    icon: ArrowDownLeft
  },
  EXPENSE: {
    label: 'Chi tiêu',
    bg: 'bg-[#FFCCD5]/70 text-[#9b1836] border border-[#FFCCD5]',
    icon: ArrowUpRight
  },
  TRANSFER: {
    label: 'Chuyển khoản',
    bg: 'bg-[#BDE0FE]/70 text-[#184e9b] border border-[#BDE0FE]',
    icon: ArrowLeftRight
  },
  BOTH: {
    label: 'Thu & Chi',
    bg: 'bg-[#FDFFB6]/80 text-[#6b5a03] border border-[#FDFFB6]',
    icon: null
  },
  warning: {
    label: 'Cảnh báo',
    bg: 'bg-[#FFD6A5]/80 text-[#854504] border border-[#FFD6A5]',
    icon: null
  },
  danger: {
    label: 'Vượt mức',
    bg: 'bg-rose-100 text-rose-700 border border-rose-200',
    icon: null
  }
};

export const Badge = ({
  type = 'default',
  label,
  showIcon = true,
  className = ''
}) => {
  const config = BADGE_TYPES[type] || {
    label: label || type,
    bg: 'bg-slate-100 text-slate-700 border border-slate-200',
    icon: null
  };

  const Icon = config.icon;
  const displayLabel = label || config.label;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold tracking-tight select-none ${config.bg} ${className}`}
    >
      {showIcon && Icon && <Icon size={13} className="stroke-[2.5]" />}
      <span>{displayLabel}</span>
    </span>
  );
};

export default Badge;

