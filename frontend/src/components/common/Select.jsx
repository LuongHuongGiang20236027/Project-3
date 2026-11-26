import React, { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

export const Select = forwardRef(
  (
    {
      label,
      error,
      options = [],
      children,
      icon: Icon,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-bold text-slate-600 uppercase tracking-wider"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {Icon && (
            <div className="absolute left-4 text-slate-400 pointer-events-none flex items-center justify-center">
              <Icon size={18} />
            </div>
          )}
          <select
            ref={ref}
            id={selectId}
            className={`w-full appearance-none px-4 py-3 rounded-2xl bg-slate-50/80 border text-slate-800 text-sm font-medium transition-all duration-200 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#A0C4FF] focus:border-transparent cursor-pointer ${
              Icon ? 'pl-11' : ''
            } pr-10 ${
              error
                ? 'border-rose-300 bg-rose-50/30'
                : 'border-slate-200/80 hover:border-slate-300'
            } ${className}`}
            {...props}
          >
            {options.length > 0
              ? options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <div className="absolute right-4 text-slate-400 pointer-events-none flex items-center justify-center">
            <ChevronDown size={18} />
          </div>
        </div>
        {error && <p className="text-xs text-rose-500 font-semibold">{error}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';
export default Select;

