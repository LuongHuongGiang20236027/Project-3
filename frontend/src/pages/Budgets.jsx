import React, { useState, useEffect } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { budgetApi } from '../api/budget.api';
import { categoryApi } from '../api/category.api';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import CustomSelect from '../components/common/CustomSelect';
import ProgressBar from '../components/common/ProgressBar';
import { useToast } from '../context/ToastContext';
import { useNotifications } from '../context/NotificationContext';
import { getIcon, formatVND, formatNumber, withAlpha } from '../utils/ui';
import MoneyInput from '../components/common/MoneyInput';
import { PieChart, Plus, Edit2, ChevronLeft, ChevronRight, AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';

const STATUS_UI = {
  SAFE: { text: 'text-emerald-700', icon: CheckCircle2, msg: (b) => `Còn ${formatVND(b.remaining)} để chi` },
  WARNING: { text: 'text-amber-600', icon: AlertTriangle, msg: (b) => `Sắp hết hạn mức – còn ${formatVND(b.remaining)}` },
  OVER: {
    text: 'text-rose-600',
    icon: AlertCircle,
    msg: (b) => {
      const over = b.spent - b.amount_limit;
      return over > 0
        ? `Vượt hạn mức ${formatVND(over)}`
        : `Đã chi hết 100% hạn mức (còn 0 đ)`;
    }
  },
};

export const Budgets = () => {
  const { refreshTrigger, refresh } = useOutletContext();
  const { addToast } = useToast();
  const { addNotification } = useNotifications();

  const [searchParams, setSearchParams] = useSearchParams();
  const now = new Date();
  const [month, setMonth] = useState(() => {
    const qm = searchParams.get('month');
    return qm ? Number(qm) : now.getMonth() + 1;
  });
  const [year, setYear] = useState(() => {
    const qy = searchParams.get('year');
    return qy ? Number(qy) : now.getFullYear();
  });
  const [budgets, setBudgets] = useState([]);
  const [expenseCategories, setExpenseCategories] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const qm = searchParams.get('month');
    const qy = searchParams.get('year');
    if (qm && Number(qm) !== month) setMonth(Number(qm));
    if (qy && Number(qy) !== year) setYear(Number(qy));
    if (searchParams.get('summary') === 'true') {
      setIsSummaryOpen(true);
    }
  }, [searchParams]);

  const closeSummaryModal = () => {
    setIsSummaryOpen(false);
    if (searchParams.get('summary')) {
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('summary');
      setSearchParams(newParams, { replace: true });
    }
  };

  const fetchData = async () => {
    const [b, c] = await Promise.all([budgetApi.getAll(month, year), categoryApi.getAll('EXPENSE')]);
    setBudgets(b.data);
    setExpenseCategories(c.data);
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, year, refreshTrigger]);

  const shiftMonth = (delta) => {
    let m = month + delta;
    let y = year;
    if (m < 1) { m = 12; y -= 1; }
    if (m > 12) { m = 1; y += 1; }
    setMonth(m);
    setYear(y);
  };

  const usedIds = budgets.map((b) => b.category_id);
  const availableCategories = expenseCategories.filter((c) => !usedIds.includes(c.id));

  const openCreate = () => {
    setEditing(null);
    setCategoryId(availableCategories[0]?.id || '');
    setAmount('');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    setCategoryId(b.category_id);
    setAmount(String(b.amount_limit));
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const limit = Number(amount);
    if (!limit || limit <= 0) {
      setFormError('Vui lòng nhập hạn mức lớn hơn 0!');
      return;
    }
    setSubmitting(true);
    try {
      if (editing) {
        await budgetApi.update(editing.id, { amount_limit: limit });
        addToast('Đã cập nhật hạn mức!', 'success');
        addNotification({
          title: 'Cập nhật ngân sách',
          message: `Đã cập nhật hạn mức ${formatVND(limit)} cho tháng ${month}/${year}`,
          type: 'budget',
        });
      } else {
        await budgetApi.create({ category_id: categoryId, amount_limit: limit, month, year });
        addToast('Đã đặt ngân sách mới!', 'success');
        addNotification({
          title: 'Thiết lập ngân sách mới',
          message: `Đã đặt hạn mức ${formatVND(limit)} cho tháng ${month}/${year}`,
          type: 'budget',
        });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setFormError(err.message || 'Thao tác không thành công');
    } finally {
      setSubmitting(false);
    }
  };

  const totalLimit = budgets.reduce((s, b) => s + b.amount_limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const alertCount = budgets.filter((b) => b.status !== 'SAFE').length;

  const editingCategory = editing ? expenseCategories.find((c) => c.id === editing.category_id) : null;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <span className="p-2 bg-[#FFD6A5]/50 text-orange-700 rounded-2xl">
              <PieChart size={20} />
            </span>
            <span>Hạn Mức Ngân Sách</span>
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-400 mt-1">
            Đặt số tiền chi tối đa cho từng danh mục chi tiêu trong tháng
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            onClick={() => setIsSummaryOpen(true)}
            disabled={budgets.length === 0}
            className="border-emerald-200/80 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-800 rounded-2xl font-extrabold whitespace-nowrap shadow-xs"
          >
            Tổng kết tiết kiệm
          </Button>
          <Button
            onClick={openCreate}
            disabled={availableCategories.length === 0}
            className="shadow-sm font-extrabold rounded-2xl whitespace-nowrap"
          >
            Đặt ngân sách
          </Button>
        </div>
      </div>

      {/* Tháng + tổng quan */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 bg-slate-50 rounded-2xl p-1.5">
            <button onClick={() => shiftMonth(-1)} className="p-2 rounded-xl hover:bg-white text-slate-500 transition-colors">
              <ChevronLeft size={18} />
            </button>
            <span className="px-3 text-sm font-black text-slate-800 min-w-[110px] text-center">
              Tháng {month}/{year}
            </span>
            <button onClick={() => shiftMonth(1)} className="p-2 rounded-xl hover:bg-white text-slate-500 transition-colors">
              <ChevronRight size={18} />
            </button>
          </div>
          {alertCount > 0 && (
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF3E0] text-amber-700 text-xs font-extrabold">
              <AlertTriangle size={14} />
              {alertCount} danh mục cần chú ý
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="px-4 py-3 rounded-2xl bg-[#F0F6FF] border border-[#BDE0FE]/60">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tổng hạn mức</p>
            <p className="text-lg font-black text-slate-800">{formatVND(totalLimit)}</p>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-[#FFF0F6] border border-[#FFCCD5]/70">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Đã chi</p>
            <p className="text-lg font-black text-rose-600">{formatVND(totalSpent)}</p>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-[#F2FBF0] border border-[#CAFFBF]/70">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tiết kiệm / Còn lại</p>
            <p className="text-lg font-black text-emerald-700">{formatVND(totalLimit - totalSpent)}</p>
          </div>
        </div>
      </div>

      {/* Danh sách ngân sách */}
      {budgets.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-200 text-sm font-semibold text-slate-400">
          Tháng này chưa có ngân sách nào. Bấm "Đặt ngân sách" để bắt đầu kiểm soát chi tiêu!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((b) => {
            const Icon = getIcon(b.category?.icon);
            const ui = STATUS_UI[b.status];
            const StatusIcon = ui.icon;
            return (
              <div
                key={b.id}
                style={{ borderColor: withAlpha(b.category?.color, '66') }}
                className="bg-white p-5 rounded-3xl border shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      style={{ backgroundColor: withAlpha(b.category?.color, '35'), color: b.category?.color }}
                      className="p-3 rounded-2xl"
                    >
                      <Icon size={20} />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-800">{b.category?.name}</h4>
                      <p className="text-[11px] font-semibold text-slate-400">
                        {formatVND(b.spent)} / {formatVND(b.amount_limit)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => openEdit(b)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition-colors"
                    title="Sửa hạn mức"
                  >
                    <Edit2 size={15} />
                  </button>
                </div>

                <div className="mt-4">
                  <ProgressBar value={b.spent} max={b.amount_limit} labelPrefix="Đã chi" />
                </div>

                <p className={`mt-3 flex items-center gap-1.5 text-xs font-bold ${ui.text}`}>
                  <StatusIcon size={14} />
                  {ui.msg(b)}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editing ? 'Sửa hạn mức ngân sách' : `Đặt ngân sách tháng ${month}/${year}`}
      >
        {formError && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-700 flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {editing ? (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Danh mục chi tiêu</label>
              <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm font-bold text-slate-700">
                {editingCategory?.name}
              </div>
            </div>
          ) : (
            <CustomSelect
              label="Danh mục chi tiêu"
              value={categoryId}
              onChange={setCategoryId}
              options={availableCategories.map((c) => ({ value: c.id, label: c.name }))}
              placeholder="Chọn danh mục..."
            />
          )}

          <MoneyInput
            label="Số tiền chi tối đa"
            value={amount}
            onChange={setAmount}
            placeholder="0"
            size="lg"
            autoFocus
          />

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} className="px-5 rounded-2xl">
              Hủy
            </Button>
            <Button type="submit" loading={submitting} className="px-7 rounded-2xl font-black">
              {editing ? 'Lưu thay đổi' : 'Đặt ngân sách'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Bảng tổng kết tiết kiệm tháng theo từng danh mục */}
      <Modal
        isOpen={isSummaryOpen}
        onClose={closeSummaryModal}
        title={`Tổng kết tiết kiệm Tháng ${month}/${year}`}
      >
        <div className="space-y-4">
          {/* Banner thành tích */}
          {totalLimit > 0 ? (
            (() => {
              const totalSaved = totalLimit - totalSpent;
              const isSaved = totalSaved > 0;
              const isZero = totalSaved === 0;
              const savingPercent = Math.round((Math.abs(totalSaved) / totalLimit) * 100);

              return (
                <div
                  className={`p-4 sm:p-5 rounded-3xl border text-center transition-all ${
                    isSaved
                      ? 'bg-gradient-to-br from-emerald-500/10 via-emerald-100/40 to-[#CAFFBF]/30 border-emerald-200/80'
                      : isZero
                      ? 'bg-slate-50 border-slate-200'
                      : 'bg-gradient-to-br from-rose-500/10 via-rose-100/40 to-[#FFCCD5]/30 border-rose-200/80'
                  }`}
                >
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black mb-2 shadow-xs bg-white/80">
                    {isSaved ? (
                      <>
                        <CheckCircle2 size={14} className="text-emerald-600" />
                        <span className="text-emerald-800">Mục tiêu tiết kiệm đạt kết quả tốt</span>
                      </>
                    ) : isZero ? (
                      <>
                        <CheckCircle2 size={14} className="text-slate-600" />
                        <span className="text-slate-700">Chi tiêu vừa khít 100% hạn mức</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle size={14} className="text-rose-600" />
                        <span className="text-rose-800">Đã chi vượt ngân sách đề ra</span>
                      </>
                    )}
                  </div>

                  <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                    {isSaved ? 'Tổng tiền tiết kiệm được' : isZero ? 'Còn lại' : 'Vượt hạn mức'}
                  </p>
                  <p
                    className={`text-2xl sm:text-3xl font-black mt-0.5 ${
                      isSaved ? 'text-emerald-700' : isZero ? 'text-slate-700' : 'text-rose-600'
                    }`}
                  >
                    {isSaved ? `+${formatVND(totalSaved)}` : isZero ? '0 đ' : `-${formatVND(Math.abs(totalSaved))}`}
                  </p>

                  <p className="text-xs font-medium text-slate-600 mt-2 max-w-sm mx-auto leading-relaxed">
                    {isSaved
                      ? `Chúc mừng bạn! Bạn đã tiết kiệm được ${savingPercent}% ngân sách so với kế hoạch ban đầu.`
                      : isZero
                      ? 'Bạn đã kiểm soát chi tiêu đúng 100% hạn mức đã lập.'
                      : `Bạn đã chi vượt ${savingPercent}% so với kế hoạch ban đầu. Hãy cân đối lại ở tháng sau nhé!`}
                  </p>
                </div>
              );
            })()
          ) : null}

          {/* 3 Thẻ thống kê nhanh */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">Hạn mức</span>
              <span className="text-xs sm:text-sm font-black text-slate-700">{formatVND(totalLimit)}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">Đã chi</span>
              <span className="text-xs sm:text-sm font-black text-rose-600">{formatVND(totalSpent)}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">Tiết kiệm</span>
              <span className="text-xs sm:text-sm font-black text-emerald-700">
                {formatVND(Math.max(0, totalLimit - totalSpent))}
              </span>
            </div>
          </div>

          {/* Chi tiết từng danh mục */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-black text-slate-600 uppercase tracking-wider flex items-center justify-between">
              <span>Tiết kiệm theo từng danh mục</span>
              <span className="text-[11px] font-semibold text-slate-400 lowercase">({budgets.length} danh mục)</span>
            </h4>

            <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1">
              {budgets.map((b) => {
                const diff = b.amount_limit - b.spent;
                const isSaved = diff > 0;
                const isZero = diff === 0;
                const Icon = getIcon(b.category?.icon);
                const pctSaved = b.amount_limit > 0 ? Math.round((Math.abs(diff) / b.amount_limit) * 100) : 0;

                return (
                  <div
                    key={b.id}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                      isSaved
                        ? 'bg-emerald-50/40 border-emerald-200/70'
                        : isZero
                        ? 'bg-slate-50/80 border-slate-200/70'
                        : 'bg-rose-50/40 border-rose-200/70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        style={{ backgroundColor: withAlpha(b.category?.color, '35'), color: b.category?.color }}
                        className="p-2.5 rounded-xl shrink-0"
                      >
                        <Icon size={18} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-slate-800 truncate">{b.category?.name}</p>
                        <p className="text-[11px] font-semibold text-slate-400 truncate">
                          Đã chi {formatVND(b.spent)} / {formatVND(b.amount_limit)}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 ml-2">
                      <p
                        className={`text-sm font-black ${
                          isSaved ? 'text-emerald-700' : isZero ? 'text-slate-600' : 'text-rose-600'
                        }`}
                      >
                        {isSaved ? `+${formatVND(diff)}` : isZero ? '0 đ' : `-${formatVND(Math.abs(diff))}`}
                      </p>
                      <span
                        className={`inline-block text-[10px] font-black px-2 py-0.5 rounded-full mt-0.5 ${
                          isSaved
                            ? 'bg-emerald-100 text-emerald-800'
                            : isZero
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {isSaved ? `Tiết kiệm ${pctSaved}%` : isZero ? 'Đạt 100%' : `Vượt ${pctSaved}%`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer nút Đóng */}
          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <Button variant="secondary" onClick={closeSummaryModal} className="px-6 rounded-2xl font-bold">
              Đóng
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Budgets;
