import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, ChevronDown, X } from 'lucide-react';

const DAYS_OF_WEEK = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const MONTHS = [
  'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
  'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
];

export const CustomDatePicker = ({
  label,
  value, // định dạng YYYY-MM-DD
  onChange,
  placeholder = 'Chọn ngày...',
  className = '',
  error
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMonthOpen, setIsMonthOpen] = useState(false);
  const [isYearOpen, setIsYearOpen] = useState(false);
  const containerRef = useRef(null);
  const monthMenuRef = useRef(null);
  const yearMenuRef = useRef(null);

  // Parse ngày khởi tạo
  const initialDate = value ? new Date(value) : new Date();
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setIsMonthOpen(false);
        setIsYearOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Đồng bộ viewMonth/viewYear khi value thay đổi
  useEffect(() => {
    if (value) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) {
        setViewMonth(d.getMonth());
        setViewYear(d.getFullYear());
      }
    }
  }, [value]);

  // Chuyển tháng
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((prev) => prev - 1);
    } else {
      setViewMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((prev) => prev + 1);
    } else {
      setViewMonth((prev) => prev + 1);
    }
  };

  // Tính toán các ngày trong tháng
  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfWeek = (year, month) => {
    const day = new Date(year, month, 1).getDay();
    // Chuyển Chủ nhật (0) thành 6, Thứ 2 (1) thành 0
    return day === 0 ? 6 : day - 1;
  };

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfWeek(viewYear, viewMonth);

  // Chọn ngày
  const handleSelectDay = (day) => {
    const m = String(viewMonth + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    const formatted = `${viewYear}-${m}-${d}`;
    onChange(formatted);
    setIsOpen(false);
  };

  // Định dạng hiển thị ra input
  const formatDisplay = (val) => {
    if (!val) return '';
    const parts = val.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`; // DD/MM/YYYY
    }
    return val;
  };

  // Năm hiện tại và danh sách năm để chọn
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 90 }, (_, i) => currentYear - i);

  return (
    <div className={`w-full space-y-1.5 relative ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
          {label}
        </label>
      )}

      {/* Input trigger */}
      <div
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full px-4 py-3 rounded-2xl bg-slate-50/80 border text-slate-800 text-sm font-medium flex items-center justify-between cursor-pointer transition-all duration-200 select-none hover:bg-white hover:border-[#A0C4FF] ${
          isOpen ? 'ring-2 ring-[#A0C4FF] border-transparent bg-white' : 'border-slate-200/80'
        } ${error ? 'border-rose-300 bg-rose-50/30' : ''}`}
      >
        <div className="flex items-center gap-3">
          <div className="text-slate-400">
            <Calendar size={18} />
          </div>
          <span className={value ? 'text-slate-800 font-bold' : 'text-slate-400 font-normal'}>
            {value ? formatDisplay(value) : placeholder}
          </span>
        </div>

        {value && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            className="p-1 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Xóa ngày"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* POPOVER CALENDAR PASTEL BO TRÒN GÓC */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 z-50 w-72 sm:w-80 p-4 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-blue-100 animate-in fade-in zoom-in-95 duration-150">
          {/* Header chọn Tháng & Năm */}
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-[#F0F6FF] rounded-xl transition-colors"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="flex items-center gap-2">
              {/* Chọn Tháng */}
              <div className="relative" ref={monthMenuRef}>
                <button
                  type="button"
                  onClick={() => {
                    setIsMonthOpen((prev) => !prev);
                    setIsYearOpen(false);
                  }}
                  className="bg-[#F0F6FF] text-blue-900 font-bold text-xs px-2.5 py-1.5 rounded-xl border border-[#BDE0FE]/50 outline-none cursor-pointer flex items-center gap-1 hover:bg-[#e0efff] transition-colors"
                >
                  <span>{MONTHS[viewMonth]}</span>
                  <ChevronDown
                    size={12}
                    className={`transition-transform duration-150 ${isMonthOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {isMonthOpen && (
                  <div className="absolute top-full left-0 mt-1.5 z-50 w-28 max-h-48 overflow-y-auto bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-blue-100 p-1.5 space-y-0.5">
                    {MONTHS.map((m, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setViewMonth(idx);
                          setIsMonthOpen(false);
                        }}
                        className={`w-full text-center py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          idx === viewMonth
                            ? 'bg-[#A0C4FF] text-blue-950 shadow-sm'
                            : 'text-slate-600 hover:bg-[#F0F6FF] hover:text-blue-800'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Chọn Năm (Đã bo tròn góc mềm mại cả nút bấm lẫn popup menu) */}
              <div className="relative" ref={yearMenuRef}>
                <button
                  type="button"
                  onClick={() => {
                    setIsYearOpen((prev) => !prev);
                    setIsMonthOpen(false);
                  }}
                  className="bg-[#FFF0F6] text-pink-900 font-bold text-xs px-2.5 py-1.5 rounded-xl border border-[#FFCCD5]/50 outline-none cursor-pointer flex items-center gap-1 hover:bg-[#ffe5f0] transition-colors"
                >
                  <span>{viewYear}</span>
                  <ChevronDown
                    size={12}
                    className={`transition-transform duration-150 ${isYearOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {isYearOpen && (
                  <div className="absolute top-full right-0 mt-1.5 z-50 w-24 max-h-48 overflow-y-auto bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-pink-100 p-1.5 space-y-0.5">
                    {years.map((y) => (
                      <button
                        key={y}
                        type="button"
                        onClick={() => {
                          setViewYear(y);
                          setIsYearOpen(false);
                        }}
                        className={`w-full text-center py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          y === viewYear
                            ? 'bg-[#FFCCD5] text-pink-950 shadow-sm'
                            : 'text-slate-600 hover:bg-[#FFF0F6] hover:text-pink-800'
                        }`}
                      >
                        {y}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-[#F0F6FF] rounded-xl transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Hàng các thứ trong tuần */}
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {DAYS_OF_WEEK.map((d) => (
              <span key={d} className="text-[11px] font-extrabold text-slate-400">
                {d}
              </span>
            ))}
          </div>

          {/* Lưới các ngày trong tháng */}
          <div className="grid grid-cols-7 gap-1">
            {/* Các ô trống đầu tháng */}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="h-8" />
            ))}

            {/* Các ngày trong tháng */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const m = String(viewMonth + 1).padStart(2, '0');
              const d = String(day).padStart(2, '0');
              const dateStr = `${viewYear}-${m}-${d}`;
              const isSelected = value === dateStr;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  className={`h-8 w-8 mx-auto rounded-full text-xs font-bold flex items-center justify-center transition-all select-none ${
                    isSelected
                      ? 'bg-gradient-to-tr from-[#A0C4FF] to-[#BDE0FE] text-blue-950 shadow-sm scale-105'
                      : 'text-slate-700 hover:bg-[#F0F6FF] hover:text-blue-700'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Footer nút hành động */}
          <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                const today = new Date();
                const m = String(today.getMonth() + 1).padStart(2, '0');
                const d = String(today.getDate()).padStart(2, '0');
                onChange(`${today.getFullYear()}-${m}-${d}`);
                setIsOpen(false);
              }}
              className="text-[#2d5fa6] hover:text-[#184583] transition-colors"
            >
              Hôm nay
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDatePicker;

