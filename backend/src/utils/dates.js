const pad = (n) => String(n).padStart(2, '0');

// Múi giờ dùng để xác định "hôm nay" khi chạy trích tiền định kỳ (mặc định Việt Nam UTC+7)
const tzOffsetHours = () => {
  const v = Number(process.env.TZ_OFFSET_HOURS);
  return Number.isFinite(v) && process.env.TZ_OFFSET_HOURS !== undefined && process.env.TZ_OFFSET_HOURS !== '' ? v : 7;
};

const isoOf = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

// Thông tin ngày hiện tại theo múi giờ cấu hình
const todayInfo = (now = new Date()) => {
  const d = new Date(now.getTime() + tzOffsetHours() * 3600 * 1000);
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  return { year, month, day, iso: isoOf(year, month, day) };
};

// Chuyển một mốc thời gian sang ngày 'YYYY-MM-DD' theo múi giờ cấu hình
const dateOfInstant = (value) => {
  const d = new Date(new Date(value).getTime() + tzOffsetHours() * 3600 * 1000);
  return isoOf(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};

const daysInMonth = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();

const isISODate = (s) => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  return m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
};

// Khoảng [start, end) của một tháng, dạng 'YYYY-MM-DD'
const monthRange = (month, year) => ({
  start: isoOf(year, month, 1),
  end: month === 12 ? isoOf(year + 1, 1, 1) : isoOf(year, month + 1, 1),
});

const parseMonthYear = (query, fallback = todayInfo()) => {
  const month = query.month !== undefined && query.month !== '' ? Number(query.month) : fallback.month;
  const year = query.year !== undefined && query.year !== '' ? Number(query.year) : fallback.year;
  return { month, year };
};

const isValidMonthYear = (month, year) =>
  Number.isInteger(month) && month >= 1 && month <= 12 && Number.isInteger(year) && year >= 2000 && year <= 2100;

module.exports = {
  todayInfo,
  dateOfInstant,
  daysInMonth,
  isISODate,
  isoOf,
  monthRange,
  parseMonthYear,
  isValidMonthYear,
};
