const path = require('path');
require('dotenv').config();
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = require('./app');
const initDatabase = require('./config/initDb');
const RecurringService = require('./modules/recurring/recurring.service');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log('----------------------------------------------------');
    console.log('🚀 Khởi động SelfMoney Backend...');

    // Thử kết nối và tạo bảng cơ sở dữ liệu Neon DB
    try {
      await initDatabase();
      console.log('✅ Kết nối Neon DB (PostgreSQL) thành công và sẵn sàng phục vụ!');

      // Tác vụ nền: Tự động trích tiền định kỳ cho tất cả người dùng
      try {
        const initialRun = await RecurringService.runAll();
        if (initialRun.executed > 0) {
          console.log(`⏰ Đã tự động trích ${initialRun.executed} khoản định kỳ đến hạn.`);
        }
      } catch (recErr) {
        console.warn('⚠️ Lỗi kiểm tra quy tắc định kỳ ban đầu:', recErr.message);
      }

      // Lên lịch kiểm tra tự động mỗi 1 giờ
      setInterval(async () => {
        try {
          const res = await RecurringService.runAll();
          if (res.executed > 0) {
            console.log(`⏰ [Auto Recurring] Đã tự động trích ${res.executed} giao dịch định kỳ.`);
          }
        } catch (err) {
          console.warn('⚠️ [Auto Recurring] Lỗi khi chạy ngầm:', err.message);
        }
      }, 60 * 60 * 1000);

    } catch (dbErr) {
      console.warn('⚠️ Chưa thể kết nối đến cơ sở dữ liệu Neon DB:', dbErr.message);
      console.warn('💡 Gợi ý: Hãy mở file backend/.env và điền chuỗi kết nối DATABASE_URL từ Neon Console (https://neon.tech)');
    }

    app.listen(PORT, () => {
      console.log(`🌸 Server Express đang chạy tại: http://localhost:${PORT}`);
      console.log(`🔗 API Healthcheck: http://localhost:${PORT}/api/health`);
      console.log('----------------------------------------------------');
    });
  } catch (error) {
    console.error('❌ Lỗi nghiêm trọng khi khởi động Server:', error);
    process.exit(1);
  }
};

startServer();

