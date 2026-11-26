import {
  Wallet, CreditCard, Landmark, Banknote, Smartphone, PiggyBank, ShoppingBag,
  Sparkles, Shield, Home, Car, Plane, Gift, Zap, Utensils, Receipt, Gamepad2,
  HeartPulse, Briefcase, Coins, Coffee, Shirt, Bus, Music, BookOpen, Pill, Tag,
  GraduationCap, TrendingUp, Wifi, Dumbbell, PawPrint
} from 'lucide-react';

// Bảng tra icon theo id lưu trong DB (cột `icon` của accounts / categories)
export const ICON_REGISTRY = {
  // Nguồn tiền
  wallet: Wallet,
  'credit-card': CreditCard,
  landmark: Landmark,
  banknote: Banknote,
  smartphone: Smartphone,
  'piggy-bank': PiggyBank,
  'shopping-bag': ShoppingBag,
  sparkles: Sparkles,
  shield: Shield,
  home: Home,
  car: Car,
  plane: Plane,
  gift: Gift,
  zap: Zap,
  // Danh mục
  utensils: Utensils,
  receipt: Receipt,
  gamepad: Gamepad2,
  'heart-pulse': HeartPulse,
  briefcase: Briefcase,
  coins: Coins,
  coffee: Coffee,
  shirt: Shirt,
  bus: Bus,
  music: Music,
  book: BookOpen,
  pill: Pill,
  tag: Tag,
  graduation: GraduationCap,
  'trending-up': TrendingUp,
  wifi: Wifi,
  dumbbell: Dumbbell,
  paw: PawPrint,
};

export const getIcon = (id, fallback = Tag) => ICON_REGISTRY[id] || fallback;

// Icon cho phép chọn khi tạo danh mục
export const CATEGORY_ICON_OPTIONS = [
  { id: 'utensils', label: 'Ăn uống' },
  { id: 'coffee', label: 'Cà phê' },
  { id: 'car', label: 'Xe cộ' },
  { id: 'bus', label: 'Đi lại' },
  { id: 'shopping-bag', label: 'Mua sắm' },
  { id: 'shirt', label: 'Quần áo' },
  { id: 'receipt', label: 'Hóa đơn' },
  { id: 'wifi', label: 'Internet' },
  { id: 'home', label: 'Nhà cửa' },
  { id: 'gamepad', label: 'Giải trí' },
  { id: 'music', label: 'Âm nhạc' },
  { id: 'heart-pulse', label: 'Sức khỏe' },
  { id: 'pill', label: 'Thuốc men' },
  { id: 'dumbbell', label: 'Thể thao' },
  { id: 'book', label: 'Sách vở' },
  { id: 'graduation', label: 'Học tập' },
  { id: 'gift', label: 'Quà tặng' },
  { id: 'paw', label: 'Thú cưng' },
  { id: 'plane', label: 'Du lịch' },
  { id: 'briefcase', label: 'Lương' },
  { id: 'coins', label: 'Thu nhập phụ' },
  { id: 'trending-up', label: 'Đầu tư' },
  { id: 'banknote', label: 'Tiền mặt' },
  { id: 'tag', label: 'Khác' },
];

// ---------- Định dạng ----------
export const formatVND = (n) => `${(Number(n) || 0).toLocaleString('vi-VN')} đ`;

export const formatNumber = (n) => (Number(n) || 0).toLocaleString('vi-VN');

const pad = (n) => String(n).padStart(2, '0');

export const toISODate = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const formatDate = (iso) => {
  if (!iso) return '';
  const [y, m, d] = String(iso).slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
};

export const formatWeekday = (iso) => {
  const d = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  return ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][d.getDay()];
};

// Thêm độ trong suốt cho màu hex #rrggbb
export const withAlpha = (hex, alphaHex = '30') => `${hex || '#A0C4FF'}${alphaHex}`;

export const TX_META = {
  INCOME: { label: 'Thu nhập', sign: '+', text: 'text-emerald-600', bg: 'bg-[#E5FFDF]' },
  EXPENSE: { label: 'Chi tiêu', sign: '-', text: 'text-rose-500', bg: 'bg-[#FFE3EA]' },
  TRANSFER: { label: 'Chuyển tiền', sign: '', text: 'text-blue-600', bg: 'bg-[#E3EEFF]' },
};

