const { pool } = require('./db');

const initDatabase = async () => {
  const client = await pool.connect();
  try {
    console.log('🔄 Đang kiểm tra và khởi tạo bảng dữ liệu Neon DB theo schema chuẩn mới...');

    await client.query('BEGIN');

    // Kích hoạt extension UUID
    await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

    // 1. BẢNG USERS
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(100) NOT NULL,
        date_of_birth DATE,
        gender VARCHAR(20),
        phone VARCHAR(20),
        avatar TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- Đảm bảo có cột avatar cho bảng users nếu đã tồn tại từ trước
      ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar TEXT;
    `);

    // 2. BẢNG ACCOUNTS (Nguồn tiền: Gồm Ví chi tiêu 'WALLET' và Hũ để dành 'JAR')
    await client.query(`
      CREATE TABLE IF NOT EXISTS accounts (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        type VARCHAR(20) NOT NULL,
        balance NUMERIC(18, 2) DEFAULT 0.00,
        icon VARCHAR(50),
        color VARCHAR(20),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT chk_account_type CHECK (type IN ('WALLET', 'JAR'))
      );
    `);

    // 3. BẢNG CATEGORIES (Danh mục phân loại: EXPENSE hoặc INCOME)
    await client.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        type VARCHAR(20) NOT NULL,
        icon VARCHAR(50),
        color VARCHAR(20),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT chk_category_type CHECK (type IN ('EXPENSE', 'INCOME'))
      );
    `);

    // 4. BẢNG BUDGETS (Ngân sách: Chỉ gắn với Danh mục CHI TIÊU)
    await client.query(`
      CREATE TABLE IF NOT EXISTS budgets (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        amount_limit NUMERIC(18, 2) NOT NULL,
        month INTEGER NOT NULL,
        year INTEGER NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT uq_budget_user_cat_month UNIQUE (user_id, category_id, month, year)
      );
    `);

    // 5. BẢNG TRANSACTIONS (Lịch sử giao dịch Thu / Chi / Chuyển)
    await client.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(20) NOT NULL,
        amount NUMERIC(18, 2) NOT NULL,
        
        from_account_id UUID REFERENCES accounts(id),
        to_account_id UUID REFERENCES accounts(id),
        category_id UUID REFERENCES categories(id),
        
        transaction_date TIMESTAMP WITH TIME ZONE NOT NULL,
        note TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        
        CONSTRAINT chk_tx_amount CHECK (amount > 0),
        CONSTRAINT chk_tx_type CHECK (type IN ('INCOME', 'EXPENSE', 'TRANSFER'))
      );

      -- Đảm bảo có cột image_url cho bảng transactions
      ALTER TABLE transactions ADD COLUMN IF NOT EXISTS image_url TEXT;
    `);

    // 6. BẢNG RECURRING_RULES (Tự động trích tiền từ Ví sang Hũ định kỳ)
    await client.query(`
      CREATE TABLE IF NOT EXISTS recurring_rules (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        amount NUMERIC(18, 2) NOT NULL,
        from_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        to_account_id UUID REFERENCES accounts(id) ON DELETE CASCADE,
        category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
        execution_day INTEGER NOT NULL,
        last_executed_at DATE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT chk_execution_day CHECK (execution_day BETWEEN 1 AND 31)
      );
    `);

    // CÁC CHỈ MỤC TỐI ƯU TRUY VẤN
    await client.query(`CREATE INDEX IF NOT EXISTS idx_tx_user_date ON transactions(user_id, transaction_date DESC);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_tx_category ON transactions(category_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_budgets_lookup ON budgets(user_id, month, year);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_accounts_user ON accounts(user_id);`);

    await client.query('COMMIT');
    console.log('✅ Khởi tạo cơ sở dữ liệu Neon DB thành công chuẩn theo schema mới!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Lỗi khởi tạo cơ sở dữ liệu:', error.message);
    throw error;
  } finally {
    client.release();
  }
};

if (require.main === module) {
  initDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = initDatabase;

