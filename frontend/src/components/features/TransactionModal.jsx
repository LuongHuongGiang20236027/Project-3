import React, { useState, useEffect, useMemo, useRef } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import CustomSelect from '../common/CustomSelect';
import CustomDatePicker from '../common/CustomDatePicker';
import MoneyInput from '../common/MoneyInput';
import { walletApi } from '../../api/wallet.api';
import { jarApi } from '../../api/jar.api';
import { categoryApi } from '../../api/category.api';
import { transactionApi } from '../../api/transaction.api';
import { budgetApi } from '../../api/budget.api';
import { useToast } from '../../context/ToastContext';
import { useNotifications } from '../../context/NotificationContext';
import { formatVND, formatNumber, toISODate } from '../../utils/ui';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  FileText,
  AlertCircle,
  AlertTriangle,
  Info,
  Camera,
  Image as ImageIcon,
  Trash2,
  X,
  Loader2
} from 'lucide-react';

const TABS = [
  { id: 'EXPENSE', label: 'Chi tiêu', icon: ArrowUpRight, active: 'bg-[#FFD6E0] text-rose-700' },
  { id: 'INCOME', label: 'Thu nhập', icon: ArrowDownLeft, active: 'bg-[#CAFFBF] text-emerald-800' },
  { id: 'TRANSFER', label: 'Chuyển tiền', icon: ArrowLeftRight, active: 'bg-[#BDE0FE] text-blue-800' },
];

const QUICK_AMOUNTS = [50000, 100000, 200000, 500000, 1000000];

const accountLabel = (a) => `${a.type === 'WALLET' ? 'Tài khoản' : 'Hũ tiết kiệm'} · ${a.name} (${formatVND(a.balance)})`;

export const TransactionModal = ({ isOpen, onClose, onSuccess, preset = null }) => {
  const { addToast } = useToast();
  const { addNotification } = useNotifications();

  const [activeTab, setActiveTab] = useState('EXPENSE');
  const [wallets, setWallets] = useState([]);
  const [jars, setJars] = useState([]);
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);

  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(toISODate());
  const [note, setNote] = useState('');
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [imageUrl, setImageUrl] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const allAccounts = useMemo(() => [...wallets, ...jars], [wallets, jars]);

  // Tải danh sách ngân sách theo tháng / năm của ngày giao dịch
  useEffect(() => {
    if (!isOpen) return;
    const d = new Date(date || toISODate());
    const m = d.getMonth() + 1;
    const y = d.getFullYear();
    budgetApi
      .getAll(m, y)
      .then((res) => setBudgets(res.data || []))
      .catch(() => setBudgets([]));
  }, [isOpen, date]);

  // Ngân sách hiện tại của danh mục đang chọn (nếu là tab Chi tiêu)
  const currentBudget = useMemo(() => {
    if (activeTab !== 'EXPENSE' || !categoryId) return null;
    return budgets.find((b) => b.category_id === categoryId) || null;
  }, [activeTab, categoryId, budgets]);

  // Đánh giá lời nhắc kiểm soát ngân sách theo số tiền đang nhập
  const budgetReminder = useMemo(() => {
    if (!currentBudget) return null;
    const numAmount = Number(amount) || 0;
    const spent = currentBudget.spent || 0;
    const limit = currentBudget.amount_limit || 0;
    const isAlreadyExhausted = spent >= limit;
    const isAlreadyOver = spent > limit;
    const projected = spent + numAmount;
    const willExceed = !isAlreadyExhausted && projected > limit;
    const willExhaust = !isAlreadyExhausted && projected === limit && numAmount > 0;
    const willWarn = !isAlreadyExhausted && !willExceed && !willExhaust && (projected / limit) >= 0.8 && numAmount > 0;

    if (isAlreadyOver) {
      return {
        level: 'danger',
        title: 'Danh mục này đã vượt hạn mức!',
        desc: `Ngân sách "${currentBudget.category?.name}" đã vượt ${formatVND(spent - limit)} trước đó (Đã chi ${formatVND(spent)} / ${formatVND(limit)}). Bạn hãy cân nhắc dừng lại để bảo toàn chi tiêu nhé!`,
      };
    }
    if (isAlreadyExhausted) {
      return {
        level: 'danger',
        title: 'Danh mục này đã hết 100% hạn mức!',
        desc: `Ngân sách "${currentBudget.category?.name}" đã dùng hết toàn bộ ${formatVND(limit)} (còn 0 đ). Bạn hãy cân nhắc dừng lại để tránh phát sinh chi tiêu vượt kế hoạch nhé!`,
      };
    }
    if (willExceed) {
      return {
        level: 'danger',
        title: 'Khoản chi này sẽ làm vượt hạn mức!',
        desc: `Hạn mức còn lại chỉ còn ${formatVND(limit - spent)}. Thêm khoản chi ${formatVND(numAmount)} này sẽ làm vượt hạn mức ${formatVND(projected - limit)}. Bạn hãy cân nhắc dừng lại nhé!`,
      };
    }
    if (willExhaust) {
      return {
        level: 'warning',
        title: 'Khoản chi này sẽ dùng hết 100% hạn mức!',
        desc: `Sau khi chi khoản này, danh mục "${currentBudget.category?.name}" sẽ chạm mức tối đa ${formatVND(limit)} (còn 0 đ).`,
      };
    }
    if (willWarn) {
      const pct = Math.round((projected / limit) * 100);
      return {
        level: 'warning',
        title: 'Sắp chạm trần ngân sách',
        desc: `Khoản chi này sẽ đưa danh mục "${currentBudget.category?.name}" lên ${pct}% hạn mức (chỉ còn lại ${formatVND(limit - projected)}).`,
      };
    }
    return null;
  }, [currentBudget, amount]);

  // Gán nguồn / đích / danh mục mặc định theo từng tab
  const applyDefaults = (tab, w, j, cats, p) => {
    const firstWallet = w[0]?.id || '';
    const firstCat = (type) => cats.find((c) => c.type === type)?.id || '';

    if (tab === 'EXPENSE') {
      setFromId(p?.fromAccountId || firstWallet);
      setToId('');
      setCategoryId(firstCat('EXPENSE'));
    } else if (tab === 'INCOME') {
      setFromId('');
      setToId(firstWallet);
      setCategoryId(firstCat('INCOME'));
    } else {
      const from = p?.fromAccountId || firstWallet;
      setFromId(from);
      const target = p?.toAccountId || j[0]?.id || w.find((x) => x.id !== from)?.id || '';
      setToId(target);
      setCategoryId('');
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    setError('');
    setAmount(preset?.amount ? String(preset.amount) : '');
    setNote(preset?.note || '');
    setDate(preset?.transaction_date || preset?.date || toISODate());
    setImageUrl(preset?.image_url || null);
    setImageLoading(false);
    const tab = preset?.type || 'EXPENSE';
    setActiveTab(tab);

    Promise.all([walletApi.getAll(), jarApi.getAll(), categoryApi.getAll()])
      .then(([w, j, c]) => {
        if (cancelled) return;
        setWallets(w.data);
        setJars(j.data);
        setCategories(c.data);
        applyDefaults(tab, w.data, j.data, c.data, preset);
      })
      .catch((e) => !cancelled && setError(e.message));

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, preset]);

  const handleChangeTab = (tab) => {
    setActiveTab(tab);
    setError('');
    applyDefaults(tab, wallets, jars, categories, null);
  };

  const handleAmountChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 13);
    setAmount(digits);
  };

  const addQuick = (v) => setAmount(String((Number(amount) || 0) + v));

  const handleImageFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WebP)!');
      return;
    }
    setImageLoading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const rawData = event.target.result;
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const MAX_DIM = 1000;
          let w = img.width;
          let h = img.height;
          if (w > h && w > MAX_DIM) {
            h = Math.round((h * MAX_DIM) / w);
            w = MAX_DIM;
          } else if (h > MAX_DIM) {
            w = Math.round((w * MAX_DIM) / h);
            h = MAX_DIM;
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const compressed = canvas.toDataURL('image/jpeg', 0.75);
          setImageUrl(compressed);
        } catch (err) {
          console.warn('Canvas compress error, fallback to raw image data:', err);
          setImageUrl(rawData);
        } finally {
          setImageLoading(false);
        }
      };
      img.onerror = () => {
        console.warn('Image load error, fallback to raw image data');
        setImageUrl(rawData);
        setImageLoading(false);
      };
      img.src = rawData;
    };
    reader.onerror = () => {
      setError('Không thể đọc tệp hình ảnh này!');
      setImageLoading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleStartCamera = async () => {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile && cameraInputRef.current) {
      cameraInputRef.current.click();
      return;
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'environment' }
        });
        streamRef.current = stream;
        setCameraActive(true);
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }
        }, 150);
      } catch (err) {
        console.warn('Không thể mở camera webcam:', err);
        fileInputRef.current?.click();
      }
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleStopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const handleCaptureFrame = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
      setImageUrl(dataUrl);
      handleStopCamera();
    }
  };

  const handleCloseModal = () => {
    handleStopCamera();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (imageLoading) {
      setError('Hình ảnh đang được xử lý, vui lòng chờ trong giây lát...');
      return;
    }

    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      setError('Vui lòng nhập số tiền lớn hơn 0!');
      return;
    }

    const payload = {
      type: activeTab,
      amount: numAmount,
      transaction_date: date,
      note,
      image_url: imageUrl || null,
    };
    if (activeTab === 'EXPENSE') {
      payload.from_account_id = fromId;
      payload.category_id = categoryId;
    } else if (activeTab === 'INCOME') {
      payload.to_account_id = toId;
      payload.category_id = categoryId;
    } else {
      payload.from_account_id = fromId;
      payload.to_account_id = toId;
    }

    setLoading(true);
    try {
      const res = await transactionApi.create(payload);
      addToast('Đã ghi nhận giao dịch thành công!', 'success');
      addNotification({
        title: activeTab === 'INCOME' ? 'Thu nhập mới' : activeTab === 'EXPENSE' ? 'Chi tiêu mới' : 'Chuyển tiền',
        message: `${activeTab === 'INCOME' ? '+' : activeTab === 'EXPENSE' ? '-' : ''}${formatVND(numAmount)}${note ? ` · ${note}` : ''}`,
        type: 'transaction',
      });

      // Kiểm tra cảnh báo ngân sách
      if (res.data?.budgetAlert) {
        const alert = res.data.budgetAlert;
        if (alert.status === 'OVER') {
          addToast(`⚠️ Cảnh báo: ${alert.message}`, 'error', 6000);
          addNotification({
            title: 'Cảnh báo vượt hạn mức!',
            message: alert.message,
            type: 'warning',
            link: '/budgets',
          });
        } else if (alert.status === 'REACHED') {
          addToast(`⚠️ Chú ý: ${alert.message}`, 'warning', 5000);
          addNotification({
            title: 'Đã hết hạn mức ngân sách',
            message: alert.message,
            type: 'warning',
            link: '/budgets',
          });
        } else if (alert.status === 'WARNING') {
          addToast(`💡 Chú ý: ${alert.message}`, 'warning', 5000);
          addNotification({
            title: 'Sắp hết hạn mức ngân sách',
            message: alert.message,
            type: 'budget',
            link: '/budgets',
          });
        }
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Không thể ghi nhận giao dịch');
    } finally {
      setLoading(false);
    }
  };

  const catType = activeTab === 'INCOME' ? 'INCOME' : 'EXPENSE';
  const categoryOptions = categories
    .filter((c) => c.type === catType)
    .map((c) => ({ value: c.id, label: c.name }));

  const walletOptions = wallets.map((a) => ({ value: a.id, label: accountLabel(a) }));
  const allOptions = allAccounts.map((a) => ({ value: a.id, label: accountLabel(a) }));
  const transferTargets = allAccounts
    .filter((a) => a.id !== fromId)
    .map((a) => ({ value: a.id, label: accountLabel(a) }));

  const sourceAccount = allAccounts.find((a) => a.id === fromId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCloseModal}
      title="Thêm giao dịch"
      maxWidth="max-w-lg"
      accent={activeTab.toLowerCase()}
    >
      {/* Tabs loại giao dịch */}
      <div className="flex items-center gap-1.5 p-1.5 bg-slate-100/80 rounded-2xl mb-5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleChangeTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                isActive ? `${tab.active} shadow-sm` : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-700 flex items-start gap-2">
          <AlertCircle size={16} className="shrink-0 mt-px" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Số tiền */}
        <div className="space-y-1.5">
          <MoneyInput
            label="Số tiền"
            value={amount}
            onChange={setAmount}
            placeholder="0"
            size="xl"
            autoFocus
          />
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {QUICK_AMOUNTS.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => addQuick(v)}
                className="px-3 py-1 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-slate-600 hover:border-[#A0C4FF] hover:text-blue-700 transition-colors"
              >
                +{formatNumber(v)}
              </button>
            ))}
          </div>
        </div>

        {/* Nguồn / đích theo từng loại */}
        {activeTab === 'EXPENSE' && (
          <>
            <CustomSelect
              label="Nguồn tiền"
              value={fromId}
              onChange={setFromId}
              options={allOptions}
              placeholder="Chọn nguồn tiền..."
            />
            <CustomSelect
              label="Danh mục chi tiêu"
              value={categoryId}
              onChange={setCategoryId}
              options={categoryOptions}
              placeholder="Chọn danh mục chi..."
            />
            {budgetReminder && (
              <div
                className={`p-3.5 rounded-2xl border text-xs transition-all animate-in fade-in duration-200 ${
                  budgetReminder.level === 'danger'
                    ? 'bg-[#FFF0F5] border-[#FFCCD5] text-rose-800'
                    : 'bg-[#FFFBEB] border-[#FDE68A] text-amber-900'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    size={18}
                    className={`shrink-0 mt-0.5 ${
                      budgetReminder.level === 'danger' ? 'text-rose-600' : 'text-amber-600'
                    }`}
                  />
                  <div className="flex-1 space-y-1">
                    <p className="font-extrabold text-xs tracking-tight leading-snug">
                      {budgetReminder.title}
                    </p>
                    <p className="leading-relaxed opacity-90 text-[11px]">
                      {budgetReminder.desc}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'INCOME' && (
          <>
            <CustomSelect
              label="Nguồn tiền"
              value={toId}
              onChange={setToId}
              options={walletOptions}
              placeholder="Chọn nguồn nhận..."
            />
            <CustomSelect
              label="Danh mục thu nhập"
              value={categoryId}
              onChange={setCategoryId}
              options={categoryOptions}
              placeholder="Chọn danh mục thu..."
            />
          </>
        )}

        {activeTab === 'TRANSFER' && (
          <>
            <CustomSelect
              label="Chuyển từ"
              value={fromId}
              onChange={(v) => {
                setFromId(v);
                if (v === toId) setToId('');
              }}
              options={walletOptions}
              placeholder="Chọn nguồn gửi..."
            />
            <CustomSelect
              label="Chuyển đến"
              value={toId}
              onChange={setToId}
              options={transferTargets}
              placeholder="Chọn nơi nhận..."
            />
            <p className="flex items-start gap-1.5 text-[11px] font-semibold text-slate-400">
              <Info size={13} className="shrink-0 mt-px" />
              Chuyển tiền không cần chọn danh mục. Hệ thống trừ nguồn gửi và cộng nguồn nhận.
            </p>
          </>
        )}

        {activeTab !== 'INCOME' && sourceAccount && (
          <p className="text-[11px] font-semibold text-slate-400 -mt-1">
            Số dư hiện tại của "{sourceAccount.name}":{' '}
            <span className="font-extrabold text-slate-600">{formatVND(sourceAccount.balance)}</span>
          </p>
        )}

        <CustomDatePicker label="Ngày giao dịch" value={date} onChange={setDate} placeholder="Chọn ngày..." />

        <Input
          label="Ghi chú"
          icon={FileText}
          placeholder="Vd: Ăn trưa, tiền lương, góp quỹ..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        {/* Hóa đơn */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Camera size={14} className="text-blue-500" />
              <span>Hóa đơn</span>
            </label>
            {imageUrl && (
              <button
                type="button"
                onClick={() => setImageUrl(null)}
                className="text-[11px] font-bold text-rose-500 hover:text-rose-700 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={12} />
                <span>Gỡ ảnh</span>
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              handleImageFile(e.target.files?.[0]);
              e.target.value = '';
            }}
            className="hidden"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => {
              handleImageFile(e.target.files?.[0]);
              e.target.value = '';
            }}
            className="hidden"
          />

          {imageLoading ? (
            <div className="p-3.5 rounded-2xl border border-blue-200 bg-blue-50/50 flex items-center justify-center gap-2 text-xs font-bold text-blue-700 animate-pulse">
              <Loader2 size={16} className="animate-spin text-blue-600" />
              <span>Đang xử lý hình ảnh...</span>
            </div>
          ) : !imageUrl ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleStartCamera}
                className="flex items-center justify-center gap-2 p-3 rounded-2xl border border-dashed border-blue-200/90 bg-blue-50/40 hover:bg-blue-50 text-blue-700 text-xs font-bold transition-all cursor-pointer"
              >
                <Camera size={16} />
                <span>Chụp ảnh</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 p-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-slate-600 text-xs font-bold transition-all cursor-pointer"
              >
                <ImageIcon size={16} />
                <span>Tải ảnh lên</span>
              </button>
            </div>
          ) : (
            <div className="relative p-2.5 rounded-2xl border border-blue-200/70 bg-blue-50/25 flex items-center gap-3">
              <img
                src={imageUrl}
                alt="Hóa đơn preview"
                className="w-14 h-14 rounded-xl object-cover border border-blue-200 shadow-xs shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-extrabold text-slate-800 truncate">Đã đính kèm hóa đơn</p>
                <p className="text-[11px] text-slate-400 font-medium">Bấm Gỡ ảnh nếu muốn chụp lại</p>
              </div>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
          <Button type="button" variant="secondary" onClick={handleCloseModal} className="px-5 rounded-2xl">
            Hủy
          </Button>
          <Button
            type="submit"
            variant={activeTab === 'EXPENSE' ? 'pink' : activeTab === 'INCOME' ? 'success' : 'primary'}
            loading={loading}
            disabled={loading || imageLoading}
            className="px-7 rounded-2xl font-black"
          >
            Lưu giao dịch
          </Button>
        </div>
      </form>

      {/* Overlay Camera chụp ảnh trực tiếp */}
      {cameraActive && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-5 max-w-md w-full flex flex-col items-center gap-3 shadow-2xl border border-slate-100">
            <div className="w-full flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                <Camera size={16} className="text-blue-600" />
                <span>Chụp hóa đơn</span>
              </span>
              <button
                type="button"
                onClick={handleStopCamera}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative w-full aspect-4/3 rounded-2xl overflow-hidden bg-black flex items-center justify-center shadow-inner">
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            </div>

            <div className="flex items-center justify-end gap-2.5 w-full pt-2">
              <Button type="button" variant="secondary" onClick={handleStopCamera} className="rounded-2xl px-4">
                Hủy
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={handleCaptureFrame}
                className="rounded-2xl font-black px-6 flex items-center gap-1.5"
              >
                <Camera size={15} />
                <span>Chụp ngay</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default TransactionModal;
