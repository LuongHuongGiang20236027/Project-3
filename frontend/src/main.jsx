import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Đăng ký Service Worker cho Thông báo thực tế trên điện thoại (iOS 16.4+ & Android)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        console.log('SelfMoney SW registered:', reg.scope);
      })
      .catch((err) => {
        console.warn('SelfMoney SW registration error:', err);
      });
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

