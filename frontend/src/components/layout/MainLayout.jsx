import React, { useState, useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import TransactionModal from '../features/TransactionModal';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { recurringApi } from '../../api/recurring.api';
import { budgetApi } from '../../api/budget.api';
import { noteApi } from '../../api/note.api';
import { formatVND, formatDate } from '../../utils/ui';

export const MainLayout = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const { addNotification } = useNotifications();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('pastel_sidebar_collapsed') === 'true';
    } catch (e) {
      return false;
    }
  });
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txPreset, setTxPreset] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const scannedUserRef = useRef(null);

  const handleToggleCollapse = () => {
    setIsSidebarCollapsed((prev) => {
      const nextState = !prev;
      try {
        localStorage.setItem('pastel_sidebar_collapsed', String(nextState));
      } catch (e) {}
      return nextState;
    });
  };

  const refresh = () => setRefreshTrigger((prev) => prev + 1);

  // preset: { type, fromAccountId, toAccountId, transaction_date, amount, note }
  const handleOpenTransactionModal = (preset) => {
    setTxPreset(preset && typeof preset === 'object' ? preset : null);
    setIsTxModalOpen(true);
  };

  // Tự động kiểm tra khoản chi cố định đến hạn và cảnh báo ngân sách khi mở ứng dụng hoặc khi đổi user
  useEffect(() => {
    if (!user?.id) return;

    // 1. Quét giao dịch định kỳ (chỉ chạy 1 lần mỗi khi user đăng nhập/vào app)
    if (scannedUserRef.current !== user.id) {
      scannedUserRef.current = user.id;
      recurringApi
        .runDue()
        .then((res) => {
          const { executed = [], skipped = [] } = res.data || {};
          if (executed.length > 0) {
            const msg = `Đã tự động thanh toán: ${executed.join(', ')}`;
            addToast(msg, 'success', 5000);
            addNotification({
              id: `recurring_exec_${Date.now()}`,
              title: 'Thanh toán định kỳ thành công',
              message: `Hệ thống vừa tự động thanh toán khoản: ${executed.join(', ')}`,
              type: 'recurring',
            });
            refresh();
          }
          if (skipped.length > 0) {
            const msg = `Nguồn tiền không đủ để thanh toán: ${skipped.join(', ')}. Hãy nạp thêm rồi thử lại.`;
            addToast(msg, 'error', 6000);
            addNotification({
              id: `recurring_skip_${Date.now()}`,
              title: 'Cảnh báo thiếu tiền nguồn',
              message: `Nguồn tiền không đủ để thanh toán khoản: ${skipped.join(', ')}. Vui lòng nạp thêm tiền!`,
              type: 'warning',
            });
          }
        })
        .catch(() => {});
    }

    // 2. Quét cảnh báo vượt / sắp hết hạn mức ngân sách tháng này
    const now = new Date();
    const curMonth = now.getMonth() + 1;
    const curYear = now.getFullYear();
    budgetApi
      .getAll(curMonth, curYear)
      .then((res) => {
        const list = res.data || [];
        list.forEach((b) => {
          const over = b.spent - b.amount_limit;
          const key = `budget_alert_${b.id}_${curYear}_${curMonth}`;

          if (b.status === 'OVER' || over >= 0) {
            const msg = over > 0
              ? `Danh mục "${b.category?.name}" đã chi vượt hạn mức ${formatVND(over)} (${b.percent}%).`
              : `Danh mục "${b.category?.name}" đã chi hết 100% hạn mức (${formatVND(b.amount_limit)}).`;
            addNotification({
              id: key,
              title: over > 0 ? 'Vượt hạn mức ngân sách!' : 'Đã hết hạn mức ngân sách',
              message: msg,
              type: 'warning',
              link: '/budgets',
            });
          } else if (b.status === 'WARNING') {
            addNotification({
              id: key,
              title: 'Sắp hết hạn mức ngân sách',
              message: `Danh mục "${b.category?.name}" đã dùng ${b.percent}% hạn mức, chỉ còn ${formatVND(b.remaining)} để chi.`,
              type: 'budget',
              link: '/budgets',
            });
          }
        });

        // 2b. Tổng kết tiết kiệm ngân sách: Chỉ thông báo vào đúng những ngày đầu tháng sau (ngày 1 - 3) để tổng kết trọn vẹn tháng trước
        if (now.getDate() <= 3) {
          let prevMonth = curMonth - 1;
          let prevYear = curYear;
          if (prevMonth < 1) {
            prevMonth = 12;
            prevYear -= 1;
          }
          budgetApi
            .getAll(prevMonth, prevYear)
            .then((pRes) => {
              const pList = pRes.data || [];
              if (pList.length > 0) {
                const pTotalLimit = pList.reduce((s, b) => s + b.amount_limit, 0);
                const pTotalSpent = pList.reduce((s, b) => s + b.spent, 0);
                const pTotalSaved = pTotalLimit - pTotalSpent;
                const pBreakdown = pList.map((b) => {
                  const diff = b.amount_limit - b.spent;
                  if (diff > 0) return `${b.category?.name}: +${formatVND(diff)}`;
                  if (diff === 0) return `${b.category?.name}: 0 đ`;
                  return `${b.category?.name}: -${formatVND(Math.abs(diff))}`;
                });
                const prevNotifId = `budget_savings_${prevYear}_${prevMonth}`;
                if (pTotalSaved > 0) {
                  addNotification({
                    id: prevNotifId,
                    title: `🎉 Tổng kết tiết kiệm Tháng ${prevMonth}/${prevYear}`,
                    message: `Tháng ${prevMonth} bạn đã tiết kiệm được ${formatVND(pTotalSaved)} so với hạn mức đề ra! (${pBreakdown.join(', ')})`,
                    type: 'savings',
                    link: `/budgets?month=${prevMonth}&year=${prevYear}&summary=true`,
                  });
                } else {
                  addNotification({
                    id: prevNotifId,
                    title: `📊 Tổng kết ngân sách Tháng ${prevMonth}/${prevYear}`,
                    message: `Tháng ${prevMonth} bạn đã chi ${formatVND(pTotalSpent)} / ${formatVND(pTotalLimit)} hạn mức (${pBreakdown.join(', ')})`,
                    type: 'budget',
                    link: `/budgets?month=${prevMonth}&year=${prevYear}&summary=true`,
                  });
                }
              }
            })
            .catch(() => {});
        }
      })
      .catch(() => {});
  }, [user?.id, refreshTrigger, addToast, addNotification]);

  // 3. Quét các lời nhắc tài chính (Calendar Notes / Reminders) sắp đến hạn
  useEffect(() => {
    if (!user?.id) return;
    noteApi
      .getReminders()
      .then((res) => {
        const reminders = res.data || [];
        reminders.forEach((r) => {
          const daysText = r.days_left === 0 ? 'hôm nay' : `sau ${r.days_left} ngày`;
          const amountText = r.amount > 0 ? ` (${formatVND(r.amount)})` : '';
          const formattedDate = formatDate(r.note_date);
          addNotification({
            id: `reminder_${r.id}`,
            title: 'Lời nhắc chi tiêu',
            message: `Sắp đến hạn: "${r.title}"${amountText} vào ${formattedDate} (${daysText}).`,
            type: 'reminder',
            link: '/transactions',
          });
        });
      })
      .catch((err) => {
        console.warn('Lỗi quét lời nhắc:', err);
      });
  }, [user?.id, refreshTrigger, addNotification]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F0F6FF] via-[#FFF2F7] to-[#F5F9FF] flex flex-col">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      <div
        className={`${
          isSidebarCollapsed ? 'md:pl-20' : 'md:pl-64'
        } flex flex-col flex-1 min-h-screen transition-all duration-300`}
      >
        <Navbar
          onOpenTransactionModal={handleOpenTransactionModal}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet
            context={{
              refreshTrigger,
              refresh,
              openTransactionModal: handleOpenTransactionModal,
            }}
          />
        </main>
      </div>

      <TransactionModal
        isOpen={isTxModalOpen}
        preset={txPreset}
        onClose={() => setIsTxModalOpen(false)}
        onSuccess={refresh}
      />
    </div>
  );
};

export default MainLayout;
