import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { walletApi } from '../api/wallet.api';
import { jarApi } from '../api/jar.api';
import { useToast } from '../context/ToastContext';
import WalletCard from '../components/features/WalletCard';
import WalletModal from '../components/features/WalletModal';
import JarCard from '../components/features/JarCard';
import JarModal from '../components/features/JarModal';
import Button from '../components/common/Button';
import { Plus, Wallet, PiggyBank } from 'lucide-react';
import { formatVND } from '../utils/ui';

export const WalletsAndJars = () => {
  const { refreshTrigger, refresh, openTransactionModal } = useOutletContext();
  const { addToast } = useToast();

  const [wallets, setWallets] = useState([]);
  const [jars, setJars] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal Thêm/Sửa Ví
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [editingWallet, setEditingWallet] = useState(null);

  // Modal Thêm/Sửa Hũ
  const [isJarModalOpen, setIsJarModalOpen] = useState(false);
  const [editingJar, setEditingJar] = useState(null);

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [refreshTrigger]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [wRes, jRes] = await Promise.all([walletApi.getAll(), jarApi.getAll()]);
      if (wRes.success) setWallets(wRes.data);
      if (jRes.success) setJars(jRes.data);
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu ví & hũ:', err);
    } finally {
      setLoading(false);
    }
  };

  // ================= WALLET HANDLERS =================
  const handleOpenCreateWallet = () => {
    setEditingWallet(null);
    setFormError('');
    setIsWalletModalOpen(true);
  };

  const handleOpenEditWallet = (wallet) => {
    setEditingWallet(wallet);
    setFormError('');
    setIsWalletModalOpen(true);
  };

  const handleSubmitWallet = async (walletData) => {
    setFormError('');
    setSubmitting(true);
    try {
      if (editingWallet) {
        await walletApi.update(editingWallet.id, walletData);
        addToast('Đã cập nhật thông tin tài khoản thành công!', 'success');
      } else {
        await walletApi.create(walletData);
        addToast('Đã tạo tài khoản mới thành công!', 'success');
      }
      setIsWalletModalOpen(false);
      fetchData();
      refresh?.();
    } catch (err) {
      setFormError(err.message || 'Thao tác không thành công');
    } finally {
      setSubmitting(false);
    }
  };

  // ================= JAR HANDLERS =================
  const handleOpenCreateJar = () => {
    setEditingJar(null);
    setFormError('');
    setIsJarModalOpen(true);
  };

  const handleOpenEditJar = (jar) => {
    setEditingJar(jar);
    setFormError('');
    setIsJarModalOpen(true);
  };

  const handleSubmitJar = async (jarData) => {
    setFormError('');
    setSubmitting(true);
    try {
      if (editingJar) {
        await jarApi.update(editingJar.id, jarData);
        addToast('Đã cập nhật thông tin hũ thành công!', 'success');
      } else {
        await jarApi.create(jarData);
        addToast('Đã tạo hũ tiết kiệm mới thành công!', 'success');
      }
      setIsJarModalOpen(false);
      fetchData();
      refresh?.();
    } catch (err) {
      setFormError(err.message || 'Thao tác không thành công');
    } finally {
      setSubmitting(false);
    }
  };

  const totalWallets = wallets.reduce((s, a) => s + Number(a.balance), 0);
  const totalJars = jars.reduce((s, a) => s + Number(a.balance), 0);

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* TỔNG TÀI SẢN = tổng tiền ở tất cả Ví + Hũ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#F0F6FF] via-[#FFF0F7] to-[#F2FBF0] p-6 rounded-4xl border border-blue-50/80 shadow-pastel">
        <div>
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-white/80 text-blue-800 shadow-sm mb-2">
            Tổng tài sản
          </span>
          <div className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            {formatVND(totalWallets + totalJars)}
          </div>
        </div>
      </div>

      {/* SECTION 1: TÀI KHOẢN CHI TIÊU KHẢ DỤNG */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
              <span className="p-2 bg-[#A0C4FF]/40 text-blue-800 rounded-2xl">
                <Wallet size={20} />
              </span>
              <span>Tài Khoản Chi Tiêu</span>
            </h2>

          </div>

          <Button
            variant="primary"
            onClick={handleOpenCreateWallet}
            className="shadow-sm font-extrabold bg-[#A0C4FF] hover:bg-[#8ebbff]"
          >
            Tạo tài khoản mới
          </Button>
        </div>

        {wallets.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-3xl border border-dashed border-blue-200">
            <p className="text-sm font-semibold text-slate-400">
              Chưa có tài khoản chi tiêu nào. Hãy bấm "Tạo tài khoản mới" để bắt đầu theo dõi số dư!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {wallets.map((wallet) => (
              <WalletCard
                key={wallet.id}
                wallet={wallet}
                onEdit={handleOpenEditWallet}
                onTransfer={(w) => openTransactionModal({ type: 'TRANSFER', fromAccountId: w.id })}
              />
            ))}
          </div>
        )}
      </section>

      {/* SECTION 2: HŨ TIẾT KIỆM (JARS) */}
      <section className="space-y-4 pt-4 border-t border-slate-200/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
              <span className="p-2 bg-[#FFCCD5]/50 text-pink-700 rounded-2xl">
                <PiggyBank size={20} />
              </span>
              <span>Hũ Tiết Kiệm</span>
            </h2>

          </div>

          <Button
            variant="pink"
            onClick={handleOpenCreateJar}
            className="shadow-sm font-extrabold bg-[#FFC6FF] hover:bg-[#ffb0ff] text-slate-900"
          >
            Tạo hũ tiết kiệm
          </Button>
        </div>

        {jars.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-3xl border border-dashed border-pink-200">
            <p className="text-sm font-semibold text-slate-400">
              Chưa có hũ tiết kiệm nào. Bắt đầu cất tiền riêng bằng cách bấm "Tạo hũ tiết kiệm"!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jars.map((jar) => (
              <JarCard
                key={jar.id}
                jar={jar}
                onEdit={handleOpenEditJar}
                onDeposit={(j) => openTransactionModal({ type: 'TRANSFER', toAccountId: j.id })}
                onWithdraw={(j) => openTransactionModal({ type: 'EXPENSE', fromAccountId: j.id })}
              />
            ))}
          </div>
        )}
      </section>

      {/* MODAL THÊM / SỬA VÍ TIỀN PASTEL CHUYÊN NGHIỆP */}
      <WalletModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        onSubmit={handleSubmitWallet}
        initialData={editingWallet}
        loading={submitting}
        error={formError}
      />

      {/* MODAL THÊM / SỬA HŨ ĐỂ DÀNH PASTEL CHUYÊN NGHIỆP */}
      <JarModal
        isOpen={isJarModalOpen}
        onClose={() => setIsJarModalOpen(false)}
        onSubmit={handleSubmitJar}
        initialData={editingJar}
        loading={submitting}
        error={formError}
      />
    </div>
  );
};

export default WalletsAndJars;
