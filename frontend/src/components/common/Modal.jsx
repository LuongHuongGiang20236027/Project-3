import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const THEMES = {
  default: { bar: 'from-[#A0C4FF] via-[#FFC6FF] to-[#CAFFBF]', tint: 'from-[#EEF4FF]' },
  expense: { bar: 'from-[#FFB3C6] via-[#FFC6FF] to-[#FFD6A5]', tint: 'from-[#FFEEF3]' },
  income: { bar: 'from-[#CAFFBF] via-[#BDE0FE] to-[#A0C4FF]', tint: 'from-[#EEFBEA]' },
  transfer: { bar: 'from-[#A0C4FF] via-[#BDB2FF] to-[#FFC6FF]', tint: 'from-[#EEF3FF]' },
};

export const Modal = ({ isOpen, onClose, title, children, footer, maxWidth = 'max-w-lg', accent = 'default' }) => {
  const theme = THEMES[accent] || THEMES.default;
  // Lắng nghe phím ESC để đóng modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop mờ nhẹ */}
      <div
        className="fixed inset-0 bg-slate-900/25 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal Dialog Card */}
      <div
        className={`relative w-full ${maxWidth} bg-white rounded-3xl shadow-2xl border border-white/70 z-10 transition-all transform animate-in zoom-in-95 duration-200 overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dải màu pastel trên cùng */}
        <div className={`h-2 w-full bg-gradient-to-r ${theme.bar}`} />
        {/* Quầng màu mờ phía trên */}
        <div className={`absolute inset-x-0 top-2 h-32 bg-gradient-to-b ${theme.tint} to-transparent pointer-events-none`} />

        <div className="relative p-6">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100/90">
            <h3 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2.5">
              <span className={`w-2.5 h-7 rounded-full bg-gradient-to-b ${theme.bar}`} />
              {title}
            </h3>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-white/80 rounded-full transition-colors"
              title="Đóng (ESC)"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="max-h-[70vh] overflow-y-auto -mx-3 px-3 -my-2 py-2">
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Modal;

