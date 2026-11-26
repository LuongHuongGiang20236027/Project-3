import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export const CustomSelect = ({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Chọn một mục...',
  icon: Icon,
  className = '',
  triggerClassName = '',
  error
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Tìm nhãn của option hiện tại
  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : value || placeholder;

  const handleSelect = (val) => {
    onChange(val);
    setIsOpen(false);
  };

  return (
    <div className={`w-full space-y-1.5 relative ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
          {label}
        </label>
      )}

      {/* Button trigger bo tròn góc mềm mại */}
      <div
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full px-4 py-2.5 rounded-2xl bg-slate-50/80 border text-slate-800 text-xs font-semibold flex items-center justify-between cursor-pointer transition-all duration-200 select-none hover:bg-white hover:border-[#A0C4FF] ${
          isOpen ? 'ring-2 ring-[#A0C4FF] border-transparent bg-white shadow-sm' : 'border-slate-200/80'
        } ${error ? 'border-rose-300 bg-rose-50/30' : ''} ${triggerClassName}`}
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          {Icon && (
            <div className="text-slate-400 shrink-0">
              <Icon size={18} />
            </div>
          )}
          <span className={`truncate ${value ? 'text-slate-800 font-bold' : 'text-slate-400 font-normal'}`}>
            {displayLabel}
          </span>
        </div>

        <div className="text-slate-400 shrink-0 ml-2">
          <ChevronDown
            size={18}
            className={`transition-transform duration-200 ${isOpen ? 'rotate-180 text-blue-600' : ''}`}
          />
        </div>
      </div>

      {/* DROPDOWN MENU PASTEL BO TRÒN GÓC */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50 p-2 bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-blue-100 animate-in fade-in zoom-in-95 duration-150 space-y-1">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <div
                key={opt.value}
                onClick={() => handleSelect(opt.value)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-[#BDE0FE]/40 text-[#1e4e8c]'
                    : 'text-slate-600 hover:bg-[#F0F6FF] hover:text-blue-700'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && <Check size={15} className="text-blue-700 stroke-[3]" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CustomSelect;

