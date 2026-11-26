const path = require('path');
const { Pool, types } = require('pg');
require('dotenv').config();
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

// NUMERIC -> number (mặc định pg trả về chuỗi, sẽ làm FE cộng chuỗi sai)
types.setTypeParser(1700, (v) => parseFloat(v));
// DATE -> chuỗi 'YYYY-MM-DD' (tránh lệch múi giờ khi chuyển thành Date)
types.setTypeParser(1082, (v) => v);

const isProduction = process.env.NODE_ENV === 'production';
const connectionString = process.env.DATABASE_URL;

// Cấu hình kết nối Neon DB (PostgreSQL Serverless)
const poolConfig = {
  connectionString: connectionString || 'postgresql://postgres:postgres@localhost:5432/finance_tracker',
};

// Neon DB yêu cầu SSL
if (connectionString && (connectionString.includes('neon.tech') || connectionString.includes('sslmode=require') || isProduction)) {
  poolConfig.ssl = {
    rejectUnauthorized: false
  };
} else {
  // Cho phép chạy linh hoạt với fallback local hoặc ssl nếu chuỗi kết nối yêu cầu
  poolConfig.ssl = connectionString && connectionString.includes('ssl') ? { rejectUnauthorized: false } : false;
}

const pool = new Pool(poolConfig);

pool.on('connect', () => {
  // Kết nối client thành công
});

pool.on('error', (err) => {
  console.error('❌ Lỗi kết nối Pool Database:', err.message);
});

// Helper query parameterized chống SQL Injection ($1, $2, ...)
const query = (text, params) => pool.query(text, params);

// Helper lấy client để thực hiện Database Transaction (BEGIN ... COMMIT / ROLLBACK)
const getClient = () => pool.connect();

module.exports = {
  pool,
  query,
  getClient
};

