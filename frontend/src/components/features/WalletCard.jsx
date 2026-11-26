import React from 'react';
import {
  Wallet,
  CreditCard,
  Landmark,
  Banknote,
  Smartphone,
  PiggyBank,
  ShoppingBag,
  Sparkles,
  Edit2,
  Trash2,
  ArrowUpRight
} from 'lucide-react';

const ICON_MAP = {
  wallet: Wallet,
  'credit-card': CreditCard,
  landmark: Landmark,
  banknote: Banknote,
  smartphone: Smartphone,
  'piggy-bank': PiggyBank,
  'shopping-bag': ShoppingBag,
  sparkles: Sparkles,
};

export const WalletCard = ({ wallet, onEdit, onDelete, onTransfer }) => {
  const balance = Number(wallet.balance) || 0;
  const color = wallet.color || '#A0C4FF';
  const IconComponent = ICON_MAP[wallet.icon] || Wallet;

  return (
    <div
      style={{
        backgroundColor: `${color}18`,
        borderColor: `${color}55`
      }}
      className="relative p-6 rounded-3xl border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group backdrop-blur-xs overflow-hidden flex flex-col justify-between"
    >
      {/* Background Decorative Bubble */}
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
                {wallet.name}
              </h4>
              <p className="text-[11px] font-semibold text-slate-400">Tài khoản chi tiêu</p>
            </div>
          </div>

          {/* Action Buttons: Chỉ có Chỉnh sửa (Không có Xóa theo quy định) */}
          <div className="flex items-center gap-1">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(wallet)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-white/80 rounded-xl transition-colors"
                title="Chỉnh sửa ví"
              >
                <Edit2 size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Balance Amount */}
        <div className="mt-5 relative z-10">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Số dư khả dụng
          </span>
          <div className="text-2xl font-black text-slate-800 tracking-tight">
            {balance.toLocaleString('vi-VN')}{' '}
            <span className="text-xs font-bold opacity-80" style={{ color: color }}>
              VND
            </span>
          </div>
        </div>
      </div>

      {/* Quick Action Footer */}
      {onTransfer && (
        <div
          style={{ borderColor: `${color}35` }}
          className="mt-4 pt-3 border-t flex justify-end relative z-10"
        >
          <button
            type="button"
            onClick={() => onTransfer(wallet)}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors"
          >
            <span>Chuyển tiền</span>
            <ArrowUpRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
};

export default WalletCard;
