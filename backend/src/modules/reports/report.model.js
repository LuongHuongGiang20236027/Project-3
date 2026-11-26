const db = require('../../config/db');

const ReportModel = {
  async accounts(userId) {
    const result = await db.query(
      `SELECT id, name, type, balance, icon, color, created_at
       FROM accounts WHERE user_id = $1 ORDER BY created_at ASC, id ASC;`,
      [userId]
    );
    return result.rows;
  },

  // Tổng thu / chi trong khoảng [start, end)
  async totals(userId, start, end) {
    const result = await db.query(
      `SELECT
         COALESCE(SUM(amount) FILTER (WHERE type = 'INCOME'), 0)::float8 AS income,
         COALESCE(SUM(amount) FILTER (WHERE type = 'EXPENSE'), 0)::float8 AS expense
       FROM transactions
       WHERE user_id = $1
         AND (transaction_date AT TIME ZONE 'UTC')::date >= $2::date
         AND (transaction_date AT TIME ZONE 'UTC')::date < $3::date;`,
      [userId, start, end]
    );
    return result.rows[0];
  },

  // Cơ cấu chi tiêu theo danh mục (dùng màu của danh mục)
  async expenseByCategory(userId, start, end) {
    const result = await db.query(
      `SELECT
         c.id AS category_id, c.name, c.color, c.icon,
         SUM(t.amount)::float8 AS total
       FROM transactions t
       JOIN categories c ON c.id = t.category_id
       WHERE t.user_id = $1 AND t.type = 'EXPENSE'
         AND (t.transaction_date AT TIME ZONE 'UTC')::date >= $2::date
         AND (t.transaction_date AT TIME ZONE 'UTC')::date < $3::date
       GROUP BY c.id, c.name, c.color, c.icon
       ORDER BY total DESC;`,
      [userId, start, end]
    );
    return result.rows;
  },

  // Ngân sách đã dùng từ 80% hạn mức trở lên
  async budgetAlerts(userId, month, year, start, end) {
    const result = await db.query(
      `SELECT * FROM (
         SELECT
           b.id, b.amount_limit,
           json_build_object('id', c.id, 'name', c.name, 'type', c.type, 'color', c.color, 'icon', c.icon) AS category,
           COALESCE((
             SELECT SUM(t.amount) FROM transactions t
             WHERE t.user_id = b.user_id AND t.type = 'EXPENSE' AND t.category_id = b.category_id
               AND (t.transaction_date AT TIME ZONE 'UTC')::date >= $4::date
               AND (t.transaction_date AT TIME ZONE 'UTC')::date < $5::date
           ), 0)::float8 AS spent
         FROM budgets b
         JOIN categories c ON c.id = b.category_id
         WHERE b.user_id = $1 AND b.month = $2 AND b.year = $3
       ) x
       WHERE x.amount_limit > 0 AND x.spent * 100 >= x.amount_limit * 80
       ORDER BY x.spent / x.amount_limit DESC;`,
      [userId, month, year, start, end]
    );
    return result.rows;
  },

  // Xu hướng Thu - Chi của N tháng gần nhất
  async monthlyTrend(userId, monthsBack = 12) {
    const { todayInfo } = require('../../utils/dates');
    const today = todayInfo();
    const currentYear = today.year;
    const currentMonth = today.month;

    // Sinh danh sách N tháng gần nhất theo thứ tự thời gian
    const months = [];
    for (let i = monthsBack - 1; i >= 0; i--) {
      let m = currentMonth - i;
      let y = currentYear;
      while (m <= 0) {
        m += 12;
        y -= 1;
      }
      months.push({
        month: m,
        year: y,
        month_key: `${y}-${String(m).padStart(2, '0')}`,
        label: `T${m}/${String(y).slice(2)}`,
        fullLabel: `Tháng ${m}/${y}`,
        income: 0,
        expense: 0,
        net: 0
      });
    }

    const firstMonth = months[0];
    const startDate = `${firstMonth.year}-${String(firstMonth.month).padStart(2, '0')}-01`;
    const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1;
    const nextYear = currentMonth === 12 ? currentYear + 1 : currentYear;
    const endDate = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;

    const result = await db.query(
      `SELECT
         to_char((transaction_date AT TIME ZONE 'UTC')::date, 'YYYY-MM') AS month_key,
         COALESCE(SUM(amount) FILTER (WHERE type = 'INCOME'), 0)::float8 AS income,
         COALESCE(SUM(amount) FILTER (WHERE type = 'EXPENSE'), 0)::float8 AS expense
       FROM transactions
       WHERE user_id = $1
         AND (transaction_date AT TIME ZONE 'UTC')::date >= $2::date
         AND (transaction_date AT TIME ZONE 'UTC')::date < $3::date
       GROUP BY month_key;`,
      [userId, startDate, endDate]
    );

    const map = {};
    for (const row of result.rows) {
      map[row.month_key] = row;
    }

    return months.map((item) => {
      const data = map[item.month_key];
      const income = data ? data.income : 0;
      const expense = data ? data.expense : 0;
      return {
        ...item,
        income,
        expense,
        net: income - expense
      };
    });
  }
};

module.exports = ReportModel;
