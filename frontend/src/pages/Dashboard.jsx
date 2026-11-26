import React, { useState, useEffect } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { reportApi } from '../api/report.api';
import Button from '../components/common/Button';
import ProgressBar from '../components/common/ProgressBar';
import TransactionDetailModal from '../components/features/TransactionDetailModal';
import { getIcon, formatVND, formatDate, withAlpha, TX_META } from '../utils/ui';
import {
  Wallet, PiggyBank, ArrowDownLeft, ArrowUpRight, PlusCircle, AlertTriangle,
  ChevronRight, ArrowLeftRight, PieChart as PieIcon, Repeat, Camera
} from 'lucide-react';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';

const Section = ({ title, subtitle, action, children, className = '' }) => (
  <div className={`bg-white p-6 rounded-3xl border border-slate-100/80 shadow-pastel-card ${className}`}>
    <div className="flex items-start justify-between mb-4">
      <div>
        <h4 className="text-base font-extrabold text-slate-800">{title}</h4>
        {subtitle && <p className="text-xs font-medium text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
    {children}
  </div>
);

const AccountRow = ({ account }) => {
  const Icon = getIcon(account.icon);
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <div className="flex items-center gap-3 min-w-0">
        <div
          style={{ backgroundColor: withAlpha(account.color, '40'), color: account.color }}
          className="p-2 rounded-xl shrink-0"
        >
          <Icon size={16} />
        </div>
        <span className="text-sm font-bold text-slate-700 truncate">{account.name}</span>
      </div>
      <span className="text-sm font-black text-slate-800 whitespace-nowrap">{formatVND(account.balance)}</span>
    </li>
  );
};

export const Dashboard = () => {
  const { refreshTrigger, openTransactionModal } = useOutletContext();
  const [data, setData] = useState(null);
  const [trendRange, setTrendRange] = useState(6);
  const [selectedTx, setSelectedTx] = useState(null);

  useEffect(() => {
    reportApi.getDashboard().then((res) => setData(res.data)).catch(console.error);
  }, [refreshTrigger]);

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-3xl bg-gradient-to-tr from-[#A0C4FF] to-[#FFC6FF] animate-bounce flex items-center justify-center text-xl shadow-pastel">
            🌸
          </div>
          <p className="text-sm font-bold text-slate-500">Đang tải dữ liệu tài chính...</p>
        </div>
      </div>
    );
  }

  const {
    month, year, netWorth, totalWallets, totalJars, income, expense, net,
    expenseByCategory, wallets, jars, budgetAlerts, recentTransactions, warnings,
    monthlyTrend,
  } = data;

  const trendData = (monthlyTrend || []).slice(-trendRange);
  const totalExpenseForPie = expenseByCategory.reduce((s, c) => s + c.total, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Banner Tổng tài sản */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#F0F6FF] via-[#FFF0F7] to-[#F2FBF0] p-6 sm:p-8 rounded-4xl border border-blue-50/80 shadow-pastel">
        <div>
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-white/80 text-blue-800 shadow-sm mb-2">
            Tổng quan tài chính tháng {month}/{year}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            Tổng tài sản: <span className="text-blue-900">{formatVND(netWorth)}</span>
          </h2>
        </div>
        <Button onClick={() => openTransactionModal()} className="shadow-sm font-extrabold">
          Thêm giao dịch
        </Button>
      </div>

      {/* Cảnh báo trích tiền thiếu tiền */}
      {warnings.length > 0 && (
        <div className="space-y-2">
          {warnings.map((w) => (
            <Link
              key={w.id}
              to="/recurring"
              className="p-4 rounded-3xl bg-[#FFF0F5] border border-[#FFCCD5] text-xs font-bold text-rose-700 flex items-start gap-2.5 hover:shadow-sm transition-all"
            >
              <Repeat size={16} className="shrink-0 mt-px" />
              <span className="leading-relaxed flex-1">{w.message}</span>
              <ChevronRight size={16} className="shrink-0" />
            </Link>
          ))}
        </div>
      )}

      {/* Thu - Chi tháng */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-[#F2FBF0] border border-[#CAFFBF]/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng thu tháng</span>
            <div className="p-2.5 bg-white text-emerald-600 rounded-2xl shadow-sm"><ArrowDownLeft size={18} /></div>
          </div>
          <div className="text-2xl font-black text-emerald-700">+{formatVND(income)}</div>
        </div>
        <div className="p-5 rounded-3xl bg-[#FFF0F6] border border-[#FFCCD5]/70">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng chi tháng</span>
            <div className="p-2.5 bg-white text-rose-500 rounded-2xl shadow-sm"><ArrowUpRight size={18} /></div>
          </div>
          <div className="text-2xl font-black text-rose-600">-{formatVND(expense)}</div>
        </div>
        <div className="p-5 rounded-3xl bg-[#F0F6FF] border border-[#BDE0FE]/60">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Thu - Chi</span>
            <div className="p-2.5 bg-white text-blue-600 rounded-2xl shadow-sm"><ArrowLeftRight size={18} /></div>
          </div>
          <div className={`text-2xl font-black ${net >= 0 ? 'text-blue-800' : 'text-rose-600'}`}>
            {net >= 0 ? '+' : '-'}{formatVND(Math.abs(net))}
          </div>
        </div>
      </div>

      {/* Biểu đồ cột: So sánh Thu - Chi theo các tháng */}
      <Section
        title="So sánh Thu - Chi theo tháng"
        subtitle={`Lượng thu nhập và chi tiêu qua các tháng (${trendRange === 6 ? '6 tháng' : '12 tháng'} gần nhất)`}
        action={
          <div className="flex items-center gap-1 p-1 bg-slate-100/80 rounded-2xl">
            <button
              type="button"
              onClick={() => setTrendRange(6)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                trendRange === 6 ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              6 tháng
            </button>
            <button
              type="button"
              onClick={() => setTrendRange(12)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                trendRange === 12 ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              12 tháng
            </button>
          </div>
        }
      >
        <div className="flex items-center gap-5 mb-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <span className="w-3 h-3 rounded-md bg-[#70D68A] inline-block shadow-xs" />
            <span>Thu nhập</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <span className="w-3 h-3 rounded-md bg-[#FF8FA3] inline-block shadow-xs" />
            <span>Chi tiêu</span>
          </div>
        </div>

        <div className="h-64 sm:h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trendData} barGap={6} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#64748B', fontWeight: 600 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#94A3B8', fontWeight: 600 }}
                tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(1).replace('.0', '')}tr` : v >= 1000 ? `${Math.round(v / 1000)}k` : v)}
                width={45}
              />
              <Tooltip
                formatter={(val, name) => [formatVND(val), name === 'income' ? 'Thu nhập' : 'Chi tiêu']}
                labelFormatter={(label, payload) => payload?.[0]?.payload?.fullLabel || label}
                contentStyle={{
                  borderRadius: '16px',
                  border: '1px solid #E2E8F0',
                  fontSize: 12,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.06)'
                }}
              />
              <Bar dataKey="income" name="income" fill="#70D68A" radius={[6, 6, 0, 0]} maxBarSize={28} />
              <Bar dataKey="expense" name="expense" fill="#FF8FA3" radius={[6, 6, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Section>

      {/* Biểu đồ + Số dư */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Section
          className="lg:col-span-3"
          title="Cơ cấu chi tiêu theo danh mục"
          subtitle={`Tháng ${month}/${year}`}
        >
          {expenseByCategory.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-xs font-semibold gap-2">
              <PieIcon size={28} className="text-slate-300" />
              Chưa có khoản chi nào trong tháng
            </div>
          ) : (
            <div className="flex flex-col md:flex-row items-center gap-4">
              <div className="h-56 w-full md:w-1/2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseByCategory}
                      dataKey="total"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {expenseByCategory.map((c) => (
                        <Cell key={c.category_id} fill={c.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val, name) => [formatVND(val), name]}
                      contentStyle={{ borderRadius: '16px', border: '1px solid #E2E8F0', fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <ul className="w-full md:w-1/2 space-y-2">
                {expenseByCategory.map((c) => {
                  const Icon = getIcon(c.icon);
                  const pct = Math.round((c.total / totalExpenseForPie) * 100);
                  return (
                    <li key={c.category_id} className="flex items-center gap-2.5">
                      <span style={{ backgroundColor: c.color }} className="w-3 h-3 rounded-full shrink-0" />
                      <Icon size={14} className="text-slate-400 shrink-0" />
                      <span className="text-xs font-bold text-slate-700 truncate flex-1">{c.name}</span>
                      <span className="text-[11px] font-semibold text-slate-400">{pct}%</span>
                      <span className="text-xs font-black text-slate-800 whitespace-nowrap">{formatVND(c.total)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </Section>

        <Section
          className="lg:col-span-2"
          title="Số dư hiện tại"
          action={
            <Link to="/wallets-jars" className="text-[11px] font-bold text-blue-700 hover:text-blue-900 inline-flex items-center gap-0.5">
              Quản lý <ChevronRight size={13} />
            </Link>
          }
        >
          <div className="space-y-4">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                <Wallet size={13} /> Tài khoản chi tiêu
              </p>
              <ul className="divide-y divide-slate-50">
                {wallets.map((a) => <AccountRow key={a.id} account={a} />)}
              </ul>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                <PiggyBank size={13} /> Hũ tiết kiệm
              </p>
              <ul className="divide-y divide-slate-50">
                {jars.length === 0 ? (
                  <li className="py-2.5 text-xs font-semibold text-slate-400">Chưa có hũ nào</li>
                ) : (
                  jars.map((a) => <AccountRow key={a.id} account={a} />)
                )}
              </ul>
            </div>
          </div>
        </Section>
      </div>

      {/* Ngân sách + giao dịch gần đây */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section
          title="Ngân sách cần chú ý"
          subtitle="Các danh mục đã chi từ 80% hạn mức"
          action={
            <Link to="/budgets" className="text-[11px] font-bold text-blue-700 hover:text-blue-900 inline-flex items-center gap-0.5">
              Xem tất cả <ChevronRight size={13} />
            </Link>
          }
        >
          {budgetAlerts.length === 0 ? (
            <p className="py-6 text-center text-xs font-semibold text-slate-400">
              Tuyệt vời! Chưa có danh mục nào sắp vượt hạn mức.
            </p>
          ) : (
            <div className="space-y-4">
              {budgetAlerts.map((b) => (
                <div key={b.id}>
                  <div className="flex justify-between items-center text-xs font-bold mb-1.5">
                    <span className="text-slate-700">{b.category?.name}</span>
                    <span className="text-slate-500">{formatVND(b.spent)} / {formatVND(b.amount_limit)}</span>
                  </div>
                  <ProgressBar value={b.spent} max={b.amount_limit} showLabel={false} height="h-2.5" />
                  <p className={`mt-1 text-[11px] font-bold flex items-center gap-1 ${b.percent >= 100 ? 'text-rose-600' : 'text-amber-600'}`}>
                    <AlertTriangle size={12} />
                    {b.spent > b.amount_limit
                      ? `Vượt ${formatVND(b.spent - b.amount_limit)} (${b.percent - 100}%)`
                      : b.percent === 100
                      ? 'Đã chạm 100% hạn mức (còn 0 đ)'
                      : `Sắp hết hạn mức – đã dùng ${b.percent}%`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section
          title="Giao dịch gần đây"
          action={
            <Link to="/transactions" className="text-[11px] font-bold text-blue-700 hover:text-blue-900 inline-flex items-center gap-0.5">
              Xem sổ <ChevronRight size={13} />
            </Link>
          }
        >
          {recentTransactions.length === 0 ? (
            <p className="py-6 text-center text-xs font-semibold text-slate-400">Chưa có giao dịch nào.</p>
          ) : (
            <ul className="divide-y divide-slate-50">
              {recentTransactions.map((t) => {
                const meta = TX_META[t.type];
                const isTransfer = t.type === 'TRANSFER';
                const Icon = isTransfer ? ArrowLeftRight : getIcon(t.category?.icon);
                const color = isTransfer ? '#A0C4FF' : t.category?.color || '#CBD5E1';
                return (
                  <li
                    key={t.id}
                    onClick={() => setSelectedTx(t)}
                    className="flex items-center gap-3 py-2.5 px-2 hover:bg-slate-50/80 rounded-2xl transition-colors cursor-pointer group"
                    title="Nhấp để xem chi tiết giao dịch"
                  >
                    <div style={{ backgroundColor: withAlpha(color, '35'), color }} className="p-2 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                      <Icon size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-sm font-bold text-slate-800 truncate">
                          {isTransfer ? 'Chuyển tiền' : t.category?.name}
                        </p>
                        {t.image_url && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-extrabold text-blue-600 bg-blue-50 px-1 py-0.2 rounded border border-blue-200/50">
                            <Camera size={9} />
                            <span>Ảnh</span>
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-semibold text-slate-400 truncate">
                        {formatDate(t.transaction_date)}
                        {t.note ? ` • ${t.note}` : ''}
                      </p>
                    </div>
                    <span className={`text-sm font-black whitespace-nowrap ${meta.text}`}>
                      {meta.sign}{formatVND(t.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>
      </div>

      {/* Modal Xem chi tiết giao dịch */}
      <TransactionDetailModal
        isOpen={!!selectedTx}
        onClose={() => setSelectedTx(null)}
        transaction={selectedTx}
      />
    </div>
  );
};

export default Dashboard;
