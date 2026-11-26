import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { Mail, Lock, Sparkles, AlertCircle } from 'lucide-react';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Đăng nhập không thành công');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-[#FFF0F5] via-[#F8FAFC] to-[#E8F0FE] flex items-center justify-center p-4">
      {/* Background blobs */}
      <div className="fixed top-10 left-10 w-72 h-72 bg-[#A0C4FF]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-10 right-10 w-72 h-72 bg-[#FFC6FF]/25 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto rounded-3xl bg-gradient-to-tr from-[#A0C4FF] to-[#FFC6FF] flex items-center justify-center text-2xl shadow-pastel mb-3">
            🌸
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">
            Self<span className="text-[#A0C4FF]">Money</span>
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Chào mừng bạn trở lại với không gian tài chính ngọt ngào!
          </p>
        </div>

        {/* Card Form */}
        <div className="bg-white/90 backdrop-blur-xl rounded-4xl p-8 shadow-xl border border-blue-50/80">
          <h2 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2">
            <span>Đăng nhập tài khoản</span>
            <Sparkles size={16} className="text-[#FFC6FF]" />
          </h2>

          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-700 flex items-center gap-2.5">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="example@gmail.com"
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Mật khẩu"
              type="password"
              placeholder="••••••••"
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="w-full py-3.5 text-base font-extrabold rounded-2xl shadow-md bg-[#A0C4FF] hover:bg-[#8ebbff]"
              >
                Đăng nhập
              </Button>
            </div>
          </form>

          {/* Footer Link */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs font-semibold text-slate-500">
              Chưa có tài khoản?{' '}
              <Link
                to="/register"
                className="font-bold text-[#346dbd] hover:text-[#204983] transition-colors"
              >
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

