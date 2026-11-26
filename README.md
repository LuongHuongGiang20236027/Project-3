# 🌸 Personal Finance Tracker (Ứng dụng Quản lý Chi tiêu Cá nhân)

Ứng dụng Web Quản lý Chi tiêu Cá nhân hoàn chỉnh từ A-Z với phong cách giao diện **Pastel Tươi Sáng** (Baby Blue & Soft Pink), kiến trúc **Modular MVC** ở Backend, Reusable Components ở Frontend và cơ sở dữ liệu **Neon DB (PostgreSQL Serverless)**.

---

## 🛠️ 1. Công nghệ sử dụng (Tech Stack)

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React (Icons), Recharts (Biểu đồ tương tác), Axios, React Router Dom.
- **Backend**: Node.js, Express.js với kiến trúc **Modular MVC** rõ ràng, sạch sẽ.
- **Bảo mật**: JWT (JSON Web Token), `bcryptjs` mã hóa mật khẩu, parameterized queries (`$1, $2`) chống SQL Injection, CORS middleware.
- **Cơ sở dữ liệu**: **Neon DB** (Serverless PostgreSQL) kết nối an toàn qua `pg` Pool với `ssl: { rejectUnauthorized: false }`.
- **Database Transaction (ACID)**: Cơ chế `BEGIN ... COMMIT / ROLLBACK` đảm bảo tính toàn vẹn số dư ví & hũ khi thu tiền, chi tiền, chuyển khoản và hoàn trả (revert) số dư khi xóa giao dịch.

---

## 📂 2. Cấu trúc thư mục chuẩn

```text
WEB/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                      # Kết nối Neon DB Pool
│   │   │   └── initDb.js                  # Tự động tạo bảng theo DDL PostgreSQL
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js         # Xác thực JWT Token
│   │   │   └── error.middleware.js        # Bắt lỗi tập trung
│   │   ├── modules/                       # Chia theo Module tính năng
│   │   │   ├── auth/                      # Đăng ký, đăng nhập, JWT
│   │   │   ├── wallets/                   # Quản lý ví tiền
│   │   │   ├── jars/                      # Quản lý hũ tiết kiệm
│   │   │   ├── categories/                # Quản lý danh mục 1 cấp
│   │   │   ├── budgets/                   # Quản lý hạn mức ngân sách
│   │   │   ├── transactions/              # Giao dịch Thu / Chi / Chuyển khoản (ACID)
│   │   │   └── reports/                   # Thống kê tổng quan & xu hướng
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   ├── .env
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/                           # Axios Client & API Endpoints
    │   ├── components/
    │   │   ├── common/                    # Modal, Card, Button, Input, Select, ProgressBar, Badge, ConfirmDialog
    │   │   ├── layout/                    # Navbar, Sidebar, MainLayout
    │   │   └── features/                  # TransactionModal (3 Tabs), WalletCard, JarCard, BudgetProgressCard
    │   ├── context/                       # AuthContext
    │   ├── pages/                         # Login, Register, Dashboard, WalletsAndJars, Categories, Transactions, Budgets, Reports
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 3. Hướng dẫn cài đặt & Khởi chạy

### Bước 1: Cấu hình Cơ sở dữ liệu Neon DB

1. Truy cập [Neon Console](https://neon.tech) và tạo 1 Project mới miễn phí.
2. Sao chép chuỗi kết nối PostgreSQL (Connection string), có dạng:
   ```env
   DATABASE_URL=postgresql://neondb_owner:password@ep-sample-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
3. Mở file `backend/.env` và dán chuỗi kết nối vào biến `DATABASE_URL`.

### Bước 2: Khởi động Backend

Mở terminal tại thư mục dự án:

```powershell
cd backend
npm run dev
```

> **Ghi chú**: Server sẽ tự động kiểm tra và khởi tạo đầy đủ 6 bảng dữ liệu (`users`, `wallets`, `jars`, `categories`, `budgets`, `transactions`) ngay khi kết nối thành công! Bạn cũng có thể chủ động chạy lệnh:
> ```powershell
> npm run init-db
> ```

Backend sẽ hoạt động tại: `http://localhost:5000`

### Bước 3: Khởi động Frontend

Mở một terminal khác:

```powershell
cd frontend
npm run dev
```

Frontend sẽ chạy tại: `http://localhost:5173`

---

## 🎨 4. Các tính năng nổi bật

1. **Dashboard tài chính trực quan**:
   - Hiển thị Tài sản ròng (Net Worth = Tổng ví + Tổng hũ).
   - Biểu đồ BarChart xu hướng Thu - Chi 6 tháng.
   - Biểu đồ tròn PieChart cơ cấu chi tiêu theo danh mục.
   - Danh sách cảnh báo ngân sách khi chi tiêu chạm ngưỡng 80% hoặc vượt mức 100%.
2. **Quản lý Ví tiền & Hũ tiết kiệm (Wallets & Jars)**:
   - Thẻ ví màu Soft Blue `#A0C4FF` hiển thị số dư VND.
   - Thẻ hũ màu Soft Pink `#FFC6FF` kèm heo đất và thanh tiến độ hoàn thành mục tiêu.
3. **Modal giao dịch cốt lõi (TransactionModal)**:
   - 3 Tab mượt mà: Chi tiền / Thu tiền / Chuyển khoản (áp dụng giữa Ví $\leftrightarrow$ Ví, Ví $\leftrightarrow$ Hũ, Hũ $\leftrightarrow$ Hũ).
4. **Sổ giao dịch & Lịch sử**:
   - Bộ lọc đa năng theo Tháng/Năm, Loại giao dịch (Thu/Chi/Chuyển), tìm kiếm theo ghi chú.
   - Xóa giao dịch tự động hoàn trả (revert) số dư ví/hũ về trạng thái chuẩn xác.
5. **Hạn mức ngân sách (Budgets)**:
   - Đặt ngân sách theo từng tháng, tự động cảnh báo mức độ tiêu xài theo mã màu pastel.
6. **Báo cáo chuyên sâu (Reports)**:
   - Biểu đồ 12 tháng trong năm, tỷ lệ tiết kiệm ròng, bảng phân tích cơ cấu chi tiêu.

