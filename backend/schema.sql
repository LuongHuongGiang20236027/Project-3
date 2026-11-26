-- ====================================================================
-- SCHEMA CƠ SỞ DỮ LIỆU: PERSONAL FINANCE TRACKER (NEON DB - POSTGRESQL)
-- ====================================================================

-- Kích hoạt tiện ích sinh mã UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. BẢNG USERS (Người dùng)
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

-- 2. BẢNG ACCOUNTS (Nguồn tiền: Gồm Ví chi tiêu và Hũ để dành)
-- Không có mục tiêu target_amount, không có cột xóa is_active
CREATE TABLE IF NOT EXISTS accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'WALLET' (Ví chi tiêu) hoặc 'JAR' (Hũ để dành)
    balance NUMERIC(18, 2) DEFAULT 0.00,
    icon VARCHAR(50),
    color VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_account_type CHECK (type IN ('WALLET', 'JAR'))
);

-- 3. BẢNG CATEGORIES (Danh mục phân loại: Chia rõ Thu và Chi)
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'EXPENSE' (Chi tiêu) hoặc 'INCOME' (Thu nhập)
    icon VARCHAR(50),
    color VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_category_type CHECK (type IN ('EXPENSE', 'INCOME'))
);

-- 4. BẢNG BUDGETS (Ngân sách: Chỉ gắn với Danh mục CHI TIÊU)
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

-- 5. BẢNG TRANSACTIONS (Lịch sử giao dịch Thu / Chi / Chuyển)
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL, -- 'INCOME', 'EXPENSE', 'TRANSFER'
    amount NUMERIC(18, 2) NOT NULL,
    
    from_account_id UUID REFERENCES accounts(id),
    to_account_id UUID REFERENCES accounts(id),
    category_id UUID REFERENCES categories(id),
    
    transaction_date TIMESTAMP WITH TIME ZONE NOT NULL,
    note TEXT,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_tx_amount CHECK (amount > 0),
    CONSTRAINT chk_tx_type CHECK (type IN ('INCOME', 'EXPENSE', 'TRANSFER'))
);

-- 6. BẢNG RECURRING_RULES (Tự động trích tiền / Khoản chi cố định định kỳ)
CREATE TABLE IF NOT EXISTS recurring_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- VD: "Tiền trọ", "Tiền điện nước"
    amount NUMERIC(18, 2) NOT NULL,
    from_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    to_account_id UUID REFERENCES accounts(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    execution_day INTEGER NOT NULL, -- Ngày trích tiền hàng tháng (1 - 31)
    last_executed_at DATE, -- Lưu vết ngày chạy gần nhất để không chạy 2 lần trong tháng
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_execution_day CHECK (execution_day BETWEEN 1 AND 31)
);

-- CÁC CHỈ MỤC TỐI ƯU TRUY VẤN
CREATE INDEX IF NOT EXISTS idx_tx_user_date ON transactions(user_id, transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_tx_category ON transactions(category_id);
CREATE INDEX IF NOT EXISTS idx_recurring_category ON recurring_rules(category_id);
CREATE INDEX IF NOT EXISTS idx_budgets_lookup ON budgets(user_id, month, year);
CREATE INDEX IF NOT EXISTS idx_accounts_user ON accounts(user_id);

-- 7. BẢNG CALENDAR_NOTES (Ghi chú & Lời nhắc tài chính trên Lịch)
CREATE TABLE IF NOT EXISTS calendar_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL, -- Tiêu đề ghi chú (VD: "Nộp học phí kỳ 1", "Đóng tiền điện")
    amount NUMERIC(18, 2) DEFAULT 0, -- Số tiền ước tính/cần chi (nếu có)
    note_date DATE NOT NULL, -- Ngày hạn nộp/ngày diễn ra
    remind_before_days INTEGER DEFAULT 3, -- Nhắc trước bao nhiêu ngày (VD: 3, 7)
    color VARCHAR(20) DEFAULT '#A0C4FF', -- Màu pastel đánh dấu
    note TEXT, -- Ghi chú chi tiết thêm
    is_completed BOOLEAN DEFAULT FALSE, -- Đã thanh toán / đã hoàn tất
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_calendar_notes_user_date ON calendar_notes(user_id, note_date);
