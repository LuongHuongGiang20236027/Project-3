const MAX_DIGITS = 13;

// "200000" -> "200.000"
const format = (digits) => (digits ? digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '');

/**
 * Ô nhập số tiền.
 * - Trong ô chỉ chứa chữ số thuần (không chèn dấu chấm khi đang gõ để tránh lỗi con trỏ / bộ gõ).
 * - Số tiền đã định dạng "200.000 đ" hiển thị ngay bên dưới ô.
 * value / onChange làm việc với chuỗi chữ số ("200000").
 */
export const MoneyInput = ({
  label,
  value = '',
  onChange,
  placeholder = '0',
  suffix = 'VND',
  helperText,
  disabled = false,
  autoFocus = false,
  size = 'md', // 'md' | 'lg' | 'xl'
  className = '',
}) => {
  const digits = String(value ?? '');

  const handleChange = (e) => {
    const next = e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, MAX_DIGITS);
    onChange(next);
  };

  const sizes = {
    md: 'py-3.5 text-lg rounded-2xl',
    lg: 'py-3.5 text-xl rounded-3xl',
    xl: 'py-4 text-2xl rounded-3xl',
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          autoFocus={autoFocus}
          disabled={disabled}
          value={digits}
          onChange={handleChange}
          placeholder={placeholder}
          className={`w-full pl-5 pr-16 ${sizes[size] || sizes.md} bg-slate-50/80 border border-slate-200/80 font-black text-slate-800 placeholder:text-slate-300 placeholder:font-semibold focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#A0C4FF] focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed`}
        />
        {suffix && (
          <span className="absolute right-5 top-1/2 -translate-y-1/2 text-sm font-extrabold text-slate-400">
            {suffix}
          </span>
        )}
      </div>
      {digits && (
        <p className="text-sm font-extrabold text-blue-700 pl-1">
          = {format(digits)} đ
        </p>
      )}
      {helperText && <p className="text-xs font-medium text-slate-400">{helperText}</p>}
    </div>
  );
};

export default MoneyInput;
