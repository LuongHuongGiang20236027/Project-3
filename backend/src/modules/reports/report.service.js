const ReportModel = require('./report.model');
const TransactionModel = require('../transactions/transaction.model');
const RecurringService = require('../recurring/recurring.service');
const { todayInfo, monthRange } = require('../../utils/dates');

const ReportService = {
  // Dữ liệu tổng quan cho Dashboard (tháng hiện tại)
  async dashboard(userId) {
    const today = todayInfo();
    const { month, year } = today;
    const { start, end } = monthRange(month, year);

    const [accounts, totals, expenseByCategory, rawAlerts, recent, warnings, monthlyTrend] = await Promise.all([
      ReportModel.accounts(userId),
      ReportModel.totals(userId, start, end),
      ReportModel.expenseByCategory(userId, start, end),
      ReportModel.budgetAlerts(userId, month, year, start, end),
      TransactionModel.findRecent(userId, 6),
      RecurringService.warnings(userId),
      ReportModel.monthlyTrend(userId, 12),
    ]);

    const wallets = accounts.filter((a) => a.type === 'WALLET');
    const jars = accounts.filter((a) => a.type === 'JAR');
    const sum = (list) => list.reduce((s, a) => s + a.balance, 0);

    return {
      month,
      year,
      netWorth: sum(accounts),
      totalWallets: sum(wallets),
      totalJars: sum(jars),
      income: totals.income,
      expense: totals.expense,
      net: totals.income - totals.expense,
      expenseByCategory,
      wallets,
      jars,
      budgetAlerts: rawAlerts.map((b) => ({
        ...b,
        percent: Math.round((b.spent / b.amount_limit) * 100),
      })),
      recentTransactions: recent,
      warnings,
      monthlyTrend,
    };
  },
};

module.exports = ReportService;
