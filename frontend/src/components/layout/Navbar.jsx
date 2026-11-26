import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';
import {
  Menu,
  User,
  Sun,
  Moon,
  ChevronDown,
  Settings,
  LogOut,
  CalendarDays,
  Clock
} from 'lucide-react';

export const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Đồng hồ cập nhật mỗi giây
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  const dateText = now.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const timeText = now.toLocaleTimeString('vi-VN', { hour12: false });
  const hour = now.getHours();
  const isDaytime = hour >= 6 && hour < 18;

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100/90 px-4 sm:px-6 py-3.5 transition-all">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        {/* Left: Mobile hamburger & Desktop sidebar toggle & Greeting */}
        <div className="flex items-center gap-3">
          {/* Nút mở menu trên mobile */}
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-2xl md:hidden transition-colors"
            aria-label="Mở menu"
          >
            <Menu size={22} />
          </button>

          {/* Logo thu nhỏ trên Mobile khi ẩn sidebar */}
          <Link
            to="/"
            className="flex md:hidden items-center gap-2 group"
            title="Quay về Trang Tổng Quan"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#A0C4FF] to-[#FFC6FF] flex items-center justify-center text-sm shadow-sm">
              🌸
            </div>
            <span className="text-sm font-extrabold text-slate-800 tracking-tight">
              Self<span className="text-[#A0C4FF]">Money</span>
            </span>
          </Link>

          {/* Lời chào người dùng trên Desktop */}
          <div className="hidden sm:flex items-center gap-2">
            <span
              className={`p-1.5 rounded-xl transition-colors ${isDaytime
                ? 'bg-amber-100/70 text-amber-500'
                : 'bg-indigo-100/70 text-indigo-500'
                }`}
              title={isDaytime ? 'Ban ngày' : 'Ban đêm'}
            >
              {isDaytime ? <Sun size={16} /> : <Moon size={16} />}
            </span>
            <span className="text-sm font-semibold text-slate-600">
              Chào bạn, <span className="text-slate-900 font-bold">{user?.full_name || 'Khách'}</span>!
            </span>
          </div>
        </div>

        {/* Giữa/Phải: Ngày giờ hiện tại */}
        <div className="hidden md:flex items-center gap-2 ml-auto mr-3 px-3.5 py-2 rounded-2xl bg-slate-50/80 border border-slate-200/80 text-xs font-bold text-slate-600 select-none">
          <CalendarDays size={15} className="text-[#437ac9]" />
          <span className="capitalize">{dateText}</span>
          <span className="w-px h-3.5 bg-slate-300" />
          <Clock size={15} className="text-[#d46fd4]" />
          <span className="tabular-nums text-slate-800">{timeText}</span>
        </div>

        {/* Right: Notification Dropdown & User Dropdown */}
        <div className="flex items-center gap-2.5 ml-auto md:ml-0">
          <NotificationDropdown />

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-2 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-[#A0C4FF] transition-all shadow-sm group select-none"
            >
              {/* Avatar Circle */}
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#A0C4FF] to-[#FFC6FF] flex items-center justify-center text-slate-800 font-extrabold text-xs shadow-inner uppercase overflow-hidden">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.full_name || 'Avatar'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  user?.full_name ? user.full_name.charAt(0) : <User size={14} />
                )}
              </div>

              {/* User Name */}
              <span className="text-xs font-bold text-slate-700 hidden sm:inline max-w-[130px] truncate">
                {user?.full_name || 'Tài khoản'}
              </span>

              {/* Chevron Arrow */}
              <ChevronDown
                size={15}
                className={`text-slate-400 group-hover:text-slate-700 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180 text-blue-600' : ''
                  }`}
              />
            </button>

            {/* DROPDOWN MENU POPOVER */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white/95 backdrop-blur-xl rounded-3xl shadow-xl border border-blue-50/90 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                {/* User Info Header */}
                <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#A0C4FF] to-[#FFC6FF] flex items-center justify-center text-slate-800 font-black text-sm uppercase shadow-sm overflow-hidden">
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.full_name || 'Avatar'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      user?.full_name ? user.full_name.charAt(0) : 'U'
                    )}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-extrabold text-slate-800 truncate">
                      {user?.full_name}
                    </p>
                    <p className="text-xs text-slate-400 font-medium truncate">
                      {user?.email}
                    </p>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="p-1.5 space-y-1">
                  {/* Cài đặt */}
                  <Link
                    to="/settings"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-slate-700 hover:text-blue-700 hover:bg-[#F0F6FF] transition-colors"
                  >
                    <div className="p-1.5 rounded-xl bg-blue-50 text-blue-600">
                      <Settings size={16} />
                    </div>
                    <span>Cài đặt</span>
                  </Link>

                  {/* Đăng xuất */}
                  <div className="pt-1 mt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setIsDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <div className="p-1.5 rounded-xl bg-rose-50 text-rose-600">
                        <LogOut size={16} />
                      </div>
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
