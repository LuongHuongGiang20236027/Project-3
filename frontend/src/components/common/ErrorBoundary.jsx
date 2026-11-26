import React from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary bắt được lỗi:', error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-[#F0F6FF] via-[#FFF2F7] to-[#F5F9FF] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white rounded-3xl p-8 shadow-xl border border-rose-100 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
              <AlertCircle size={32} />
            </div>

            <h3 className="text-xl font-black text-slate-800">Đã xảy ra lỗi giao diện</h3>
            <p className="text-xs text-rose-600 font-semibold bg-rose-50/80 p-3 rounded-2xl border border-rose-200 break-words text-left font-mono">
              {this.state.error?.toString()}
            </p>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#A0C4FF] text-slate-800 font-bold text-xs shadow-sm hover:bg-[#8ebbff] transition-all"
              >
                <RefreshCw size={15} />
                <span>Tải lại trang</span>
              </button>
              <button
                onClick={() => (window.location.href = '/')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200 transition-all"
              >
                <Home size={15} />
                <span>Về trang chủ</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

