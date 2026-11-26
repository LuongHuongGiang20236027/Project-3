import React from 'react';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-[#A0C4FF] hover:bg-[#8ebbff] text-slate-800 shadow-sm active:scale-98',
  pink: 'bg-[#FFC6FF] hover:bg-[#ffb0ff] text-slate-800 shadow-sm active:scale-98',
  secondary: 'bg-slate-100 hover:bg-slate-200 text-slate-700 active:scale-98',
  danger: 'bg-rose-100 hover:bg-rose-200 text-rose-700 border border-rose-200 active:scale-98',
  outline: 'border-2 border-[#A0C4FF] text-slate-700 hover:bg-[#A0C4FF]/15 active:scale-98',
  ghost: 'text-slate-600 hover:bg-slate-100 active:scale-98',
  success: 'bg-[#CAFFBF] hover:bg-[#bbfdae] text-slate-800 shadow-sm active:scale-98',
};

const SIZES = {
  sm: 'px-4 py-2 text-xs rounded-2xl font-bold gap-1.5 h-9',
  md: 'px-5 py-2.5 text-sm rounded-2xl font-bold gap-2 h-11',
  lg: 'px-6 py-3 text-sm rounded-2xl font-bold gap-2.5 h-12',
};

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  icon: Icon,
  type = 'button',
  onClick,
  ...props
}) => {
  const variantClass = VARIANTS[variant] || VARIANTS.primary;
  const sizeClass = SIZES[size] || SIZES.md;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`inline-flex items-center justify-center whitespace-nowrap shrink-0 text-center transition-all duration-200 select-none ${variantClass} ${sizeClass} ${
        disabled || loading ? 'opacity-60 cursor-not-allowed transform-none' : 'cursor-pointer'
      } ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="animate-spin shrink-0" size={size === 'sm' ? 14 : 18} />
      ) : Icon ? (
        <Icon className="shrink-0" size={size === 'sm' ? 15 : 18} />
      ) : null}
      <span className="whitespace-nowrap">{children}</span>
    </button>
  );
};

export default Button;

