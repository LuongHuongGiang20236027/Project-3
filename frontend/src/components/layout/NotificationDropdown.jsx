import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import Modal from '../common/Modal';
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
  Smartphone,
  Laptop,
  BellRing,
  Info,
  X,
  Clock,
  Sparkles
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
    addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
    permissionState,
    requestPermission,
  } = useNotifications();

  const [isOpen, setIsOpen] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const isMobile = typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  const handleEnablePush = async () => {
    const res = await requestPermission();
    if (res.reason === 'ios_needs_pwa') {
      setIosGuideOpen(true);
    } else if (res.success) {
      setFeedbackMsg(
        isMobile
          ? 'Đã bật thông báo trên điện thoại thành công!'
          : 'Đã bật thông báo trên máy tính thành công!'
      );
      setTimeout(() => setFeedbackMsg(''), 4000);
    } else if (res.reason === 'denied') {
      setFeedbackMsg(
        isMobile
          ? 'Trình duyệt đang chặn thông báo. Vui lòng cho phép thông báo trong cài đặt.'
          : 'Trình duyệt đang chặn thông báo. Bấm vào biểu tượng ổ khóa 🔒 trên thanh địa chỉ để cấp quyền.'
      );
      setTimeout(() => setFeedbackMsg(''), 6000);
    }
  };

  const handleTestNotification = () => {
    addNotification({
      title: 'SelfMoney 🌸 Thông báo thử nghiệm',
      message: isMobile
        ? 'Thông báo trên điện thoại đang hoạt động rất tốt!'
        : 'Thông báo trên máy tính đang hoạt động mượt mà!',
      type: 'success',
    });
    setFeedbackMsg('Đã phát thông báo thử nghiệm!');
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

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
            <div className="flex items-center gap-2 flex-wrap">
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
              {permissionState === 'granted' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  <CheckCircle2 size={11} />
                  <span>{isMobile ? 'Bật trên ĐT' : 'Bật trên PC'}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {permissionState === 'granted' && (
                <button
                  type="button"
                  onClick={handleTestNotification}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold text-slate-600 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                  title="Gửi thông báo thử nghiệm"
                >
                  <Sparkles size={13} className="text-amber-500" />
                  <span>Thử</span>
                </button>
              )}
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold text-blue-700 hover:bg-blue-50 transition-colors"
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

          {/* Banner Bật thông báo trên thiết bị (Máy tính hoặc Điện thoại) */}
          {permissionState !== 'granted' && (
            <div className="mx-3 my-2.5 p-3 rounded-2xl bg-gradient-to-r from-blue-50/90 via-indigo-50/90 to-blue-50/90 border border-blue-200/60 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
                    {isMobile ? <Smartphone size={16} /> : <Laptop size={16} />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-800">
                      {isMobile ? 'Thông báo về điện thoại' : 'Thông báo trên máy tính'}
                    </p>
                    <p className="text-[10px] font-medium text-slate-500 truncate">
                      {isMobile ? 'Nhận lời nhắc & cảnh báo chi tiêu' : 'Nhận lời nhắc & cảnh báo ngay trên màn hình'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleEnablePush}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-xl text-xs font-black shrink-0 transition-all shadow-xs"
                >
                  Bật ngay
                </button>
              </div>
              {feedbackMsg && (
                <p className="text-[11px] font-bold text-amber-700 mt-2 bg-amber-50 p-1.5 rounded-lg border border-amber-200/50">
                  {feedbackMsg}
                </p>
              )}
            </div>
          )}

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

      {/* Modal hướng dẫn cho iPhone iOS */}
      <Modal
        isOpen={iosGuideOpen}
        onClose={() => setIosGuideOpen(false)}
        title="Bật thông báo trên iPhone (iOS)"
      >
        <div className="space-y-4">
          <div className="p-3.5 bg-blue-50/80 border border-blue-200/70 rounded-2xl text-xs font-semibold text-blue-900 leading-relaxed">
            Từ iOS 16.4 trở lên, Apple yêu cầu bạn <strong>Thêm ứng dụng vào Màn hình chính</strong> để được phép nhận thông báo trực tiếp.
          </div>

          <div className="space-y-2.5">
            <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                1
              </span>
              <div>
                <p className="text-xs font-bold text-slate-800">Chạm vào nút Chia sẻ</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Bấm biểu tượng hình vuông có mũi tên lên <strong>( 📤 )</strong> ở thanh công cụ dưới cùng của Safari.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                2
              </span>
              <div>
                <p className="text-xs font-bold text-slate-800">Chọn "Thêm vào MH chính"</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Cuộn xuống và chọn <strong>"Thêm vào MH chính" (Add to Home Screen)</strong> rồi bấm <strong>Thêm</strong>.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                3
              </span>
              <div>
                <p className="text-xs font-bold text-slate-800">Mở app từ Màn hình chính & Bật thông báo</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Mở biểu tượng <strong>SelfMoney 🌸</strong> ngoài màn hình chính, vào quả chuông và bấm <strong>"Bật ngay"</strong>.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => setIosGuideOpen(false)}
              className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl text-xs font-bold transition-colors"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default NotificationDropdown;
