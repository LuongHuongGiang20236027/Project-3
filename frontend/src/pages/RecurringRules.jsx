import React, { useState, useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { recurringApi } from '../api/recurring.api';
import { walletApi } from '../api/wallet.api';
import { jarApi } from '../api/jar.api';
import { categoryApi } from '../api/category.api';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import CustomSelect from '../components/common/CustomSelect';
import { useToast } from '../context/ToastContext';
import { useNotifications } from '../context/NotificationContext';
import { getIcon, formatVND, formatDate, withAlpha } from '../utils/ui';
import MoneyInput from '../components/common/MoneyInput';
import {
  Repeat, Edit2, Trash2, ArrowRight, RefreshCw, AlertCircle, AlertTriangle,
  CheckCircle2, Clock, Info
} from 'lucide-react';

const STATUS_UI = {
  DONE: { label: 'Đã thanh toán', cls: 'bg-[#E5FFDF] text-emerald-700', icon: CheckCircle2 },
  PENDING: { label: 'Chờ đến ngày', cls: 'bg-[#E3EEFF] text-blue-700', icon: Clock },
  WARNING: { label: 'Thiếu tiền', cls: 'bg-[#FFE3EA] text-rose-600', icon: AlertTriangle },
};

const AccountChip = ({ account }) => {
  const Icon = getIcon(account?.icon);
  return (
    <span
      style={{ backgroundColor: withAlpha(account?.color, '35') }}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-extrabold text-slate-700"
    >
      <Icon size={13} style={{ color: account?.color }} />
      {account?.name}
    </span>
  );
};

export const RecurringRules = () => {
  const { refreshTrigger, refresh } = useOutletContext();
  const { addToast } = useToast();
  const { addNotification } = useNotifications();

  const [rules, setRules] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [jars, setJars] = useState([]);
  const [categories, setCategories] = useState([]);
  const [running, setRunning] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [fromId, setFromId] = useState('');
  const [day, setDay] = useState('5');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const allAccounts = useMemo(
    () => [
      ...wallets.map((w) => ({ ...w, typeLabel: 'Tài khoản' })),
      ...jars.map((j) => ({ ...j, typeLabel: 'Hũ tiết kiệm' })),
    ],
    [wallets, jars]
  );

  const fetchData = async () => {
    try {
      const [r, w, j, c] = await Promise.all([
        recurringApi.getAll(),
        walletApi.getAll(),
        jarApi.getAll(),
        categoryApi.getAll('EXPENSE'),
      ]);
      setRules(r.data || []);
      setWallets(w.data || []);
      setJars(j.data || []);
      setCategories(c.data || []);
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu khoản định kỳ:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [refreshTrigger]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setAmount('');
    setCategoryId(categories[0]?.id || '');
    setFromId(wallets[0]?.id || jars[0]?.id || '');
    setDay('5');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setName(r.name);
    setAmount(String(r.amount));
    setCategoryId(r.category_id || categories[0]?.id || '');
    setFromId(r.from_account_id);
    setDay(String(r.execution_day));
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!fromId) {
      setFormError('Vui lòng chọn nguồn tiền chi trả (Ví hoặc Hũ)!');
      return;
    }

    const payload = {
      name: name.trim(),
      amount: Number(amount),
      from_account_id: fromId,
      category_id: categoryId || null,
      execution_day: Number(day),
    };

    setSubmitting(true);
    try {
      if (editing) {
        await recurringApi.update(editing.id, payload);
        addToast('Đã cập nhật khoản cần trả!', 'success');
        addNotification({
          title: 'Cập nhật khoản chi định kỳ',
          message: `Đã cập nhật thông tin khoản "${name.trim()}" (${formatVND(Number(amount))})`,
          type: 'recurring',
        });
      } else {
        await recurringApi.create(payload);
        addToast('Đã thêm khoản cần trả định kỳ!', 'success');
        addNotification({
          title: 'Tạo khoản chi định kỳ mới',
          message: `Đã lên lịch khoản "${name.trim()}" (${formatVND(Number(amount))}) vào ngày ${day} hàng tháng`,
          type: 'recurring',
        });
      }
      setIsModalOpen(false);
      fetchData();
      refresh?.();
    } catch (err) {
      setFormError(err.message || 'Thao tác không thành công');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await recurringApi.remove(deleteTarget.id);
      addToast('Đã xóa khoản này. Các giao dịch đã thanh toán trước đó vẫn được giữ nguyên.', 'info');
      addNotification({
        title: 'Xóa khoản chi định kỳ',
        message: `Đã xóa khoản chi định kỳ "${deleteTarget.name}"`,
        type: 'info',
      });
      setDeleteTarget(null);
      fetchData();
      refresh?.();
    } finally {
      setDeleting(false);
    }
  };

  const handleRunNow = async () => {
    setRunning(true);
    try {
      const res = await recurringApi.runDue();
      const { executed = [], skipped = [] } = res.data || {};
      if (executed.length) {
        addToast(`Đã thanh toán: ${executed.join(', ')}`, 'success', 5000);
        addNotification({
          title: 'Thanh toán định kỳ thành công',
          message: `Vừa thanh toán thành công khoản: ${executed.join(', ')}`,
          type: 'recurring',
        });
      }
      if (skipped.length) {
        addToast(`Nguồn không đủ tiền: ${skipped.join(', ')}`, 'error', 5000);
        addNotification({
          title: 'Cảnh báo thiếu tiền nguồn',
          message: `Nguồn không đủ tiền để thanh toán: ${skipped.join(', ')}. Vui lòng kiểm tra lại số dư!`,
          type: 'warning',
        });
      }
      if (!executed.length && !skipped.length) addToast('Chưa có khoản nào đến hạn cần chi trả.', 'info');
      fetchData();
      refresh?.();
    } finally {
      setRunning(false);
    }
  };

  const warnings = rules.filter((r) => r.status === 'WARNING');
  const monthlyTotal = rules.reduce((s, r) => s + r.amount, 0);
  const canCreate = allAccounts.length > 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <span className="p-2 bg-[#CAFFBF]/60 text-emerald-800 rounded-2xl">
              <Repeat size={20} />
            </span>
            <span>Giao Dịch Định Kỳ</span>
          </h2>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={RefreshCw} loading={running} onClick={handleRunNow} className="font-bold whitespace-nowrap">
            Chạy ngay
          </Button>
          <Button onClick={openCreate} className="shadow-sm font-extrabold whitespace-nowrap">
            Thêm mới
          </Button>
        </div>
      </div>

      {/* Cảnh báo thiếu tiền */}
      {warnings.map((r) => (
        <div
          key={r.id}
          className="p-4 rounded-3xl bg-[#FFF0F5] border border-[#FFCCD5] text-xs font-bold text-rose-700 flex items-start gap-2.5"
        >
          <AlertTriangle size={17} className="shrink-0 mt-px" />
          <span className="leading-relaxed">{r.warning_message}</span>
        </div>
      ))}

      {/* Tổng quan */}
      {rules.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <div className="px-4 py-3 rounded-2xl bg-white border border-slate-100 shadow-sm">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Số giao dịch định kỳ</p>
            <p className="text-lg font-black text-slate-800">{rules.length}</p>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-white border border-slate-100 shadow-sm">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tổng chi mỗi tháng</p>
            <p className="text-lg font-black text-emerald-700">{formatVND(monthlyTotal)}</p>
          </div>
        </div>
      )}

      {/* Danh sách */}
      {rules.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-200 text-sm font-semibold text-slate-400">
          Chưa có giao dịch định kỳ nào.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {rules.map((r) => {
            const st = STATUS_UI[r.status] || STATUS_UI.PENDING;
            const StIcon = st.icon;
            return (
              <div
                key={r.id}
                className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-slate-800 truncate">{r.name}</h4>
                    <p className="text-xs font-semibold text-slate-400 mt-0.5">
                      Ngày {r.execution_day} hàng tháng
                      {r.effective_day !== r.execution_day && ` (tháng này: ngày ${r.effective_day})`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openEdit(r)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition-colors"
                      title="Sửa"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(r)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                      title="Xóa khoản này"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 flex-wrap text-xs">
                  <span className="text-slate-400 font-semibold">Trừ từ:</span>
                  <AccountChip account={r.from_account} />

                  {r.category && (
                    <>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-400 font-semibold">Danh mục:</span>
                      <span
                        style={{
                          backgroundColor: withAlpha(r.category.color || '#A0C4FF', '25'),
                          color: r.category.color ? '#1e293b' : '#475569',
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-extrabold"
                      >
                        {r.category.name}
                      </span>
                    </>
                  )}

                  {r.to_account && (
                    <>
                      <ArrowRight size={14} className="text-slate-300" />
                      <AccountChip account={r.to_account} />
                    </>
                  )}
                </div>

                <div className="mt-4 flex items-end justify-between gap-3">
                  <div className="text-2xl font-black text-slate-800 tracking-tight">{formatVND(r.amount)}</div>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold ${st.cls}`}>
                    <StIcon size={12} />
                    {r.status === 'PENDING' ? `${st.label} ${r.effective_day}` : st.label}
                  </span>
                </div>

                {r.last_executed_at && (
                  <p className="mt-2 text-[11px] font-semibold text-slate-400">
                    Lần thanh toán gần nhất: {formatDate(r.last_executed_at)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Thêm / Sửa giao dịch định kỳ */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editing ? 'Sửa giao dịch định kỳ' : 'Thêm giao dịch định kỳ'}
      >
        {formError && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-700 flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Tên giao dịch định kỳ"
            placeholder="Vd: Tiền nhà, Tiền điện nước, Mạng Internet, Netflix..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
          />

          <MoneyInput
            label="Số tiền"
            value={amount}
            onChange={setAmount}
            placeholder="0"
            size="md"
          />

          {categories.length > 0 && (
            <CustomSelect
              label="Danh mục chi tiêu"
              value={categoryId}
              onChange={setCategoryId}
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
              placeholder="Chọn danh mục chi..."
            />
          )}

          <CustomSelect
            label="Trừ từ nguồn (Tài khoản hoặc Hũ)"
            value={fromId}
            onChange={setFromId}
            options={allAccounts.map((a) => ({
              value: a.id,
              label: `${a.type === 'WALLET' ? 'Tài khoản' : 'Hũ tiết kiệm'} · ${a.name} (${formatVND(a.balance)})`,
            }))}
            placeholder="Chọn tài khoản hoặc hũ..."
          />

          <Input
            label="Ngày đến hạn hàng tháng (1 - 31)"
            type="number"
            min="1"
            max="31"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            helperText="Đến ngày này, nếu đủ tiền hệ thống sẽ tự tạo giao dịch chi tiêu tương ứng"
            required
          />

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} className="px-5 rounded-2xl">
              Hủy
            </Button>
            <Button type="submit" loading={submitting} className="px-7 rounded-2xl font-black">
              {editing ? 'Lưu thay đổi' : 'Lưu giao dịch'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Xóa giao dịch định kỳ?"
        confirmText="Xóa giao dịch này"
        message={`Giao dịch "${deleteTarget?.name}" sẽ ngừng tự động thanh toán. Các giao dịch đã tạo trước đó vẫn được giữ lại.`}
      />
    </div>
  );
};

export default RecurringRules;
