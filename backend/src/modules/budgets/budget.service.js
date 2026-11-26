const BudgetModel = require('./budget.model');
const httpError = require('../../utils/httpError');
const { isUuid } = require('../../utils/validators');
const { monthRange, parseMonthYear, isValidMonthYear } = require('../../utils/dates');

const cleanLimit = (value) => {
  const limit = Number(value);
  if (!Number.isFinite(limit) || limit <= 0) throw httpError(400, 'Hạn mức phải lớn hơn 0!');
  if (limit > 9999999999999) throw httpError(400, 'Hạn mức quá lớn!');
  return limit;
};

const BudgetService = {
  async list(userId, query) {
    const { month, year } = parseMonthYear(query);
    if (!isValidMonthYear(month, year)) throw httpError(400, 'Tháng / năm không hợp lệ!');
    const { start, end } = monthRange(month, year);

    const rows = await BudgetModel.findByMonth(userId, month, year, start, end);
    return rows
      .map((b) => {
        const percent = b.amount_limit > 0 ? Math.round((b.spent / b.amount_limit) * 100) : 0;
        return {
          ...b,
          percent,
          remaining: b.amount_limit - b.spent,
          status: percent >= 100 ? 'OVER' : percent >= 80 ? 'WARNING' : 'SAFE',
        };
      })
      .sort((a, b) => b.percent - a.percent);
  },

  async create(userId, { category_id, amount_limit, month, year }) {
    const m = Number(month);
    const y = Number(year);
    if (!isValidMonthYear(m, y)) throw httpError(400, 'Tháng / năm không hợp lệ!');
    if (!isUuid(category_id)) throw httpError(400, 'Vui lòng chọn danh mục chi tiêu!');
    const limit = cleanLimit(amount_limit);

    const category = await BudgetModel.findCategory(userId, category_id);
    if (!category || category.type !== 'EXPENSE') {
      throw httpError(400, 'Ngân sách chỉ áp dụng cho danh mục Chi tiêu!');
    }
    if (await BudgetModel.findExisting(userId, category_id, m, y)) {
      throw httpError(409, 'Danh mục này đã có ngân sách trong tháng đó!');
    }
    return BudgetModel.create({ userId, categoryId: category_id, amountLimit: limit, month: m, year: y });
  },

  async update(id, userId, { amount_limit }) {
    const existing = await BudgetModel.findById(id, userId);
    if (!existing) throw httpError(404, 'Không tìm thấy ngân sách này!');
    return BudgetModel.updateLimit(id, userId, cleanLimit(amount_limit));
  },
};

module.exports = BudgetService;
