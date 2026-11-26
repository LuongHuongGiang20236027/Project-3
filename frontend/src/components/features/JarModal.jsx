import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import MoneyInput from '../common/MoneyInput';
import ColorPicker from '../common/ColorPicker';
import {
  PiggyBank,
  Shield,
  Home,
  Car,
  Smartphone,
  Plane,
  Gift,
  Sparkles,
  Zap,
  AlertCircle
} from 'lucide-react';

export const JAR_ICONS = [
  { id: 'piggy-bank', label: 'Heo tích lũy', icon: PiggyBank },
  { id: 'shield', label: 'Phòng thân', icon: Shield },
  { id: 'home', label: 'Tiền trọ / Nhà', icon: Home },
  { id: 'car', label: 'Xe cộ', icon: Car },
  { id: 'smartphone', label: 'Điện thoại', icon: Smartphone },
  { id: 'plane', label: 'Du lịch', icon: Plane },
  { id: 'gift', label: 'Quà biếu', icon: Gift },
  { id: 'zap', label: 'Điện nước', icon: Zap },
  { id: 'sparkles', label: 'Ước mơ', icon: Sparkles },
];

const JAR_PRESETS = [
  { name: 'Tiền trọ', icon: 'home', color: '#FFCCD5' },
  { name: 'Quỹ phòng thân', icon: 'shield', color: '#CAFFBF' },
  { name: 'Điện nước & Wifi', icon: 'zap', color: '#FDFFB6' },
  { name: 'Tiền xăng xe', icon: 'car', color: '#A0C4FF' },
  { name: 'Đổi điện thoại', icon: 'smartphone', color: '#FFD6A5' },
  { name: 'Du lịch xả hơi', icon: 'plane', color: '#BDE0FE' },
  { name: 'Quà biếu & Hiếu hỉ', icon: 'gift', color: '#FFC6FF' },
];

export const JarModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  loading = false,
  error = ''
}) => {
  const [name, setName] = useState('');
  const [balance, setBalance] = useState('');
  const [color, setColor] = useState('#FFC6FF');
  const [icon, setIcon] = useState('piggy-bank');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setBalance(initialData.balance !== undefined ? String(Math.round(Number(initialData.balance))) : '');
      setColor(initialData.color || '#FFC6FF');
      setIcon(initialData.icon || 'piggy-bank');
    } else {
      setName('');
      setBalance('');
      setColor('#FFC6FF');
      setIcon('piggy-bank');
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({
      name: name.trim(),
      balance: Number(balance) || 0,
      color,
      icon
    });
  };

  const handleSelectPreset = (preset) => {
    setName(preset.name);
    setIcon(preset.icon);
    setColor(preset.color);
  };

  const CurrentIconObj = JAR_ICONS.find((item) => item.id === icon) || JAR_ICONS[0];
  const CurrentIconComponent = CurrentIconObj.icon;
  const displayBalance = Number(balance) || 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Chỉnh sửa hũ tiết kiệm' : 'Tạo hũ tiết kiệm mới'}
      maxWidth="max-w-lg"
    >
      {error && (
        <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-700 flex items-center gap-2">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* KHỐI XEM TRƯỚC HŨ TIẾT KIỆM (LIVE PREVIEW) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Xem trước hũ tiết kiệm
            </span>
            <span className="text-[11px] font-bold text-pink-600 bg-pink-50 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles size={11} /> Trực quan
            </span>
          </div>

          <div
            style={{
              backgroundColor: `${color}25`,
              borderColor: `${color}70`
            }}
            className="p-5 rounded-3xl border transition-all duration-300 relative overflow-hidden shadow-sm"
          >
            {/* Vòng tròn trang trí mờ ảo */}
            <div
              style={{ backgroundColor: `${color}40` }}
              className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full pointer-events-none transition-all duration-500"
            />

            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3.5">
                <div
                  style={{ color: color }}
                  className="p-3 bg-white rounded-2xl shadow-sm border border-white/80 flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-105"
                >
                  <CurrentIconComponent size={24} />
                </div>
                <div>
                  <h4 className="font-black text-slate-800 text-base leading-tight truncate max-w-[200px]">
                    {name.trim() || 'Tên hũ của bạn'}
                  </h4>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                    Hũ tiết kiệm / Tiền cất riêng
                  </p>
                </div>
              </div>

              <span
                style={{ backgroundColor: color }}
                className="text-[10px] font-extrabold text-slate-800 px-2.5 py-1 rounded-full shadow-xs"
              >
                {CurrentIconObj.label}
              </span>
            </div>

            <div className="mt-4 pt-3 border-t border-black/5 flex items-baseline justify-between relative z-10">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Số tiền đang có
              </span>
              <div className="text-xl font-black text-slate-800 tracking-tight">
                {displayBalance.toLocaleString('vi-VN')}{' '}
                <span className="text-xs font-bold text-slate-600">VND</span>
              </div>
            </div>
          </div>
        </div>

        {/* GỢI Ý NHANH HŨ PHỔ BIẾN */}
        {!initialData && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Gợi ý mục đích để dành phổ biến
            </span>
            <div className="flex flex-wrap gap-1.5">
              {JAR_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all duration-150 flex items-center gap-1.5 ${
                    name === preset.name
                      ? 'bg-white shadow-xs border-slate-400 text-slate-900 scale-102'
                      : 'bg-slate-50/90 border-slate-200/80 text-slate-600 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: preset.color }}
                  />
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* NHẬP TÊN HŨ */}
        <Input
          label="Tên hũ tích lũy"
          placeholder="Vd: Quỹ phòng thân, Tiền trọ, Tiền điện nước..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoFocus={!initialData}
        />

        {/* NHẬP SỐ DƯ BAN ĐẦU */}
        <MoneyInput
          label={initialData ? 'Số dư hiện tại' : 'Số dư ban đầu'}
          placeholder="0"
          value={balance}
          onChange={setBalance}
          disabled={!!initialData}
          helperText={
            initialData
              ? 'Số dư tự thay đổi theo các giao dịch chuyển vào / chi từ hũ'
              : 'Số tiền có sẵn trong hũ tiết kiệm khi bắt đầu theo dõi'
          }
        />

        {/* CHỌN MÀU SẮC ĐẠI DIỆN KÈM BẢNG MÀU TỰ CHỌN */}
        <ColorPicker
          label="Màu sắc đại diện"
          value={color}
          onChange={setColor}
        />

        {/* CHỌN BIỂU TƯỢNG ĐẠI DIỆN */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
            Biểu tượng đại diện
          </label>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-1">
            {JAR_ICONS.map((item) => {
              const IconComp = item.icon;
              const isSelected = icon === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIcon(item.id)}
                  style={
                    isSelected
                      ? {
                          backgroundColor: `${color}35`,
                          borderColor: color
                        }
                      : {}
                  }
                  className={`flex flex-col items-center justify-center p-2.5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'border-2 text-slate-900 shadow-xs font-extrabold scale-102'
                      : 'bg-slate-50/80 border-slate-200/80 text-slate-500 hover:bg-white hover:text-slate-800'
                  }`}
                >
                  <IconComp size={20} className={isSelected ? 'text-slate-900' : 'text-slate-500'} />
                  <span className="text-[11px] font-bold mt-1 tracking-tight truncate w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="px-5 rounded-2xl font-bold"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            variant="pink"
            loading={loading}
            className="px-6 rounded-2xl font-black shadow-sm bg-[#FFC6FF] hover:bg-[#ffb3ff] text-slate-900"
          >
            {initialData ? 'Lưu thay đổi' : 'Tạo hũ tiết kiệm'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default JarModal;

