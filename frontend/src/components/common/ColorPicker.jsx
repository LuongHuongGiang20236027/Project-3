import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check, Plus } from 'lucide-react';

export const PRESET_PASTEL_COLORS = [
  { value: '#A0C4FF', label: 'Baby Blue' },
  { value: '#FFC6FF', label: 'Pastel Pink' },
  { value: '#CAFFBF', label: 'Mint Green' },
  { value: '#FFD6A5', label: 'Peach Coral' },
  { value: '#FDFFB6', label: 'Butter Lemon' },
  { value: '#E2D9F3', label: 'Lavender' },
  { value: '#FFCCD5', label: 'Sakura Rose' },
  { value: '#BDE0FE', label: 'Soft Sky' },
];

// ===== Hàm chuyển đổi màu HEX <-> HSV =====
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const hexToRgb = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return { r: 160, g: 196, b: 255 };
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};

const rgbToHex = ({ r, g, b }) =>
  '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

const rgbToHsv = ({ r, g, b }) => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max };
};

const hsvToRgb = ({ h, s, v }) => {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
};

// Vùng kéo thả dùng chung (pointer events)
const useDrag = (onMove) => {
  const ref = useRef(null);
  const handle = (e) => {
    const rect = ref.current.getBoundingClientRect();
    onMove(
      clamp((e.clientX - rect.left) / rect.width, 0, 1),
      clamp((e.clientY - rect.top) / rect.height, 0, 1)
    );
  };
  const onPointerDown = (e) => {
    e.preventDefault();
    ref.current.setPointerCapture(e.pointerId);
    handle(e);
  };
  const onPointerMove = (e) => {
    if (ref.current.hasPointerCapture(e.pointerId)) handle(e);
  };
  return { ref, onPointerDown, onPointerMove };
};

export const ColorPicker = ({
  label = 'Màu sắc đại diện',
  value = '#A0C4FF',
  onChange,
  className = ''
}) => {
  const [open, setOpen] = useState(false);
  const [hsv, setHsv] = useState(() => rgbToHsv(hexToRgb(value)));
  const [hexText, setHexText] = useState((value || '#A0C4FF').toUpperCase());
  const lastEmitted = useRef(value);

  // Đồng bộ khi giá trị đổi từ bên ngoài (chọn preset / mở form sửa)
  useEffect(() => {
    if ((value || '').toUpperCase() !== (lastEmitted.current || '').toUpperCase()) {
      setHsv(rgbToHsv(hexToRgb(value)));
    }
    setHexText((value || '').toUpperCase());
  }, [value]);

  const isPreset = PRESET_PASTEL_COLORS.some(
    (c) => c.value.toLowerCase() === (value || '').toLowerCase()
  );

  const emit = (next) => {
    setHsv(next);
    const hex = rgbToHex(hsvToRgb(next));
    lastEmitted.current = hex;
    onChange(hex);
  };

  const svDrag = useDrag((x, y) => emit({ ...hsv, s: x, v: 1 - y }));
  const hueDrag = useDrag((x) => emit({ ...hsv, h: x * 360 }));

  const handleHexInput = (e) => {
    let text = e.target.value.toUpperCase().replace(/[^#0-9A-F]/g, '');
    if (!text.startsWith('#')) text = '#' + text;
    text = text.slice(0, 7);
    setHexText(text);
    if (/^#[0-9A-F]{6}$/.test(text)) {
      const next = rgbToHsv(hexToRgb(text));
      setHsv(next);
      lastEmitted.current = text;
      onChange(text);
    }
  };

  const handleEyeDropper = async () => {
    if (!window.EyeDropper) return;
    try {
      const res = await new window.EyeDropper().open();
      const hex = res.sRGBHex.toUpperCase();
      setHsv(rgbToHsv(hexToRgb(hex)));
      lastEmitted.current = hex;
      onChange(hex);
    } catch {
      // Người dùng hủy chọn
    }
  };

  const hueColor = rgbToHex(hsvToRgb({ h: hsv.h, s: 1, v: 1 }));

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-400">Đang chọn:</span>
          <span
            style={{ backgroundColor: value }}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-black text-slate-800 shadow-2xs uppercase tracking-wider border border-black/10"
          >
            {value}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-9 gap-2 pt-1 items-center">
        {/* 8 Màu Pastel tiêu chuẩn */}
        {PRESET_PASTEL_COLORS.map((c) => {
          const isSelected = (value || '').toLowerCase() === c.value.toLowerCase();
          return (
            <button
              key={c.value}
              type="button"
              onClick={() => onChange(c.value)}
              style={{ backgroundColor: c.value }}
              className={`h-9 w-full rounded-2xl transition-all duration-200 flex items-center justify-center shadow-xs cursor-pointer ${
                isSelected
                  ? 'ring-3 ring-offset-2 ring-slate-700 scale-110 shadow-md'
                  : 'hover:scale-105 hover:opacity-90 opacity-85'
              }`}
              title={c.label}
            >
              {isSelected && <Check size={15} className="text-slate-800 stroke-[3]" />}
            </button>
          );
        })}

        {/* Nút 9: mở bảng màu tự chọn */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          style={
            !isPreset
              ? { backgroundColor: value }
              : { background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #a1c4fd 100%)' }
          }
          className={`h-9 w-full rounded-2xl transition-all duration-200 flex items-center justify-center shadow-xs cursor-pointer group ${
            !isPreset || open
              ? 'ring-3 ring-offset-2 ring-slate-700 scale-110 shadow-md'
              : 'hover:scale-105 hover:shadow-md'
          }`}
          title="Bảng màu tự chọn"
        >
          {!isPreset ? (
            <Check size={15} className="text-slate-800 stroke-[3]" />
          ) : open ? (
            <Palette size={16} className="text-slate-700 rotate-12 transition-transform" />
          ) : (
            <Palette size={16} className="text-slate-700 group-hover:rotate-12 transition-transform" />
          )}
        </button>
      </div>

      {/* BẢNG MÀU TỰ CHỌN (hiện ngay bên dưới) */}
      {open && (
        <div className="mt-3 p-4 bg-white rounded-3xl border border-slate-100 shadow-lg animate-in fade-in zoom-in-95 duration-150">
          {/* Vùng chọn độ đậm / sáng */}
          <div
            {...svDrag}
            className="relative h-40 w-full rounded-2xl cursor-crosshair touch-none select-none overflow-hidden"
            style={{ backgroundColor: hueColor }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
            <div
              className="absolute w-5 h-5 -ml-2.5 -mt-2.5 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgba(0,0,0,0.25)] pointer-events-none"
              style={{
                left: `${hsv.s * 100}%`,
                top: `${(1 - hsv.v) * 100}%`,
                backgroundColor: value,
              }}
            />
          </div>

          {/* Thanh chọn sắc độ (hue) */}
          <div
            {...hueDrag}
            className="relative h-3.5 w-full mt-4 rounded-full cursor-pointer touch-none select-none"
            style={{
              background:
                'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)',
            }}
          >
            <div
              className="absolute top-1/2 w-5 h-5 -ml-2.5 -mt-2.5 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgba(0,0,0,0.25)] pointer-events-none"
              style={{ left: `${(hsv.h / 360) * 100}%`, backgroundColor: hueColor }}
            />
          </div>

          {/* Ô nhập mã HEX + ống hút màu */}
          <div className="flex items-center gap-2 mt-4">
            <div className="flex-1 flex items-center gap-3 px-3 py-2 rounded-2xl border border-slate-200 bg-white focus-within:border-[#A0C4FF] focus-within:ring-2 focus-within:ring-[#A0C4FF]/40">
              <span
                className="w-7 h-7 rounded-full border border-black/10 shrink-0"
                style={{ backgroundColor: value }}
              />
              <input
                type="text"
                value={hexText}
                onChange={handleHexInput}
                spellCheck={false}
                maxLength={7}
                className="w-full bg-transparent outline-none text-sm font-bold text-slate-800 tracking-wider uppercase"
              />
            </div>
            {typeof window !== 'undefined' && window.EyeDropper && (
              <button
                type="button"
                onClick={handleEyeDropper}
                className="p-3 rounded-2xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                title="Chọn màu từ màn hình"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m2 22 1-1h3l9-9" />
                  <path d="M3 21v-3l9-9" />
                  <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z" />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ColorPicker;
