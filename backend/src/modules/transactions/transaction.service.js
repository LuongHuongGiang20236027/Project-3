const db = require('../../config/db');
const TransactionModel = require('./transaction.model');
const httpError = require('../../utils/httpError');
const { isUuid } = require('../../utils/validators');
const { isISODate, monthRange, isValidMonthYear } = require('../../utils/dates');
const { formatVND } = require('../../utils/format');

const TYPES = ['INCOME', 'EXPENSE', 'TRANSFER'];

/**
 * Ghi một giao dịch BÊN TRONG một DB transaction đã mở (client).
 * Khóa các tài khoản liên quan, kiểm tra quy tắc nghiệp vụ, cộng/trừ số dư, rồi lưu giao dịch.
 * Trả về id giao dịch mới. Dùng chung cho API thủ công và cho trích tiền định kỳ.
 */
const applyTransaction = async (client, userId, payload) => {
  const { type, amount, from_account_id, to_account_id, category_id, transaction_date, note, image_url } = payload;

  if (!TYPES.includes(type)) throw httpError(400, 'Loại giao dịch không hợp lệ!');
  const numAmount = Number(amount);
  if (!Number.isFinite(numAmount) || numAmount <= 0) {
    throw httpError(400, 'Số tiền phải lớn hơn 0!');
  }
  if (numAmount > 9999999999999) throw httpError(400, 'Số tiền quá lớn!');
  const cleanDate = typeof transaction_date === 'string' ? transaction_date.slice(0, 10) : '';
  if (!isISODate(cleanDate)) throw httpError(400, 'Ngày giao dịch không hợp lệ (YYYY-MM-DD)!');
  const cleanNote = typeof note === 'string' ? note.trim().slice(0, 500) : '';

  const ids = [from_account_id, to_account_id].filter(Boolean);
  if (ids.some((id) => !isUuid(id))) throw httpError(400, 'Mã ví/hũ không hợp lệ!');
  if (category_id && !isUuid(category_id)) throw httpError(400, 'Mã danh mục không hợp lệ!');

  const locked = ids.length ? await TransactionModel.lockAccounts(client, userId, ids) : [];
  const byId = new Map(locked.map((a) => [a.id, a]));

  let fromId = null;
  let toId = null;
  let categoryId = null;

  if (type === 'INCOME') {
    const to = byId.get(to_account_id);
    if (!to || to.type !== 'WALLET') throw httpError(400, 'Thu nhập phải được cộng vào một Ví!');
    const cat = category_id ? await TransactionModel.findCategory(client, userId, category_id) : null;
    if (!cat || cat.type !== 'INCOME') throw httpError(400, 'Vui lòng chọn Danh mục thu nhập!');
    toId = to.id;
    categoryId = cat.id;
    await TransactionModel.adjustBalance(client, toId, numAmount);
  }

  if (type === 'EXPENSE') {
    const from = byId.get(from_account_id);
    if (!from) throw httpError(400, 'Vui lòng chọn Ví hoặc Hũ để chi tiền!');
    const cat = category_id ? await TransactionModel.findCategory(client, userId, category_id) : null;
    if (!cat || cat.type !== 'EXPENSE') throw httpError(400, 'Vui lòng chọn Danh mục chi tiêu!');
    if (from.balance < numAmount) {
      throw httpError(400, `Số dư "${from.name}" không đủ (còn ${formatVND(from.balance)})!`);
    }
    fromId = from.id;
    categoryId = cat.id;
    await TransactionModel.adjustBalance(client, fromId, -numAmount);
  }

  if (type === 'TRANSFER') {
    const from = byId.get(from_account_id);
    const to = byId.get(to_account_id);
    if (!from || from.type !== 'WALLET') throw httpError(400, 'Chuyển tiền phải xuất phát từ một Ví!');
    if (!to) throw httpError(400, 'Vui lòng chọn nơi nhận (Ví hoặc Hũ)!');
    if (from.id === to.id) throw httpError(400, 'Nguồn gửi và nguồn nhận không được trùng nhau!');
    if (from.balance < numAmount) {
      throw httpError(400, `Số dư "${from.name}" không đủ (còn ${formatVND(from.balance)})!`);
    }
    fromId = from.id;
    toId = to.id;
    await TransactionModel.adjustBalance(client, fromId, -numAmount);
    await TransactionModel.adjustBalance(client, toId, numAmount);
  }

  return TransactionModel.insert(client, {
    userId,
    type,
    amount: numAmount,
    fromId,
    toId,
    categoryId,
    date: cleanDate,
    note: cleanNote,
    imageUrl: typeof image_url === 'string' && image_url.trim() ? image_url.trim() : null,
  });
};

const TransactionService = {
  applyTransaction,

  async list(userId, query) {
    const filters = {};

    if (query.month || query.year) {
      const month = Number(query.month);
      const year = Number(query.year);
      if (!isValidMonthYear(month, year)) throw httpError(400, 'Tháng / năm không hợp lệ!');
      Object.assign(filters, monthRange(month, year));
    }
    if (query.type && query.type !== 'ALL') {
      if (!TYPES.includes(query.type)) throw httpError(400, 'Loại giao dịch không hợp lệ!');
      filters.type = query.type;
    }
    if (query.account_id) {
      if (!isUuid(query.account_id)) throw httpError(400, 'Mã ví/hũ không hợp lệ!');
      filters.accountId = query.account_id;
    }
    if (query.category_id) {
      if (!isUuid(query.category_id)) throw httpError(400, 'Mã danh mục không hợp lệ!');
      filters.categoryId = query.category_id;
    }
    if (query.search && typeof query.search === 'string' && query.search.trim()) {
      filters.search = query.search.trim();
    }
    return TransactionModel.findAll(userId, filters);
  },

  async create(userId, body) {
    const payload = {
      type: body.type,
      amount: Number(body.amount),
      from_account_id: body.from_account_id || null,
      to_account_id: body.to_account_id || null,
      category_id: body.category_id || null,
      transaction_date: body.transaction_date,
      note: body.note,
      image_url: body.image_url || null,
    };

    const client = await db.getClient();
    try {
      await client.query('BEGIN');
      const id = await applyTransaction(client, userId, payload);
      const created = await TransactionModel.findById(id, userId, client);

      let budgetAlert = null;
      if (payload.type === 'EXPENSE' && payload.category_id) {
        const d = new Date(payload.transaction_date);
        const m = d.getUTCMonth() + 1;
        const y = d.getUTCFullYear();
        const { start, end } = monthRange(m, y);
        const bRes = await client.query(
          `SELECT b.amount_limit, c.name AS category_name,
             COALESCE((
               SELECT SUM(t.amount) FROM transactions t
               WHERE t.user_id = b.user_id AND t.type = 'EXPENSE' AND t.category_id = b.category_id
                 AND (t.transaction_date AT TIME ZONE 'UTC')::date >= $5::date
                 AND (t.transaction_date AT TIME ZONE 'UTC')::date < $6::date
             ), 0)::float8 AS spent
           FROM budgets b
           JOIN categories c ON c.id = b.category_id
           WHERE b.user_id = $1 AND b.category_id = $2 AND b.month = $3 AND b.year = $4;`,
          [userId, payload.category_id, m, y, start, end]
        );
        if (bRes.rows.length > 0) {
          const b = bRes.rows[0];
          const percent = b.amount_limit > 0 ? Math.round((b.spent / b.amount_limit) * 100) : 0;
          if (b.spent > b.amount_limit) {
            budgetAlert = {
              status: 'OVER',
              categoryName: b.category_name,
              amountLimit: b.amount_limit,
              spent: b.spent,
              overAmount: b.spent - b.amount_limit,
              percent,
              message: `Danh mục "${b.category_name}" đã vượt hạn mức ${formatVND(b.spent - b.amount_limit)} (${percent}%).`
            };
          } else if (b.spent === b.amount_limit) {
            budgetAlert = {
              status: 'REACHED',
              categoryName: b.category_name,
              amountLimit: b.amount_limit,
              spent: b.spent,
              overAmount: 0,
              percent: 100,
              message: `Danh mục "${b.category_name}" đã chi hết 100% hạn mức (${formatVND(b.amount_limit)}).`
            };
          } else if (percent >= 80) {
            budgetAlert = {
              status: 'WARNING',
              categoryName: b.category_name,
              amountLimit: b.amount_limit,
              spent: b.spent,
              remaining: b.amount_limit - b.spent,
              percent,
              message: `Danh mục "${b.category_name}" sắp hết hạn mức, còn ${formatVND(b.amount_limit - b.spent)} (${percent}%).`
            };
          }
        }
      }

      await client.query('COMMIT');
      return { ...created, budgetAlert };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },
};

module.exports = TransactionService;
