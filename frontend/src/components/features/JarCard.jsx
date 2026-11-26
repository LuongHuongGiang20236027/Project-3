import React from 'react';
import {
  PiggyBank,
  Shield,
  Home,
  Car,
  Smartphone,
  Plane,
  Gift,
  Sparkles,
  Zap,
  Edit2,
  Plus,
  Minus
} from 'lucide-react';

const JAR_ICON_MAP = {
  'piggy-bank': PiggyBank,
  shield: Shield,
  home: Home,
  car: Car,
  smartphone: Smartphone,
  plane: Plane,
  gift: Gift,
  zap: Zap,
  sparkles: Sparkles,
};

export const JarCard = ({ jar, onEdit, onDeposit, onWithdraw }) => {
  const balance = Number(jar.balance) || 0;
  const color = jar.color || '#FFC6FF';
  const IconComponent = JAR_ICON_MAP[jar.icon] || PiggyBank;

  return (
    <div
      style={{
        backgroundColor: `${color}18`,
        borderColor: `${color}55`
      }}
      className="relative p-6 rounded-3xl border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group backdrop-blur-xs overflow-hidden flex flex-col justify-between"
    >
      {/* Decorative Bubble */}
      <div
        style={{ backgroundColor: `${color}35` }}
        className="absolute -right-8 -bottom-8 w-28 h-28 rounded-full pointer-events-none group-hover:scale-125 transition-transform duration-500"
      />

      <div>
        <div className="flex items-start justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div
              style={{ color: color }}
              className="p-3 bg-white rounded-2xl shadow-sm border border-white/80 flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
            >
              <IconComponent size={22} />
            </div>
            <div className="overflow-hidden">
              <h4 className="font-extrabold text-slate-800 text-base truncate max-w-[150px]">
                {jar.name}
              </h4>
              <p className="text-[11px] font-semibold text-slate-400">Hũ tiết kiệm</p>
            </div>
          </div>

          {/* Action Button: Edit only (Không có xóa theo quy định) */}
          <div className="flex items-center gap-1">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(jar)}
                className="p-1.5 text-slate-400 hover:text-pink-600 hover:bg-white/80 rounded-xl transition-colors"
                title="Chỉnh sửa hũ"
              >
                <Edit2 size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Balance Amount */}
        <div className="mt-5 relative z-10">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Số tiền đang có
          </span>
          <div className="text-2xl font-black text-slate-800 tracking-tight">
            {balance.toLocaleString('vi-VN')}{' '}
            <span className="text-xs font-bold opacity-80" style={{ color: color }}>
              VND
            </span>
          </div>
        </div>
      </div>

      {/* Quick Deposit / Withdraw buttons */}
      {(onDeposit || onWithdraw) && (
        <div
          style={{ borderColor: `${color}35` }}
          className="mt-4 pt-3 border-t flex items-center justify-end gap-2 relative z-10"
        >
          {onWithdraw && (
            <button
              type="button"
              onClick={() => onWithdraw(jar)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white text-xs font-bold text-slate-700 shadow-2xs transition-all"
            >
              <span>Chi từ hũ</span>
            </button>
          )}
          {onDeposit && (
            <button
              type="button"
              onClick={() => onDeposit(jar)}
              style={{ backgroundColor: `${color}60` }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl hover:opacity-90 text-xs font-bold text-slate-900 shadow-2xs transition-all"
            >
              <span>Chuyển vào hũ</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default JarCard;
