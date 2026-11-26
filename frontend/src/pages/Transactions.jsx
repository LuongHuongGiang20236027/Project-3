import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { transactionApi } from '../api/transaction.api';
import { walletApi } from '../api/wallet.api';
import { jarApi } from '../api/jar.api';
import { categoryApi } from '../api/category.api';
import { noteApi } from '../api/note.api';
import { useToast } from '../context/ToastContext';
import Button from '../components/common/Button';
import CustomSelect from '../components/common/CustomSelect';
import Modal from '../components/common/Modal';
import MoneyInput from '../components/common/MoneyInput';
import TransactionDetailModal from '../components/features/TransactionDetailModal';
import { getIcon, formatVND, formatDate, formatWeekday, withAlpha, TX_META } from '../utils/ui';
import {
  ArrowLeftRight, Plus, ChevronLeft, ChevronRight, ArrowRight, Receipt,
  Calendar as CalendarIcon, List, Sparkles, Bell, CheckCircle2, Circle, Trash2,
  Search, X, Camera
} from 'lucide-react';

const NOTE_COLORS = [
  { value: '#A0C4FF', label: 'Xanh dương' },
  { value: '#FFC6FF', label: 'Hồng pastel' },
  { value: '#CAFFBF', label: 'Xanh mint' },
  { value: '#FDFFB6', label: 'Vàng nắng' },
  { value: '#BDB2FF', label: 'Tím lavender' },
];

const REMIND_OPTIONS = [
  { value: 1, label: 'Nhắc trước 1 ngày' },
  { value: 3, label: 'Nhắc trước 3 ngày' },
  { value: 5, label: 'Nhắc trước 5 ngày' },
  { value: 7, label: 'Nhắc trước 1 tuần' },
];

const TYPE_TABS = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'EXPENSE', label: 'Chi tiêu' },
  { id: 'INCOME', label: 'Thu nhập' },
  { id: 'TRANSFER', label: 'Chuyển tiền' },
];

export const Transactions = () => {
  const { refreshTrigger, refresh, openTransactionModal } = useOutletContext();
  const { addToast } = useToast();

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [accountFilter, setAccountFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  const [viewMode, setViewMode] = useState('LIST'); // 'LIST' | 'CALENDAR'
  const [selectedDayModal, setSelectedDayModal] = useState(null);
  const [modalTab, setModalTab] = useState('TRANSACTIONS'); // 'TRANSACTIONS' | 'NOTES'
  const [selectedTx, setSelectedTx] = useState(null);

  const [transactions, setTransactions] = useState([]);
  const [notes, setNotes] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);

  // Form thêm ghi chú mới
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteAmount, setNoteAmount] = useState('');
  const [noteRemindDays, setNoteRemindDays] = useState(3);
  const [noteColor, setNoteColor] = useState('#A0C4FF');
  const [noteDetail, setNoteDetail] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  const fetchNotes = useCallback(() => {
    noteApi
      .getAll(month, year)
      .then((res) => setNotes(res.data || []))
      .catch(console.error);
  }, [month, year]);

  useEffect(() => {
    Promise.all([walletApi.getAll(), jarApi.getAll(), categoryApi.getAll()]).then(([w, j, c]) => {
      setAccounts([...w.data, ...j.data]);
      setCategories(c.data);
    });
  }, [refreshTrigger]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes, refreshTrigger]);

  useEffect(() => {
    transactionApi
      .getAll({
        month,
        year,
        type: typeFilter,
        account_id: accountFilter || undefined,
        category_id: categoryFilter || undefined,
        search: searchKeyword.trim() || undefined,
      })
      .then((res) => setTransactions(res.data));
  }, [month, year, typeFilter, accountFilter, categoryFilter, searchKeyword, refreshTrigger]);

  const shiftMonth = (delta) => {
    let m = month + delta;
    let y = year;
    if (m < 1) { m = 12; y -= 1; }
    if (m > 12) { m = 1; y += 1; }
    setMonth(m);
    setYear(y);
  };

  // Gom nhóm theo ngày cho chế độ Danh sách
  const groups = useMemo(() => {
    const map = new Map();
    transactions.forEach((t) => {
      const key = t.transaction_date.slice(0, 10);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(t);
    });
    return Array.from(map.entries()).map(([date, items]) => ({
      date,
      items,
      income: items.filter((t) => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0),
      expense: items.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0),
    }));
  }, [transactions]);

  // Phân trang danh sách giao dịch theo ngày (5 ngày mỗi trang)
  const PAGE_SIZE = 5;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [month, year, typeFilter, accountFilter, categoryFilter, searchKeyword]);

  const totalPages = Math.ceil(groups.length / PAGE_SIZE) || 1;
  const paginatedGroups = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return groups.slice(start, start + PAGE_SIZE);
  }, [groups, currentPage]);

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, '...', totalPages];
    }
    if (currentPage >= totalPages - 3) {
      return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  // Ma trận ô ngày cho chế độ xem Lịch tháng (Calendar View)
  const calendarDays = useMemo(() => {
    const daysInMonth = new Date(year, month, 0).getDate();
    const firstDay = new Date(year, month - 1, 1).getDay(); // 0 là Chủ nhật
    const startOffset = (firstDay + 6) % 7; // T2:0, T3:1... CN:6

    const dayMap = {};
    for (let d = 1; d <= daysInMonth; d++) {
      dayMap[d] = { day: d, income: 0, expense: 0, items: [], notes: [] };
    }

    transactions.forEach((t) => {
      const d = parseInt(t.transaction_date.slice(8, 10), 10);
      if (dayMap[d]) {
        dayMap[d].items.push(t);
        if (t.type === 'INCOME') dayMap[d].income += t.amount;
        if (t.type === 'EXPENSE') dayMap[d].expense += t.amount;
      }
    });

    notes.forEach((n) => {
      const d = parseInt(String(n.note_date).slice(8, 10), 10);
      if (dayMap[d]) {
        dayMap[d].notes.push(n);
      }
    });

    const cells = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ empty: true, key: `empty-${i}` });
    }

    const today = new Date();
    const isCurrentMonth = today.getMonth() + 1 === month && today.getFullYear() === year;
    const todayDate = today.getDate();

    for (let d = 1; d <= daysInMonth; d++) {
      const data = dayMap[d];
      const isToday = isCurrentMonth && d === todayDate;

      cells.push({
        empty: false,
        key: `day-${d}`,
        day: d,
        dateStr: `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        isToday,
        income: data.income,
        expense: data.expense,
        items: data.items,
        notes: data.notes,
        count: data.items.length,
      });
    }

    return cells;
  }, [month, year, transactions, notes]);

  // Danh sách ghi chú cho ngày đang mở modal
  const selectedDayNotes = useMemo(() => {
    if (!selectedDayModal) return [];
    return notes.filter((n) => String(n.note_date).slice(0, 10) === selectedDayModal.dateStr);
  }, [notes, selectedDayModal]);

  const handleOpenDayModal = (cell) => {
    setSelectedDayModal(cell);
    setIsAddingNote(false);
    setNoteTitle('');
    setNoteAmount('');
    setNoteRemindDays(3);
    setNoteColor('#A0C4FF');
    setNoteDetail('');
    // Mặc định mở tab Lời nhắc nếu ngày đó không có giao dịch nhưng có lời nhắc
    if (cell.items.length === 0 && cell.notes && cell.notes.length > 0) {
      setModalTab('NOTES');
    } else {
      setModalTab('TRANSACTIONS');
    }
  };

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!noteTitle.trim()) {
      addToast('Vui lòng nhập tiêu đề ghi chú / lời nhắc!', 'warning');
      return;
    }

    setSubmittingNote(true);
    try {
      await noteApi.create({
        title: noteTitle.trim(),
        amount: noteAmount ? Number(noteAmount) : 0,
        note_date: selectedDayModal.dateStr,
        remind_before_days: Number(noteRemindDays) || 3,
        color: noteColor,
        note: noteDetail.trim(),
      });
      addToast('Đã lưu ghi chú / lời nhắc thành công!', 'success');
      setNoteTitle('');
      setNoteAmount('');
      setNoteDetail('');
      setIsAddingNote(false);
      fetchNotes();
      refresh?.();
    } catch (err) {
      addToast(err.message || 'Không thể tạo ghi chú', 'error');
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleToggleNote = async (noteId) => {
    try {
      await noteApi.toggle(noteId);
      fetchNotes();
      refresh?.();
    } catch (err) {
      addToast('Lỗi khi cập nhật trạng thái', 'error');
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      await noteApi.delete(noteId);
      addToast('Đã xóa ghi chú!', 'info');
      fetchNotes();
      refresh?.();
    } catch (err) {
      addToast('Lỗi khi xóa ghi chú', 'error');
    }
  };

  const handlePayNote = (note) => {
    setSelectedDayModal(null);
    openTransactionModal({
      type: 'EXPENSE',
      amount: note.amount || '',
      note: note.title,
      transaction_date: selectedDayModal.dateStr,
    });
  };

  const totalIncome = transactions.filter((t) => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);

  const accountOptions = [
    { value: '', label: 'Tất cả tài khoản & hũ' },
    ...accounts.map((a) => ({ value: a.id, label: `${a.type === 'WALLET' ? 'Tài khoản' : 'Hũ tiết kiệm'} · ${a.name}` })),
  ];
  const categoryOptions = [
    { value: '', label: 'Tất cả danh mục' },
    ...categories.map((c) => ({ value: c.id, label: `${c.type === 'INCOME' ? 'Thu' : 'Chi'} · ${c.name}` })),
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <span className="p-2 bg-[#BDE0FE]/50 text-blue-800 rounded-2xl">
              <ArrowLeftRight size={20} />
            </span>
            <span>Sổ Giao Dịch</span>
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-400 mt-1">
            Lịch sử thu, chi và chuyển tiền theo từng ngày
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Toggle Chế độ xem: Danh sách / Lịch */}
          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
            <button
              type="button"
              onClick={() => setViewMode('LIST')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${viewMode === 'LIST'
                ? 'bg-[#BDE0FE]/50 text-blue-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              <List size={14} />
              <span>Danh sách</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('CALENDAR')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${viewMode === 'CALENDAR'
                ? 'bg-[#BDE0FE]/50 text-blue-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              <CalendarIcon size={14} />
              <span>Lịch tháng</span>
            </button>
          </div>

          <Button onClick={() => openTransactionModal()} className="shadow-sm font-extrabold">
            Thêm giao dịch
          </Button>
        </div>
      </div>

      {/* Bộ lọc */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Chuyển tháng */}
          <div className="flex items-center justify-between md:justify-start gap-2 bg-slate-50 rounded-2xl p-1.5">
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

          {/* Loại giao dịch */}
          <div className="flex items-center gap-1 p-1 bg-slate-100/80 rounded-2xl overflow-x-auto">
            {TYPE_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setTypeFilter(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${typeFilter === tab.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Thanh tìm kiếm theo từ khóa */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="Tìm kiếm giao dịch theo từ khóa (ghi chú, danh mục, tài khoản)..."
            className="w-full pl-10 pr-10 py-2.5 bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200/80 focus:border-[#A0C4FF] focus:ring-2 focus:ring-[#A0C4FF]/30 rounded-2xl text-xs font-semibold text-slate-800 placeholder-slate-400 transition-all outline-none"
          />
          {searchKeyword && (
            <button
              type="button"
              onClick={() => setSearchKeyword('')}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              title="Xóa tìm kiếm"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CustomSelect value={accountFilter} onChange={setAccountFilter} options={accountOptions} />
          <CustomSelect value={categoryFilter} onChange={setCategoryFilter} options={categoryOptions} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="px-4 py-3 rounded-2xl bg-[#F2FBF0] border border-[#CAFFBF]/70">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tổng thu</p>
            <p className="text-lg font-black text-emerald-700">+{formatVND(totalIncome)}</p>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-[#FFF0F6] border border-[#FFCCD5]/70">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tổng chi</p>
            <p className="text-lg font-black text-rose-600">-{formatVND(totalExpense)}</p>
          </div>
        </div>
      </div>

      {/* CHẾ ĐỘ XEM LỊCH THÁNG (CALENDAR VIEW) */}
      {viewMode === 'CALENDAR' ? (
        <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-100 shadow-sm space-y-3">
          {/* Thứ trong tuần */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-black text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100">
            <span>T2</span>
            <span>T3</span>
            <span>T4</span>
            <span>T5</span>
            <span>T6</span>
            <span className="text-blue-500">T7</span>
            <span className="text-rose-500">CN</span>
          </div>

          {/* Lưới các ô ngày */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
            {calendarDays.map((cell) => {
              if (cell.empty) {
                return (
                  <div
                    key={cell.key}
                    className="min-h-[80px] sm:min-h-[96px] rounded-2xl bg-slate-50/30 border border-transparent"
                  />
                );
              }

              return (
                <div
                  key={cell.key}
                  onClick={() => handleOpenDayModal(cell)}
                  className={`group relative min-h-[80px] sm:min-h-[96px] p-1.5 sm:p-2.5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 select-none ${cell.isToday
                    ? 'border-[#A0C4FF] bg-blue-50/30 ring-2 ring-[#A0C4FF]/40'
                    : 'border-slate-100/90 bg-white hover:border-[#BDE0FE]'
                    }`}
                >
                  <div className="flex items-center">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-xl text-xs font-black ${cell.isToday
                        ? 'bg-[#A0C4FF] text-blue-950 shadow-xs'
                        : 'text-slate-700 group-hover:text-blue-600'
                        }`}
                    >
                      {cell.day}
                    </span>
                  </div>

                  <div className="space-y-1 mt-1 overflow-hidden">
                    {/* Ghi chú & Lời nhắc trong ngày */}
                    {cell.notes && cell.notes.length > 0 && (
                      <div className="space-y-0.5">
                        {cell.notes.slice(0, 2).map((n) => (
                          <div
                            key={n.id}
                            style={{
                              backgroundColor: `${n.color || '#A0C4FF'}30`,
                              borderColor: `${n.color || '#A0C4FF'}70`,
                            }}
                            className={`flex items-center gap-1 text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-lg border truncate transition-all ${n.is_completed ? 'line-through opacity-50 text-slate-400' : 'text-slate-800'
                              }`}
                            title={n.title}
                          >
                            <span className="text-[10px] shrink-0">🔔</span>
                            <span className="truncate">{n.title}</span>
                          </div>
                        ))}
                        {cell.notes.length > 2 && (
                          <div className="text-[9px] font-bold text-slate-400 pl-0.5">
                            +{cell.notes.length - 2} lời nhắc
                          </div>
                        )}
                      </div>
                    )}

                    {/* Tổng chi trong ngày */}
                    {cell.expense > 0 && (
                      <div className="text-[10px] sm:text-xs font-black text-rose-600 bg-rose-50/80 px-1.5 py-0.5 rounded-lg truncate text-right">
                        -{formatVND(cell.expense)}
                      </div>
                    )}

                    {/* Tổng thu trong ngày */}
                    {cell.income > 0 && (
                      <div className="text-[10px] sm:text-xs font-black text-emerald-700 bg-emerald-50/80 px-1.5 py-0.5 rounded-lg truncate text-right">
                        +{formatVND(cell.income)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* CHẾ ĐỘ XEM DANH SÁCH THÔNG THƯỜNG */
        groups.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-200">
            <Receipt size={32} className="mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-400">
              {searchKeyword
                ? `Không tìm thấy giao dịch nào khớp với từ khóa "${searchKeyword}".`
                : 'Không có giao dịch nào phù hợp bộ lọc.'}
            </p>
            {searchKeyword && (
              <button
                type="button"
                onClick={() => setSearchKeyword('')}
                className="mt-3 px-4 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer"
              >
                Xóa tìm kiếm
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="space-y-5">
              {paginatedGroups.map((g) => (
                <div key={g.date} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 bg-slate-50/80 border-b border-slate-100">
                    <div>
                      <span className="text-sm font-black text-slate-800">{formatDate(g.date)}</span>
                      <span className="ml-2 text-xs font-semibold text-slate-400">{formatWeekday(g.date)}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-extrabold">
                      {g.income > 0 && <span className="text-emerald-600">+{formatVND(g.income)}</span>}
                      {g.expense > 0 && <span className="text-rose-500">-{formatVND(g.expense)}</span>}
                    </div>
                  </div>

                  <ul className="divide-y divide-slate-50">
                    {g.items.map((t) => {
                      const meta = TX_META[t.type];
                      const isTransfer = t.type === 'TRANSFER';
                      const Icon = isTransfer ? ArrowLeftRight : getIcon(t.category?.icon);
                      const color = isTransfer ? '#A0C4FF' : t.category?.color || '#CBD5E1';
                      return (
                        <li
                          key={t.id}
                          onClick={() => setSelectedTx(t)}
                          className="flex items-center gap-3.5 px-5 py-3.5 hover:bg-slate-50/80 transition-colors cursor-pointer group"
                          title="Nhấp để xem chi tiết giao dịch"
                        >
                          <div
                            style={{ backgroundColor: withAlpha(color, '35'), color }}
                            className="p-2.5 rounded-2xl shrink-0 group-hover:scale-105 transition-transform shadow-xs"
                          >
                            <Icon size={18} />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-extrabold text-slate-800 truncate">
                                {isTransfer ? 'Chuyển tiền' : t.category?.name || 'Chưa phân loại'}
                              </p>
                              {t.image_url && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-blue-600 bg-blue-50/90 border border-blue-200/60 px-1.5 py-0.5 rounded-md shadow-2xs">
                                  <Camera size={10} />
                                  <span>Ảnh</span>
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] font-semibold text-slate-400 truncate flex items-center gap-1 flex-wrap mt-0.5">
                              {isTransfer ? (
                                <>
                                  <span>{t.from_account?.name}</span>
                                  <ArrowRight size={11} />
                                  <span>{t.to_account?.name}</span>
                                </>
                              ) : (
                                <span>{(t.type === 'INCOME' ? t.to_account : t.from_account)?.name}</span>
                              )}
                              {t.note && <span className="text-slate-300">•</span>}
                              {t.note && <span className="truncate">{t.note}</span>}
                            </p>
                          </div>

                          <div className={`text-sm font-black whitespace-nowrap ${meta.text}`}>
                            {meta.sign}
                            {formatVND(t.amount)}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            {/* Thanh phân trang 1, 2, 3... */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 px-1 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-400">
                  Hiển thị ngày <span className="font-bold text-slate-700">{(currentPage - 1) * PAGE_SIZE + 1}</span> - <span className="font-bold text-slate-700">{Math.min(currentPage * PAGE_SIZE, groups.length)}</span> trên <span className="font-bold text-slate-700">{groups.length}</span> ngày có giao dịch
                </p>

                <div className="flex items-center gap-1.5 select-none">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 200, behavior: 'smooth' });
                    }}
                    disabled={currentPage === 1}
                    className="p-2 rounded-xl text-xs font-bold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed transition-all shadow-2xs cursor-pointer"
                    title="Trang trước"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {getPageNumbers().map((pageNum, idx) => {
                    if (pageNum === '...') {
                      return (
                        <span key={`dots-${idx}`} className="px-2 text-xs font-bold text-slate-400 select-none">
                          ...
                        </span>
                      );
                    }

                    const isActive = pageNum === currentPage;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => {
                          setCurrentPage(pageNum);
                          window.scrollTo({ top: 200, behavior: 'smooth' });
                        }}
                        className={`w-9 h-9 rounded-xl text-xs font-black transition-all cursor-pointer ${isActive
                          ? 'bg-[#A0C4FF] text-blue-950 shadow-xs ring-2 ring-[#A0C4FF]/40'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-blue-300'
                          }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 200, behavior: 'smooth' });
                    }}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-xl text-xs font-bold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed transition-all shadow-2xs cursor-pointer"
                    title="Trang sau"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      )}

      {/* Modal chi tiết ngày (Giao dịch + Lời nhắc & Ghi chú) khi click vào ô Lịch */}
      <Modal
        isOpen={!!selectedDayModal}
        onClose={() => {
          setSelectedDayModal(null);
          setIsAddingNote(false);
        }}
        title={
          selectedDayModal ? (
            <div className="flex items-center gap-2 text-slate-800">
              <CalendarIcon size={20} className="text-blue-600" />
              <span>Chi tiết ngày {selectedDayModal.day}/{month}/{year}</span>
            </div>
          ) : ''
        }
        maxWidth="max-w-lg"
      >
        {selectedDayModal && (
          <div className="space-y-4">
            {/* Segmented Control chuyển tab: Giao dịch & Lời nhắc */}
            <div className="flex p-1 bg-slate-100/90 rounded-2xl gap-1">
              <button
                type="button"
                onClick={() => {
                  setModalTab('TRANSACTIONS');
                  setIsAddingNote(false);
                }}
                className={`flex-1 py-1.5 text-xs font-black rounded-xl transition-all ${modalTab === 'TRANSACTIONS'
                  ? 'bg-white text-slate-800 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
                  }`}
              >
                Giao dịch ({selectedDayModal.items.length})
              </button>
              <button
                type="button"
                onClick={() => setModalTab('NOTES')}
                className={`flex-1 py-1.5 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 ${modalTab === 'NOTES'
                  ? 'bg-white text-purple-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
                  }`}
              >
                <span>🔔 Lời nhắc & Ghi chú</span>
                {selectedDayNotes.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-purple-100 text-purple-700 font-extrabold">
                    {selectedDayNotes.length}
                  </span>
                )}
              </button>
            </div>

            {/* TAB 1: GIAO DỊCH */}
            {modalTab === 'TRANSACTIONS' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs font-bold">
                  <span className="text-slate-500">Tổng kết ngày:</span>
                  <div className="flex items-center gap-3">
                    {selectedDayModal.income > 0 && (
                      <span className="text-emerald-600">+{formatVND(selectedDayModal.income)}</span>
                    )}
                    {selectedDayModal.expense > 0 && (
                      <span className="text-rose-600">-{formatVND(selectedDayModal.expense)}</span>
                    )}
                    {selectedDayModal.income === 0 && selectedDayModal.expense === 0 && (
                      <span className="text-slate-400">Không phát sinh thu chi</span>
                    )}
                  </div>
                </div>

                {selectedDayModal.items.length === 0 ? (
                  <div className="py-8 text-center text-xs font-semibold text-slate-400 space-y-2 bg-slate-50/40 rounded-2xl border border-dashed border-slate-200">
                    <div className="text-2xl">🌸</div>
                    <p>Ngày này bạn chưa phát sinh giao dịch nào.</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                    {selectedDayModal.items.map((t) => {
                      const meta = TX_META[t.type];
                      const isTransfer = t.type === 'TRANSFER';
                      const Icon = isTransfer ? ArrowLeftRight : getIcon(t.category?.icon);
                      const color = isTransfer ? '#A0C4FF' : t.category?.color || '#CBD5E1';
                      return (
                        <li
                          key={t.id}
                          onClick={() => setSelectedTx(t)}
                          className="py-2.5 px-2 flex items-center gap-3 hover:bg-slate-50/80 rounded-2xl transition-colors cursor-pointer group"
                          title="Nhấp để xem chi tiết giao dịch"
                        >
                          <div
                            style={{ backgroundColor: withAlpha(color, '35'), color }}
                            className="p-2 rounded-xl shrink-0 group-hover:scale-105 transition-transform"
                          >
                            <Icon size={16} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="text-xs font-extrabold text-slate-800 truncate">
                                {isTransfer ? 'Chuyển tiền' : t.category?.name || 'Chưa phân loại'}
                              </p>
                              {t.image_url && (
                                <span className="inline-flex items-center gap-0.5 text-[9px] font-extrabold text-blue-600 bg-blue-50 px-1 py-0.2 rounded border border-blue-200/50">
                                  <Camera size={9} />
                                  <span>Ảnh</span>
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 truncate">
                              {t.note || (isTransfer ? `${t.from_account?.name} → ${t.to_account?.name}` : (t.type === 'INCOME' ? t.to_account?.name : t.from_account?.name))}
                            </p>
                          </div>
                          <span className={`text-xs font-black whitespace-nowrap ${meta.text}`}>
                            {meta.sign}{formatVND(t.amount)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <div className="pt-2 border-t border-slate-100 flex justify-end gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => setSelectedDayModal(null)}
                    className="px-5 rounded-2xl"
                  >
                    Đóng
                  </Button>
                  <Button
                    onClick={() => {
                      const dateStr = selectedDayModal.dateStr;
                      setSelectedDayModal(null);
                      openTransactionModal({ type: 'EXPENSE', transaction_date: dateStr });
                    }}
                    className="px-5 rounded-2xl font-extrabold"
                  >
                    Thêm giao dịch ngày này
                  </Button>
                </div>
              </div>
            )}

            {/* TAB 2: LỜI NHẮC & GHI CHÚ */}
            {modalTab === 'NOTES' && (
              <div className="space-y-3">
                {isAddingNote ? (
                  /* Form thêm ghi chú mới */
                  <form onSubmit={handleCreateNote} className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-100 animate-in fade-in">
                    <p className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                      <span>🔔</span>
                      <span>Thêm lời nhắc mới cho ngày {selectedDayModal.day}/{month}</span>
                    </p>

                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">
                        Tiêu đề lời nhắc <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={noteTitle}
                        onChange={(e) => setNoteTitle(e.target.value)}
                        placeholder="VD: Nộp học phí kỳ 1, Tiền điện, Đám cưới bạn..."
                        className="w-full px-4 py-2.5 text-xs font-semibold rounded-2xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                        required
                        autoFocus
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 block mb-1">
                          Số tiền ước tính (VND)
                        </label>
                        <MoneyInput
                          value={noteAmount}
                          onChange={setNoteAmount}
                          placeholder="0"
                          size="md"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 block mb-1">
                          Thông báo nhắc trước
                        </label>
                        <CustomSelect
                          value={noteRemindDays}
                          onChange={(val) => setNoteRemindDays(Number(val))}
                          options={REMIND_OPTIONS}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">
                        Màu sắc đánh dấu
                      </label>
                      <div className="flex items-center gap-2">
                        {NOTE_COLORS.map((c) => (
                          <button
                            key={c.value}
                            type="button"
                            onClick={() => setNoteColor(c.value)}
                            style={{ backgroundColor: c.value }}
                            className={`w-7 h-7 rounded-full border transition-all ${noteColor === c.value
                              ? 'ring-2 ring-blue-500 ring-offset-2 scale-110 border-white'
                              : 'border-slate-200 hover:scale-105'
                              }`}
                            title={c.label}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">
                        Ghi chú chi tiết (nếu có)
                      </label>
                      <textarea
                        rows={2}
                        value={noteDetail}
                        onChange={(e) => setNoteDetail(e.target.value)}
                        placeholder="Thêm thông tin tài khoản nộp, nội dung chuyển khoản..."
                        className="w-full px-4 py-2.5 text-xs font-medium rounded-2xl border border-slate-200 bg-white focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setIsAddingNote(false)}
                      >
                        Hủy
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        loading={submittingNote}
                        className="font-extrabold"
                      >
                        Lưu lời nhắc
                      </Button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-center justify-between pb-1">
                      <span className="text-xs font-extrabold text-slate-600">
                        Lời nhắc ngày {selectedDayModal.day}/{month}/{year}
                      </span>
                      <Button
                        variant="primary"
                        onClick={() => setIsAddingNote(true)}
                        className="font-extrabold whitespace-nowrap text-xs h-9 px-4 rounded-2xl"
                      >
                        Thêm lời nhắc
                      </Button>
                    </div>

                    {selectedDayNotes.length === 0 ? (
                      <div className="py-8 text-center text-xs font-semibold text-slate-400 space-y-2 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                        <div className="text-2xl">🔔</div>
                        <p className="font-bold text-slate-700">Chưa có lời nhắc nào cho ngày này</p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                        {selectedDayNotes.map((n) => (
                          <div
                            key={n.id}
                            style={{
                              backgroundColor: `${n.color || '#A0C4FF'}18`,
                              borderColor: `${n.color || '#A0C4FF'}50`,
                            }}
                            className={`p-3 rounded-2xl border transition-all flex items-start gap-2.5 ${n.is_completed ? 'opacity-55 bg-slate-50/80' : ''
                              }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleNote(n.id)}
                              className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors shrink-0"
                              title={n.is_completed ? 'Đánh dấu chưa xong' : 'Đánh dấu đã hoàn thành'}
                            >
                              {n.is_completed ? (
                                <CheckCircle2 size={18} className="text-emerald-600" />
                              ) : (
                                <Circle size={18} />
                              )}
                            </button>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`text-xs font-black text-slate-800 ${n.is_completed ? 'line-through text-slate-400' : ''}`}>
                                  {n.title}
                                </span>
                                {n.amount > 0 && (
                                  <span className="text-[11px] font-black text-blue-800 bg-white px-2 py-0.5 rounded-lg border border-blue-100 shadow-2xs">
                                    {formatVND(n.amount)}
                                  </span>
                                )}
                                <span className="text-[10px] font-bold text-slate-400 bg-white/70 px-1.5 py-0.5 rounded-md">
                                  Báo trước {n.remind_before_days} ngày
                                </span>
                              </div>
                              {n.note && (
                                <p className="text-[11px] text-slate-500 mt-1 whitespace-pre-wrap">{n.note}</p>
                              )}
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              {!n.is_completed && n.amount > 0 && (
                                <button
                                  type="button"
                                  onClick={() => handlePayNote(n)}
                                  className="px-2 py-1 text-[11px] font-bold rounded-xl bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 transition-colors shadow-2xs cursor-pointer"
                                  title="Tạo giao dịch chi tiền cho khoản này"
                                >
                                  Chi ngay
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteNote(n.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-white rounded-xl transition-colors cursor-pointer"
                                title="Xóa ghi chú này"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-100 flex justify-end">
                      <Button
                        variant="secondary"
                        onClick={() => setSelectedDayModal(null)}
                        className="px-5 rounded-2xl"
                      >
                        Đóng
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal Xem chi tiết giao dịch */}
      <TransactionDetailModal
        isOpen={!!selectedTx}
        onClose={() => setSelectedTx(null)}
        transaction={selectedTx}
      />
    </div>
  );
};

export default Transactions;
