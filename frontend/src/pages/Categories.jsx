import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { categoryApi } from '../api/category.api';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import ColorPicker from '../components/common/ColorPicker';
import { useToast } from '../context/ToastContext';
import { getIcon, CATEGORY_ICON_OPTIONS, withAlpha } from '../utils/ui';
import { Layers, Plus, Search, Edit2, AlertCircle, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

const TYPE_META = {
  EXPENSE: {
    label: 'Chi tiêu',
    icon: ArrowUpRight,
    chip: 'bg-[#FFE3EA] text-rose-600',
    defaultColor: '#FFD6A5',
    placeholders: ['Vd: Ăn uống', 'Vd: Cà phê & trà sữa', 'Vd: Tiền điện nước', 'Vd: Xăng xe', 'Vd: Mua sắm'],
  },
  INCOME: {
    label: 'Thu nhập',
    icon: ArrowDownLeft,
    chip: 'bg-[#E5FFDF] text-emerald-700',
    defaultColor: '#CAFFBF',
    placeholders: ['Vd: Lương tháng', 'Vd: Thưởng', 'Vd: Làm thêm', 'Vd: Tiền lãi', 'Vd: Được tặng'],
  },
};

const FILTERS = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'EXPENSE', label: 'Chi tiêu' },
  { id: 'INCOME', label: 'Thu nhập' },
];

export const Categories = () => {
  const { refreshTrigger } = useOutletContext();
  const { addToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('EXPENSE');
  const [icon, setIcon] = useState('tag');
  const [color, setColor] = useState('#FFD6A5');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  const fetchCategories = async () => {
    try {
      const res = await categoryApi.getAll();
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [refreshTrigger]);

  const openCreate = () => {
    const t = activeFilter === 'INCOME' ? 'INCOME' : 'EXPENSE';
    setEditing(null);
    setPlaceholderIdx(Math.floor(Math.random() * 5));
    setName('');
    setType(t);
    setIcon(t === 'INCOME' ? 'briefcase' : 'utensils');
    setColor(TYPE_META[t].defaultColor);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setName(cat.name);
    setType(cat.type);
    setIcon(cat.icon || 'tag');
    setColor(cat.color || '#A0C4FF');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleChangeType = (t) => {
    setType(t);
    setColor(TYPE_META[t].defaultColor);
    setIcon(t === 'INCOME' ? 'briefcase' : 'utensils');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      if (editing) {
        await categoryApi.update(editing.id, { name, icon, color });
        addToast('Đã cập nhật danh mục!', 'success');
      } else {
        await categoryApi.create({ name, type, icon, color });
        addToast('Đã thêm danh mục mới!', 'success');
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err) {
      setFormError(err.message || 'Thao tác không thành công');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = categories.filter(
    (c) =>
      (activeFilter === 'ALL' || c.type === activeFilter) &&
      c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const PreviewIcon = getIcon(icon);
  const placeholder = TYPE_META[type].placeholders[placeholderIdx % TYPE_META[type].placeholders.length];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <span className="p-2 bg-[#E8D4FF]/40 text-purple-700 rounded-2xl">
              <Layers size={20} />
            </span>
            <span>Danh Mục Thu Chi</span>
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-400 mt-1">
            Phân loại khoản thu và khoản chi bằng icon & màu sắc riêng của bạn
          </p>
        </div>

        <Button onClick={openCreate} className="shadow-sm font-extrabold">
          Thêm danh mục
        </Button>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-3.5 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-2xl w-full md:w-auto">
          {FILTERS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`flex-1 md:flex-none px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeFilter === tab.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="w-full md:w-72">
          <Input
            icon={Search}
            placeholder="Tìm tên danh mục..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Danh sách */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-200 text-sm font-semibold text-slate-400">
          Chưa có danh mục phù hợp. Hãy bấm "Thêm danh mục" để tạo mới!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((cat) => {
            const Icon = getIcon(cat.icon);
            const meta = TYPE_META[cat.type];
            return (
              <div
                key={cat.id}
                style={{ backgroundColor: withAlpha(cat.color, '1c'), borderColor: withAlpha(cat.color, '66') }}
                className="group relative p-4 rounded-3xl border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      style={{ color: cat.color }}
                      className="p-3 bg-white rounded-2xl shadow-sm shrink-0"
                    >
                      <Icon size={20} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-slate-800 text-sm truncate">{cat.name}</h4>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${meta.chip}`}>
                        {meta.label}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => openEdit(cat)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-white/80 rounded-xl transition-colors shrink-0"
                    title="Chỉnh sửa"
                  >
                    <Edit2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Thêm / Sửa */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editing ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
        maxWidth="max-w-lg"
      >
        {formError && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-700 flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Xem trước */}
          <div
            style={{ backgroundColor: withAlpha(color, '25'), borderColor: withAlpha(color, '70') }}
            className="p-4 rounded-3xl border flex items-center gap-3.5 transition-all"
          >
            <div style={{ color }} className="p-3 bg-white rounded-2xl shadow-sm">
              <PreviewIcon size={24} />
            </div>
            <div className="min-w-0">
              <p className="font-black text-slate-800 truncate">{name.trim() || 'Tên danh mục'}</p>
              <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${TYPE_META[type].chip}`}>
                {TYPE_META[type].label}
              </span>
            </div>
          </div>

          {/* Loại: chỉ chọn lúc tạo */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Loại danh mục</label>
            <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100/80 rounded-2xl">
              {Object.entries(TYPE_META).map(([key, meta]) => {
                const Icon = meta.icon;
                const isActive = type === key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!!editing}
                    onClick={() => handleChangeType(key)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                      isActive ? `${meta.chip} shadow-sm` : 'text-slate-500'
                    } ${editing && !isActive ? 'opacity-40' : ''} ${editing ? 'cursor-not-allowed' : ''}`}
                  >
                    <Icon size={15} />
                    {meta.label}
                  </button>
                );
              })}
            </div>
            {editing && (
              <p className="text-[11px] font-semibold text-slate-400">
                Không thể đổi loại danh mục đã tạo để tránh sai lệch lịch sử giao dịch.
              </p>
            )}
          </div>

          <Input
            label="Tên danh mục"
            placeholder={placeholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
          />

          <ColorPicker value={color} onChange={setColor} />

          {/* Icon */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Biểu tượng</label>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
              {CATEGORY_ICON_OPTIONS.map((opt) => {
                const Icon = getIcon(opt.id);
                const isSelected = icon === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.label}
                    onClick={() => setIcon(opt.id)}
                    style={isSelected ? { backgroundColor: withAlpha(color, '40'), borderColor: color } : {}}
                    className={`aspect-square rounded-2xl border flex items-center justify-center transition-all ${
                      isSelected
                        ? 'border-2 text-slate-900 scale-105'
                        : 'bg-slate-50/80 border-slate-200/80 text-slate-500 hover:bg-white hover:text-slate-800'
                    }`}
                  >
                    <Icon size={19} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} className="px-5 rounded-2xl">
              Hủy
            </Button>
            <Button type="submit" loading={submitting} className="px-7 rounded-2xl font-black">
              {editing ? 'Lưu thay đổi' : 'Thêm danh mục'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Categories;
