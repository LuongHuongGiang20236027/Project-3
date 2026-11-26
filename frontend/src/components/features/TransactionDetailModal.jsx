import React, { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { getIcon, formatVND, formatDate, formatWeekday, withAlpha, TX_META } from '../../utils/ui';
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  Wallet,
  Tag,
  FileText,
  Image as ImageIcon,
  ZoomIn,
  X,
  Clock
} from 'lucide-react';

export const TransactionDetailModal = ({ isOpen, onClose, transaction }) => {
  const [isZoomed, setIsZoomed] = useState(false);

  if (!transaction) return null;

  const meta = TX_META[transaction.type] || TX_META.EXPENSE;
  const isTransfer = transaction.type === 'TRANSFER';
  const Icon = isTransfer ? ArrowLeftRight : getIcon(transaction.category?.icon);
  const color = isTransfer ? '#A0C4FF' : transaction.category?.color || '#A0C4FF';

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Chi tiết giao dịch">
        <div className="space-y-4">
          {/* Header Card: Icon, Loại, Số tiền */}
          <div className="p-4 rounded-3xl bg-gradient-to-br from-slate-50 to-blue-50/40 border border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                style={{ backgroundColor: withAlpha(color, '35'), color }}
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs"
              >
                <Icon size={22} />
              </div>
              <div className="min-w-0">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide mb-1 ${meta.bg} ${meta.text}`}
                >
                  {meta.label}
                </span>
                <h4 className="text-sm font-extrabold text-slate-800 truncate">
                  {isTransfer ? 'Chuyển tiền nội bộ' : transaction.category?.name || 'Chưa phân loại'}
                </h4>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p className={`text-lg sm:text-xl font-black tracking-tight ${meta.text}`}>
                {meta.sign}
                {formatVND(transaction.amount)}
              </p>
            </div>
          </div>

          {/* Chi tiết thông tin */}
          <div className="bg-white rounded-2xl border border-slate-100 divide-y divide-slate-50 overflow-hidden text-xs">
            {/* Nguồn tiền */}
            <div className="p-3 flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-slate-400 font-bold shrink-0">
                <Wallet size={14} className="text-slate-500" />
                <span>Nguồn tiền</span>
              </div>
              <div className="font-extrabold text-slate-700 text-right">
                {isTransfer ? (
                  <div className="flex items-center gap-1.5 justify-end flex-wrap">
                    <span className="text-slate-600">{transaction.from_account?.name || 'N/A'}</span>
                    <ArrowRight size={12} className="text-blue-500" />
                    <span className="text-blue-700">{transaction.to_account?.name || 'N/A'}</span>
                  </div>
                ) : transaction.type === 'INCOME' ? (
                  <span>Cộng vào: {transaction.to_account?.name || 'N/A'}</span>
                ) : (
                  <span>Trích từ: {transaction.from_account?.name || 'N/A'}</span>
                )}
              </div>
            </div>

            {/* Danh mục (nếu không phải chuyển tiền) */}
            {!isTransfer && transaction.category && (
              <div className="p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-slate-400 font-bold shrink-0">
                  <Tag size={14} className="text-slate-500" />
                  <span>Danh mục</span>
                </div>
                <div className="font-extrabold text-slate-700 flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: transaction.category.color || '#A0C4FF' }}
                  />
                  <span>{transaction.category.name}</span>
                </div>
              </div>
            )}

            {/* Thời gian */}
            <div className="p-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-slate-400 font-bold shrink-0">
                <Calendar size={14} className="text-slate-500" />
                <span>Thời gian</span>
              </div>
              <div className="font-bold text-slate-700">
                <span>{formatDate(transaction.transaction_date)}</span>
                <span className="text-slate-400 font-medium ml-1.5">
                  ({formatWeekday(transaction.transaction_date)})
                </span>
              </div>
            </div>

            {/* Ghi chú */}
            <div className="p-3 flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-slate-400 font-bold shrink-0">
                <FileText size={14} className="text-slate-500" />
                <span>Ghi chú</span>
              </div>
              <div className="font-medium text-slate-700 text-right max-w-[220px] break-words">
                {transaction.note ? transaction.note : <span className="text-slate-400 italic">Không có</span>}
              </div>
            </div>
          </div>

          {/* Hóa đơn đính kèm */}
          <div>
            <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5 mb-2">
              <ImageIcon size={14} className="text-blue-500" />
              <span>Hóa đơn</span>
            </label>

            {transaction.image_url ? (
              <div className="relative group rounded-3xl overflow-hidden border border-slate-200 bg-slate-900/5 shadow-inner">
                <img
                  src={transaction.image_url}
                  alt="Hóa đơn giao dịch"
                  className="w-full max-h-56 object-contain rounded-3xl cursor-pointer hover:opacity-95 transition-opacity"
                  onClick={() => setIsZoomed(true)}
                />
                <button
                  type="button"
                  onClick={() => setIsZoomed(true)}
                  className="absolute bottom-2.5 right-2.5 px-3 py-1.5 bg-black/70 hover:bg-black/85 text-white text-[11px] font-bold rounded-xl flex items-center gap-1.5 backdrop-blur-xs transition-all shadow-md cursor-pointer"
                >
                  <ZoomIn size={13} />
                  <span>Xem lớn</span>
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
                <p className="text-xs text-slate-400 font-medium">Giao dịch này không có hóa đơn đính kèm.</p>
              </div>
            )}
          </div>

          {/* Footer nút Đóng */}
          <div className="pt-2 flex justify-end">
            <Button type="button" variant="secondary" onClick={onClose} className="px-6 rounded-2xl font-bold">
              Đóng
            </Button>
          </div>
        </div>
      </Modal>

      {/* Lightbox Modal phóng to ảnh */}
      {isZoomed && transaction.image_url && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsZoomed(false)}
        >
          <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center">
            <button
              type="button"
              onClick={() => setIsZoomed(false)}
              className="absolute -top-10 right-0 p-1.5 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors"
              title="Đóng"
            >
              <X size={20} />
            </button>
            <img
              src={transaction.image_url}
              alt="Hóa đơn phóng to"
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default TransactionDetailModal;
