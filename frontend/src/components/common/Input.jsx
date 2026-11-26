import React, { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export const Input = forwardRef(
  (
    {
      label,
      error,
      helperText,
      icon: Icon,
      type = 'text',
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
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
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            className={`w-full px-4 py-3 rounded-2xl bg-slate-50/80 border text-slate-800 text-sm font-medium placeholder:text-slate-400 placeholder:font-normal transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#A0C4FF] focus:border-transparent ${
              Icon ? 'pl-11' : ''
            } ${
              isPassword ? 'pr-11' : ''
            } ${
              error
                ? 'border-rose-300 bg-rose-50/30 focus:ring-rose-300'
                : 'border-slate-200/80 hover:border-slate-300'
            } ${className}`}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100/80 rounded-xl transition-colors cursor-pointer select-none"
              title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>
        {error && <p className="text-xs text-rose-500 font-semibold">{error}</p>}
        {helperText && !error && (
          <p className="text-xs text-slate-400">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
