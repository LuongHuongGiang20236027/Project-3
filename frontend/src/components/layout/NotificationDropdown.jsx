import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import {
  Bell,
  CheckCheck,
  Trash2,
  Repeat,
  AlertTriangle,
  ArrowLeftRight,
  PieChart,
  CheckCircle2,
  PiggyBank,
  Info,
  X,
  Clock
} from 'lucide-react';

const formatRelativeTime = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  const now = new Date();
  const diffSec = Math.floor((now - date) / 1000);

  if (diffSec < 60) return 'Vừa xong';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} phút trước`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} giờ trước`;
  if (diffSec < 172800) return 'Hôm qua';
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
};

const getNotifMeta = (type) => {
  switch (type) {
    case 'recurring':
      return {
        icon: Repeat,
        bg: 'bg-[#BDE0FE]/30 text-[#1d5ca8] border-[#A0C4FF]/40',
        badge: 'Cố định',
      };
    case 'warning':
      return {
        icon: AlertTriangle,
        bg: 'bg-[#FFE3EA]/60 text-rose-700 border-[#FFCCD5]',
        badge: 'Cảnh báo',
      };
    case 'transaction':
      return {
        icon: ArrowLeftRight,
        bg: 'bg-[#CAFFBF]/40 text-emerald-800 border-[#CAFFBF]',
        badge: 'Giao dịch',
      };
    case 'budget':
      return {
        icon: PieChart,
        bg: 'bg-[#FDFFB6]/60 text-amber-900 border-[#FDFFB6]',
        badge: 'Ngân sách',
      };
    case 'success':
      return {
        icon: CheckCircle2,
        bg: 'bg-[#CAFFBF]/40 text-emerald-800 border-[#CAFFBF]',
        badge: 'Thành công',
      };
    case 'savings':
      return {
        icon: PiggyBank,
        bg: 'bg-[#CAFFBF]/50 text-emerald-800 border-[#CAFFBF]',
        badge: 'Tiết kiệm',
      };
    case 'reminder':
      return {
        icon: Bell,
        bg: 'bg-[#E0AAFF]/35 text-[#5a189a] border-[#C77DFF]/50',
        badge: 'Lời nhắc',
      };
    default:
      return {
        icon: Info,
        bg: 'bg-slate-100 text-slate-700 border-slate-200',
        badge: 'Hệ thống',
      };
  }
};

export const NotificationDropdown = () => {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
  } = useNotifications();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Đóng khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Nút Chuông Thông Báo */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`relative p-2.5 rounded-2xl border transition-all shadow-sm select-none cursor-pointer ${
          isOpen
            ? 'bg-white border-[#A0C4FF] text-blue-700 ring-2 ring-[#A0C4FF]/30'
            : 'bg-slate-50/80 hover:bg-white border-slate-200/80 hover:border-[#A0C4FF] text-slate-600 hover:text-slate-900'
        }`}
        title="Thông báo"
        aria-label="Thông báo"
      >
        <Bell size={18} className={unreadCount > 0 ? 'animate-wiggle' : ''} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] px-1.5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white shadow-md border-2 border-white animate-in zoom-in-50 duration-150">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Popover Menu Thông Báo */}
      {isOpen && (
        <div className="absolute right-0 sm:right-0 -mr-12 sm:mr-0 mt-2.5 w-[330px] sm:w-[380px] bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-blue-50/90 py-3 z-50 animate-in fade-in zoom-in-95 duration-150 overflow-hidden">
          {/* Header */}
          <div className="px-4 pb-3 border-b border-slate-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-800 text-sm tracking-tight">
                Thông báo
              </span>
              {unreadCount > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-rose-100 text-rose-700">
                  {unreadCount} mới
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-500">
                  0 mới
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold text-blue-700 hover:bg-blue-50 transition-colors"
                  title="Đánh dấu tất cả là đã đọc"
                >
                  <CheckCheck size={14} />
                  <span>Đã đọc hết</span>
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  title="Xóa tất cả thông báo"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Danh sách thông báo */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-50">
            {notifications.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <div className="w-12 h-12 mx-auto mb-2 rounded-2xl bg-gradient-to-tr from-[#A0C4FF]/30 to-[#FFC6FF]/30 flex items-center justify-center text-xl shadow-inner">
                  🌸
                </div>
                <p className="text-xs font-bold text-slate-700">Hộp thông báo đang trống</p>
                <p className="text-[11px] font-medium text-slate-400 mt-1 max-w-[240px] mx-auto leading-relaxed">
                  Các thông báo về giao dịch, lịch thanh toán cố định và ngân sách sẽ xuất hiện tại đây.
                </p>
              </div>
            ) : (
              notifications.map((item) => {
                const meta = getNotifMeta(item.type);
                const Icon = meta.icon;

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      markAsRead(item.id);
                      if (item.link) {
                        navigate(item.link);
                        setIsOpen(false);
                      }
                    }}
                    className={`group relative flex items-start gap-3 p-3.5 hover:bg-slate-50/90 transition-colors cursor-pointer ${
                      !item.isRead ? 'bg-blue-50/35' : ''
                    }`}
                  >
                    {/* Icon */}
                    <div
                      className={`w-9 h-9 rounded-2xl shrink-0 flex items-center justify-center border shadow-xs ${meta.bg}`}
                    >
                      <Icon size={16} />
                    </div>

                    {/* Nội dung */}
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-extrabold text-slate-800 leading-tight">
                          {item.title}
                        </span>
                        {!item.isRead && (
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] font-medium text-slate-600 mt-0.5 leading-relaxed break-words">
                        {item.message}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400 mt-1.5">
                        <Clock size={11} />
                        <span>{formatRelativeTime(item.time)}</span>
                      </div>
                    </div>

                    {/* Nút xóa 1 thông báo */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeNotification(item.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition-all"
                      title="Xóa"
                    >
                      <X size={13} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
