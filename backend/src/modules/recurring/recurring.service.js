const db = require('../../config/db');
const RecurringModel = require('./recurring.model');
const TransactionModel = require('../transactions/transaction.model');
const TransactionService = require('../transactions/transaction.service');
const httpError = require('../../utils/httpError');
const { isUuid } = require('../../utils/validators');
const { formatVND } = require('../../utils/format');
const { todayInfo, dateOfInstant, daysInMonth, isoOf } = require('../../utils/dates');

/**
 * Trạng thái của một quy tắc trong tháng hiện tại.
 * - executed: đã trích trong tháng này (last_executed_at cùng tháng)
 * - missedWindow: quy tắc được tạo SAU ngày hẹn của tháng này -> lần trích đầu tiên là tháng sau
 * - due: đã đến ngày hẹn và chưa trích
 * Ngày hẹn lớn hơn số ngày của tháng (vd 31 -> tháng 2) sẽ được dời về ngày cuối tháng.
 */
const ruleState = (rule, today) => {
  const monthPrefix = today.iso.slice(0, 7);
  const effDay = Math.min(rule.execution_day, daysInMonth(today.year, today.month));
  const dueIso = isoOf(today.year, today.month, effDay);

  const executed = !!rule.last_executed_at && String(rule.last_executed_at).slice(0, 7) === monthPrefix;
  const createdIso = dateOfInstant(rule.created_at);
  const missedWindow = !executed && createdIso.slice(0, 7) === monthPrefix && createdIso > dueIso;
  const due = !executed && !missedWindow && today.iso >= dueIso;

  let nextRun = dueIso;
  if (executed || missedWindow) {
    const ny = today.month === 12 ? today.year + 1 : today.year;
    const nm = today.month === 12 ? 1 : today.month + 1;
    nextRun = isoOf(ny, nm, Math.min(rule.execution_day, daysInMonth(ny, nm)));
  }

  return { executed, missedWindow, due, nextRun };
};

const warningMessage = (rule) =>
  `Chưa thanh toán được "${rule.name}": nguồn "${rule.from_name}" còn ${formatVND(rule.from_balance)}, cần ${formatVND(
    rule.amount
  )}. Hãy nạp thêm tiền rồi thử lại.`;

const cleanPayload = async (userId, body) => {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name) throw httpError(400, 'Vui lòng nhập tên khoản chi!');
  if (name.length > 100) throw httpError(400, 'Tên khoản chi tối đa 100 ký tự!');

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) throw httpError(400, 'Số tiền phải lớn hơn 0!');
  if (amount > 9999999999999) throw httpError(400, 'Số tiền quá lớn!');

  const day = Number(body.execution_day);
  if (!Number.isInteger(day) || day < 1 || day > 31) throw httpError(400, 'Ngày thanh toán phải từ 1 đến 31!');

  if (!isUuid(body.from_account_id)) {
    throw httpError(400, 'Vui lòng chọn nguồn tiền chi trả (Ví hoặc Hũ)!');
  }
  const from = await RecurringModel.findAccount(userId, body.from_account_id);
  if (!from) throw httpError(400, 'Nguồn tiền chi trả không tồn tại!');

  let categoryId = null;
  if (body.category_id) {
    if (!isUuid(body.category_id)) throw httpError(400, 'Danh mục không hợp lệ!');
    const cat = await RecurringModel.findCategory(userId, body.category_id);
    if (!cat || cat.type !== 'EXPENSE') throw httpError(400, 'Vui lòng chọn một danh mục Chi tiêu!');
    categoryId = cat.id;
  }

  let toId = null;
  if (body.to_account_id && isUuid(body.to_account_id)) {
    const to = await RecurringModel.findAccount(userId, body.to_account_id);
    if (to) toId = to.id;
  }

  return { name, amount, fromId: from.id, toId, categoryId, day };
};

const RecurringService = {
  async list(userId) {
    const today = todayInfo();
    const rows = await RecurringModel.findAllByUser(userId);

    return rows.map((r) => {
      const st = ruleState(r, today);
      const shortOfMoney = st.due && r.from_balance < r.amount;
      return {
        id: r.id,
        name: r.name,
        amount: r.amount,
        from_account_id: r.from_account_id,
        to_account_id: r.to_account_id,
        category_id: r.category_id,
        execution_day: r.execution_day,
        last_executed_at: r.last_executed_at,
        created_at: r.created_at,
        from_account: r.from_account,
        to_account: r.to_account,
        category: r.category,
        next_run: st.nextRun,
        effective_day: Number(st.nextRun.slice(8)),
        status: st.executed ? 'DONE' : shortOfMoney ? 'WARNING' : 'PENDING',
        warning_message: shortOfMoney ? warningMessage(r) : null,
      };
    });
  },

  // Cảnh báo "ví nguồn không đủ tiền" đang tồn tại (hiện trên Dashboard)
  async warnings(userId) {
    const rules = await this.list(userId);
    return rules
      .filter((r) => r.status === 'WARNING')
      .map((r) => ({ id: r.id, rule_id: r.id, message: r.warning_message }));
  },

  async create(userId, body) {
    const data = await cleanPayload(userId, body);
    return RecurringModel.create({ userId, ...data });
  },

  async update(id, userId, body) {
    const existing = await RecurringModel.findById(id, userId);
    if (!existing) throw httpError(404, 'Không tìm thấy quy tắc này!');
    const data = await cleanPayload(userId, body);
    return RecurringModel.update(id, userId, data);
  },

  async remove(id, userId) {
    const deleted = await RecurringModel.delete(id, userId);
    if (!deleted) throw httpError(404, 'Không tìm thấy quy tắc này!');
    return deleted;
  },

  /**
   * Xử lý một quy tắc nếu đã đến hạn.
   * Trả về { name, outcome: 'executed' | 'skipped' } hoặc null nếu chưa đến hạn.
   * - Ví nguồn không đủ tiền: KHÔNG trừ âm, bỏ qua và thử lại ở lần chạy sau.
   */
  async processRule(userId, ruleId, today) {
    const client = await db.getClient();
    try {
      await client.query('BEGIN');

      const rule = await RecurringModel.lockRule(client, ruleId, userId);
      if (!rule || !ruleState(rule, today).due) {
        await client.query('ROLLBACK');
        return null;
      }

      const accountIds = [rule.from_account_id, rule.to_account_id].filter(Boolean);
      const accounts = await TransactionModel.lockAccounts(client, userId, accountIds);
      const from = accounts.find((a) => a.id === rule.from_account_id);
      if (!from) {
        await client.query('ROLLBACK');
        return null;
      }
      if (from.balance < rule.amount) {
        await client.query('ROLLBACK');
        return { name: rule.name, outcome: 'skipped' };
      }

      if (rule.category_id) {
        // Khoản chi cố định: tự tạo giao dịch EXPENSE trừ từ nguồn
        await TransactionService.applyTransaction(client, userId, {
          type: 'EXPENSE',
          amount: rule.amount,
          from_account_id: rule.from_account_id,
          category_id: rule.category_id,
          transaction_date: today.iso,
          note: `Khoản chi cố định: ${rule.name}`,
        });
      } else if (rule.to_account_id) {
        // Tích lũy / chuyển tiền giữa ví và hũ: tạo giao dịch TRANSFER
        await TransactionService.applyTransaction(client, userId, {
          type: 'TRANSFER',
          amount: rule.amount,
          from_account_id: rule.from_account_id,
          to_account_id: rule.to_account_id,
          category_id: null,
          transaction_date: today.iso,
          note: `Tự động trích: ${rule.name}`,
        });
      }
      await RecurringModel.markExecuted(client, rule.id, today.iso);

      await client.query('COMMIT');
      return { name: rule.name, outcome: 'executed' };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  // Chạy các quy tắc đến hạn của MỘT người dùng (nút "Kiểm tra & chạy ngay" + khi mở app)
  async runForUser(userId, now = new Date()) {
    const today = todayInfo(now);
    const result = { executed: [], skipped: [] };
    const ids = await RecurringModel.findRuleIds(userId);

    for (const ruleId of ids) {
      try {
        const out = await this.processRule(userId, ruleId, today);
        if (out?.outcome === 'executed') result.executed.push(out.name);
        if (out?.outcome === 'skipped') result.skipped.push(out.name);
      } catch (err) {
        console.error(`⚠️ Lỗi khi trích quy tắc ${ruleId}:`, err.message);
      }
    }
    return result;
  },

  // Tác vụ chạy ngầm cho TẤT CẢ người dùng (gọi định kỳ từ server)
  async runAll(now = new Date()) {
    const summary = { users: 0, executed: 0, skipped: 0 };
    const userIds = await RecurringModel.findUserIdsWithRules();
    for (const userId of userIds) {
      try {
        const res = await this.runForUser(userId, now);
        summary.users += 1;
        summary.executed += res.executed.length;
        summary.skipped += res.skipped.length;
      } catch (err) {
        console.error(`⚠️ Lỗi khi chạy trích tiền cho user ${userId}:`, err.message);
      }
    }
    return summary;
  },
};

module.exports = RecurringService;
