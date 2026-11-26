import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Wallet,
  Layers,
  ArrowLeftRight,
  PieChart,
  Repeat,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Tổng quan', icon: LayoutDashboard },
  { to: '/wallets-jars', label: 'Tài khoản', icon: Wallet },
  { to: '/transactions', label: 'Sổ giao dịch', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Hạn mức', icon: PieChart },
  { to: '/categories', label: 'Danh mục', icon: Layers },
  { to: '/recurring', label: 'Giao dịch định kỳ', icon: Repeat },
];

export const Sidebar = ({ isOpen, onClose, isCollapsed = false, onToggleCollapse }) => {
  const { logout } = useAuth();

  return (
    <>
      {/* Backdrop trên mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Aside Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 ${
          isCollapsed ? 'w-20' : 'w-64'
        } bg-white/95 backdrop-blur-md border-r border-slate-100 flex flex-col transition-all duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo Brand Header & Nút thu gọn / mở rộng */}
        <div
          className={`flex items-center ${
            isCollapsed ? 'flex-col gap-3 px-2 py-4' : 'justify-between px-5 py-5'
          } border-b border-slate-100 transition-all duration-300`}
        >
          {/* Logo có Link click để quay về Dashboard */}
          <Link
            to="/"
            onClick={onClose}
            className={`flex items-center gap-2.5 group transition-transform active:scale-95 ${
              isCollapsed ? 'justify-center' : ''
            }`}
            title="Quay về Trang Tổng Quan (Dashboard)"
          >
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#A0C4FF] to-[#FFC6FF] flex items-center justify-center text-lg shadow-sm group-hover:scale-105 transition-transform shrink-0">
              🌸
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden">
                <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none group-hover:text-blue-600 transition-colors">
                  Self<span className="text-[#A0C4FF]">Money</span>
                </h1>
                <p className="text-[10px] font-semibold text-slate-400 mt-0.5 truncate">
                  Quản lý chi tiêu dễ thương
                </p>
              </div>
            )}
          </Link>

          <div className="flex items-center gap-1">
            {/* Nút thu gọn / mở rộng Sidebar trên Desktop */}
            <button
              type="button"
              onClick={onToggleCollapse}
              className={`hidden md:flex items-center justify-center p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all ${
                isCollapsed ? 'w-8 h-8 bg-slate-50' : ''
              }`}
              title={isCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            >
              {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>

            {/* Nút đóng drawer trên mobile */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl md:hidden"
              title="Đóng menu"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Navigation Links */}
        <nav
          className={`flex-1 ${
            isCollapsed ? 'px-2' : 'px-3'
          } py-5 space-y-1.5 overflow-y-auto overflow-x-hidden`}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center ${
                    isCollapsed ? 'justify-center px-0 py-3' : 'gap-3.5 px-4 py-3'
                  } rounded-2xl text-sm font-bold transition-all duration-200 group relative ${
                    isActive
                      ? 'bg-[#BDE0FE]/40 text-[#1e4e8c] shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={`p-1.5 rounded-xl transition-colors shrink-0 ${
                        isActive
                          ? 'bg-[#A0C4FF] text-white shadow-sm'
                          : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    >
                      <Icon size={18} />
                    </div>
                    {!isCollapsed && <span className="truncate">{item.label}</span>}

                    {/* Tooltip hiển thị khi thanh sidebar đang thu gọn */}
                    {isCollapsed && (
                      <div className="absolute left-full ml-3 px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-lg">
                        {item.label}
                      </div>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Section: Setting tài khoản, Đăng xuất & Nút chuyển đổi */}
        <div
          className={`p-2.5 border-t border-slate-100 space-y-1 bg-slate-50/50 ${
            isCollapsed ? 'px-2' : 'px-3'
          }`}
        >
          {/* Cài đặt tài khoản */}
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center ${
                isCollapsed ? 'justify-center p-2.5' : 'gap-3.5 px-4 py-2.5'
              } rounded-2xl text-sm font-bold transition-all duration-200 group relative ${
                isActive
                  ? 'bg-[#BDE0FE]/40 text-[#1e4e8c] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`p-1.5 rounded-xl transition-colors shrink-0 ${
                    isActive
                      ? 'bg-[#A0C4FF] text-white shadow-sm'
                      : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                >
                  <Settings size={18} />
                </div>
                {!isCollapsed && <span className="truncate">Cài đặt</span>}

                {/* Tooltip khi thu gọn */}
                {isCollapsed && (
                  <div className="absolute left-full ml-3 px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-lg">
                    Cài đặt
                  </div>
                )}
              </>
            )}
          </NavLink>

          {/* Đăng xuất */}
          <button
            type="button"
            onClick={() => {
              if (onClose) onClose();
              logout();
            }}
            className={`w-full flex items-center ${
              isCollapsed ? 'justify-center p-2.5' : 'gap-3.5 px-4 py-2.5'
            } rounded-2xl text-sm font-bold text-rose-600 hover:bg-rose-50 transition-all duration-200 group relative`}
          >
            <div className="p-1.5 rounded-xl bg-rose-100/70 text-rose-600 shrink-0">
              <LogOut size={18} />
            </div>
            {!isCollapsed && <span className="truncate">Đăng xuất</span>}

            {/* Tooltip khi thu gọn */}
            {isCollapsed && (
              <div className="absolute left-full ml-3 px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-lg">
                Đăng xuất
              </div>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
