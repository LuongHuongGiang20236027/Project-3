/**
 * ====================================================================
 * KHO DỮ LIỆU XEM THỬ (DEMO) - CHẠY HOÀN TOÀN TRÊN TRÌNH DUYỆT
 * ====================================================================
 * Mục đích: để review giao diện + luồng nghiệp vụ TRƯỚC khi viết Backend.
 * Cấu trúc bản ghi bám sát backend/schema.sql (accounts, categories,
 * budgets, transactions, recurring_rules) nên sau này chỉ cần thay các
 * hàm trong src/api/*.js bằng axios là xong.
 *
 * Dữ liệu lưu ở localStorage, theo từng user đăng nhập.
 */
import { formatVND, toISODate } from '../utils/ui';

const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const nowISO = () => new Date().toISOString();
const pad = (n) => String(n).padStart(2, '0');
const ymd = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

// ---------------------------------------------------------------
// Lưu trữ
// ---------------------------------------------------------------
const currentUserId = () => {
  try {
    return JSON.parse(localStorage.getItem('user'))?.id || 'guest';
  } catch {
    return 'guest';
  }
};
const storageKey = () => `pf_demo_v1_${currentUserId()}`;

let cache = null;
let cacheKey = null;

const load = () => {
  const key = storageKey();
  if (cache && cacheKey === key) return cache;
  const raw = localStorage.getItem(key);
  cache = raw ? JSON.parse(raw) : seed();
  cacheKey = key;
  if (!raw) save();
  return cache;
};

const save = () => {
  if (cache) localStorage.setItem(storageKey(), JSON.stringify(cache));
};

// ---------------------------------------------------------------
// Nghiệp vụ thuần trên state
// ---------------------------------------------------------------
const findAccount = (s, id) => s.accounts.find((a) => a.id === id);
const findCategory = (s, id) => s.categories.find((c) => c.id === id);

/** Cộng / trừ số dư theo loại giao dịch (INCOME / EXPENSE / TRANSFER) */
const applyTx = (s, tx) => {
  if (tx.type === 'INCOME') {
    findAccount(s, tx.to_account_id).balance += tx.amount;
  } else if (tx.type === 'EXPENSE') {
    findAccount(s, tx.from_account_id).balance -= tx.amount;
  } else if (tx.type === 'TRANSFER') {
    findAccount(s, tx.from_account_id).balance -= tx.amount;
    findAccount(s, tx.to_account_id).balance += tx.amount;
  }
};

const fail = (message) => {
  throw new Error(message);
};

/** Kiểm tra hợp lệ theo đúng mô tả chức năng */
const validateTx = (s, p) => {
  if (!['INCOME', 'EXPENSE', 'TRANSFER'].includes(p.type)) fail('Loại giao dịch không hợp lệ!');
  if (!p.amount || p.amount <= 0) fail('Số tiền phải lớn hơn 0!');
  if (!p.transaction_date) fail('Vui lòng chọn ngày giao dịch!');

  if (p.type === 'INCOME') {
    const to = findAccount(s, p.to_account_id);
    if (!to || to.type !== 'WALLET') fail('Thu nhập phải được cộng vào một Ví!');
    const cat = findCategory(s, p.category_id);
    if (!cat || cat.type !== 'INCOME') fail('Vui lòng chọn Danh mục thu nhập!');
  }

  if (p.type === 'EXPENSE') {
    const from = findAccount(s, p.from_account_id);
    if (!from) fail('Vui lòng chọn Ví hoặc Hũ để chi tiền!');
    const cat = findCategory(s, p.category_id);
    if (!cat || cat.type !== 'EXPENSE') fail('Vui lòng chọn Danh mục chi tiêu!');
    if (from.balance < p.amount) {
      fail(`Số dư "${from.name}" không đủ (còn ${formatVND(from.balance)})!`);
    }
  }

  if (p.type === 'TRANSFER') {
    const from = findAccount(s, p.from_account_id);
    const to = findAccount(s, p.to_account_id);
    if (!from || from.type !== 'WALLET') fail('Chuyển tiền phải xuất phát từ một Ví!');
    if (!to) fail('Vui lòng chọn nơi nhận (Ví hoặc Hũ)!');
    if (from.id === to.id) fail('Nguồn gửi và nguồn nhận không được trùng nhau!');
    if (from.balance < p.amount) {
      fail(`Số dư "${from.name}" không đủ (còn ${formatVND(from.balance)})!`);
    }
  }
};

const createTx = (s, p) => {
  const tx = {
    id: uid(),
    type: p.type,
    amount: Number(p.amount),
    from_account_id: p.type === 'INCOME' ? null : p.from_account_id || null,
    to_account_id: p.type === 'EXPENSE' ? null : p.to_account_id || null,
    category_id: p.type === 'TRANSFER' ? null : p.category_id || null,
    transaction_date: p.transaction_date,
    note: (p.note || '').trim(),
    created_at: nowISO(),
  };
  applyTx(s, tx);
  s.transactions.push(tx);
  return tx;
};

const inMonth = (iso, month, year) => {
  const [y, m] = String(iso).slice(0, 10).split('-').map(Number);
  return y === year && m === month;
};

const accountLite = (s, id) => {
  const a = id ? findAccount(s, id) : null;
  return a ? { id: a.id, name: a.name, type: a.type, color: a.color, icon: a.icon } : null;
};
const categoryLite = (s, id) => {
  const c = id ? findCategory(s, id) : null;
  return c ? { id: c.id, name: c.name, type: c.type, color: c.color, icon: c.icon } : null;
};

const enrichTx = (s, tx) => ({
  ...tx,
  from_account: accountLite(s, tx.from_account_id),
  to_account: accountLite(s, tx.to_account_id),
  category: categoryLite(s, tx.category_id),
});

// ---------------------------------------------------------------
// Trích tiền định kỳ (Ví -> Hũ)
// ---------------------------------------------------------------
const dueDayOf = (rule, y, m) => {
  const lastDay = new Date(y, m + 1, 0).getDate();
  return Math.min(rule.execution_day, lastDay);
};

const executedThisMonth = (rule, y, m) => {
  if (!rule.last_executed_at) return false;
  const [ry, rm] = rule.last_executed_at.split('-').map(Number);
  return ry === y && rm === m + 1;
};

const runDueRules = (s, now = new Date()) => {
  const y = now.getFullYear();
  const m = now.getMonth();
  const result = { executed: [], skipped: [] };

  s.recurring_rules.forEach((rule) => {
    if (executedThisMonth(rule, y, m)) return;
    if (now.getDate() < dueDayOf(rule, y, m)) return;

    const from = findAccount(s, rule.from_account_id);
    const to = findAccount(s, rule.to_account_id);
    if (!from || !to) return;

    if (from.balance < rule.amount) {
      // Ví nguồn không đủ: KHÔNG trừ âm, chỉ cảnh báo (thử lại ở lần chạy sau)
      const key = `${rule.id}-${y}-${m}`;
      const message = `Chưa trích được "${rule.name}": ví "${from.name}" còn ${formatVND(
        from.balance
      )}, cần ${formatVND(rule.amount)}. Hãy nạp thêm tiền rồi thử lại.`;
      const existed = s.warnings.find((w) => w.key === key);
      if (existed) existed.message = message;
      else s.warnings.push({ id: uid(), key, rule_id: rule.id, message, created_at: nowISO() });
      result.skipped.push(rule.name);
      return;
    }

    createTx(s, {
      type: 'TRANSFER',
      amount: rule.amount,
      from_account_id: rule.from_account_id,
      to_account_id: rule.to_account_id,
      transaction_date: toISODate(now),
      note: `Tự động trích: ${rule.name}`,
    });
    rule.last_executed_at = toISODate(now);
    s.warnings = s.warnings.filter((w) => w.rule_id !== rule.id);
    result.executed.push(rule.name);
  });

  return result;
};

// ---------------------------------------------------------------
// Dữ liệu mẫu
// ---------------------------------------------------------------
function seed() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const today = now.getDate();
  const day = (d) => ymd(y, m, Math.min(d, today));

  const s = { accounts: [], categories: [], budgets: [], transactions: [], recurring_rules: [], warnings: [] };

  const acc = (name, type, balance, icon, color) => {
    const a = { id: uid(), name, type, balance, icon, color, created_at: nowISO() };
    s.accounts.push(a);
    return a;
  };
  const cat = (name, type, icon, color) => {
    const c = { id: uid(), name, type, icon, color, created_at: nowISO() };
    s.categories.push(c);
    return c;
  };

  // Nguồn tiền (số dư ban đầu - sẽ được cộng trừ theo giao dịch mẫu bên dưới)
  const cash = acc('Tiền mặt', 'WALLET', 500000, 'banknote', '#CAFFBF');
  const vcb = acc('Vietcombank', 'WALLET', 3000000, 'landmark', '#BDE0FE');
  const momo = acc('MoMo', 'WALLET', 800000, 'smartphone', '#FFC6FF');
  const jarRent = acc('Tiền trọ', 'JAR', 4000000, 'home', '#FFCCD5');
  const jarSafe = acc('Quỹ phòng thân', 'JAR', 5000000, 'shield', '#E2D9F3');

  // Danh mục
  const food = cat('Ăn uống', 'EXPENSE', 'utensils', '#FFD6A5');
  const move = cat('Di chuyển', 'EXPENSE', 'car', '#A0C4FF');
  const shop = cat('Mua sắm', 'EXPENSE', 'shopping-bag', '#FFC6FF');
  const bill = cat('Hóa đơn & Tiện ích', 'EXPENSE', 'receipt', '#FDFFB6');
  const fun = cat('Giải trí', 'EXPENSE', 'gamepad', '#E2D9F3');
  const health = cat('Sức khỏe', 'EXPENSE', 'heart-pulse', '#FFCCD5');
  const salary = cat('Lương', 'INCOME', 'briefcase', '#CAFFBF');
  const side = cat('Thu nhập phụ', 'INCOME', 'coins', '#BDE0FE');

  // Giao dịch mẫu (đi qua applyTx nên số dư luôn khớp lịch sử)
  const addTx = (type, amount, d, extra) =>
    createTx(s, { type, amount, transaction_date: day(d), ...extra });

  addTx('INCOME', 12000000, 1, { to_account_id: vcb.id, category_id: salary.id, note: 'Lương tháng' });
  addTx('INCOME', 1500000, 3, { to_account_id: momo.id, category_id: side.id, note: 'Làm thêm cuối tuần' });
  addTx('EXPENSE', 1200000, 2, { from_account_id: vcb.id, category_id: food.id, note: 'Đi chợ đầu tháng' });
  addTx('EXPENSE', 850000, 3, { from_account_id: vcb.id, category_id: food.id, note: 'Ăn uống cùng bạn bè' });
  addTx('EXPENSE', 420000, 4, { from_account_id: cash.id, category_id: food.id, note: 'Cà phê & ăn vặt' });
  addTx('EXPENSE', 80000, 5, { from_account_id: cash.id, category_id: food.id, note: 'Bún bò' });
  addTx('EXPENSE', 1200000, 5, { from_account_id: vcb.id, category_id: shop.id, note: 'Mua giày' });
  addTx('EXPENSE', 300000, 4, { from_account_id: momo.id, category_id: move.id, note: 'Đổ xăng + gửi xe' });
  addTx('EXPENSE', 650000, 6, { from_account_id: vcb.id, category_id: bill.id, note: 'Tiền điện nước' });
  addTx('EXPENSE', 250000, 6, { from_account_id: momo.id, category_id: fun.id, note: 'Xem phim' });
  addTx('EXPENSE', 3000000, 5, { from_account_id: jarRent.id, category_id: bill.id, note: 'Trả tiền phòng (rút từ Hũ Tiền trọ)' });
  addTx('TRANSFER', 1000000, 6, { from_account_id: vcb.id, to_account_id: jarSafe.id, note: 'Gửi vào quỹ phòng thân' });

  // Ngân sách tháng này (chỉ danh mục CHI TIÊU)
  const b = (category, amount) =>
    s.budgets.push({ id: uid(), category_id: category.id, amount_limit: amount, month: m + 1, year: y, created_at: nowISO() });
  b(food, 3000000);
  b(shop, 1000000);
  b(move, 1500000);
  b(fun, 800000);

  // Quy tắc trích định kỳ (1 cái đủ tiền, 1 cái cố tình thiếu tiền để xem cảnh báo)
  s.recurring_rules.push({
    id: uid(), name: 'Trích tiền trọ', amount: 2000000,
    from_account_id: vcb.id, to_account_id: jarRent.id,
    execution_day: 5, last_executed_at: null, created_at: nowISO(),
  });
  s.recurring_rules.push({
    id: uid(), name: 'Góp quỹ phòng thân', amount: 5000000,
    from_account_id: momo.id, to_account_id: jarSafe.id,
    execution_day: 1, last_executed_at: null, created_at: nowISO(),
  });

  return s;
}

// ---------------------------------------------------------------
// API (bất đồng bộ giống axios để sau này thay thế dễ dàng)
// ---------------------------------------------------------------
const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

const run = (fn) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        const s = load();
        const data = fn(s);
        save();
        resolve({ success: true, data: clone(data) });
      } catch (err) {
        reject(err);
      }
    }, 60);
  });

export const mockApi = {
  // ---------- Nguồn tiền (accounts) ----------
  accounts: {
    list: (type) =>
      run((s) =>
        s.accounts
          .filter((a) => !type || a.type === type)
          .sort((a, b) => a.created_at.localeCompare(b.created_at))
      ),

    create: (type, p) =>
      run((s) => {
        const name = (p.name || '').trim();
        if (!name) fail('Tên không được để trống!');
        const a = {
          id: uid(),
          name,
          type,
          balance: Number(p.balance) || 0,
          icon: p.icon || (type === 'WALLET' ? 'wallet' : 'piggy-bank'),
          color: p.color || (type === 'WALLET' ? '#A0C4FF' : '#FFC6FF'),
          created_at: nowISO(),
        };
        s.accounts.push(a);
        return a;
      }),

    // Không có xóa. Số dư chỉ thay đổi qua giao dịch nên không cho sửa ở đây.
    update: (id, p) =>
      run((s) => {
        const a = findAccount(s, id);
        if (!a) fail('Không tìm thấy nguồn tiền này!');
        if (p.name !== undefined) {
          if (!p.name.trim()) fail('Tên không được để trống!');
          a.name = p.name.trim();
        }
        if (p.icon !== undefined) a.icon = p.icon;
        if (p.color !== undefined) a.color = p.color;
        return a;
      }),
  },

  // ---------- Danh mục ----------
  categories: {
    list: (type) =>
      run((s) =>
        s.categories
          .filter((c) => !type || c.type === type)
          .sort((a, b) => a.created_at.localeCompare(b.created_at))
      ),

    create: (p) =>
      run((s) => {
        const name = (p.name || '').trim();
        if (!name) fail('Tên danh mục không được để trống!');
        if (!['EXPENSE', 'INCOME'].includes(p.type)) fail('Loại danh mục không hợp lệ!');
        if (s.categories.some((c) => c.type === p.type && c.name.toLowerCase() === name.toLowerCase())) {
          fail('Danh mục này đã tồn tại!');
        }
        const c = {
          id: uid(), name, type: p.type,
          icon: p.icon || 'tag', color: p.color || '#A0C4FF', created_at: nowISO(),
        };
        s.categories.push(c);
        return c;
      }),

    // Không có xóa. Không cho đổi loại để không làm sai lịch sử giao dịch.
    update: (id, p) =>
      run((s) => {
        const c = findCategory(s, id);
        if (!c) fail('Không tìm thấy danh mục này!');
        if (p.name !== undefined) {
          const name = p.name.trim();
          if (!name) fail('Tên danh mục không được để trống!');
          if (s.categories.some((x) => x.id !== id && x.type === c.type && x.name.toLowerCase() === name.toLowerCase())) {
            fail('Danh mục này đã tồn tại!');
          }
          c.name = name;
        }
        if (p.icon !== undefined) c.icon = p.icon;
        if (p.color !== undefined) c.color = p.color;
        return c;
      }),
  },

  // ---------- Giao dịch ----------
  transactions: {
    list: (f = {}) =>
      run((s) => {
        let rows = s.transactions.filter((t) => {
          if (f.month && f.year && !inMonth(t.transaction_date, f.month, f.year)) return false;
          if (f.type && f.type !== 'ALL' && t.type !== f.type) return false;
          if (f.account_id && t.from_account_id !== f.account_id && t.to_account_id !== f.account_id) return false;
          if (f.category_id && t.category_id !== f.category_id) return false;
          return true;
        });
        rows = rows.sort(
          (a, b) =>
            b.transaction_date.localeCompare(a.transaction_date) ||
            b.created_at.localeCompare(a.created_at)
        );
        return rows.map((t) => enrichTx(s, t));
      }),

    create: (p) =>
      run((s) => {
        const payload = { ...p, amount: Number(p.amount) };
        validateTx(s, payload);
        return enrichTx(s, createTx(s, payload));
      }),
  },

  // ---------- Ngân sách ----------
  budgets: {
    list: (month, year) =>
      run((s) =>
        s.budgets
          .filter((b) => b.month === month && b.year === year)
          .map((b) => {
            const spent = s.transactions
              .filter((t) => t.type === 'EXPENSE' && t.category_id === b.category_id && inMonth(t.transaction_date, month, year))
              .reduce((sum, t) => sum + t.amount, 0);
            const percent = b.amount_limit > 0 ? Math.round((spent / b.amount_limit) * 100) : 0;
            return {
              ...b,
              category: categoryLite(s, b.category_id),
              spent,
              percent,
              remaining: b.amount_limit - spent,
              status: percent >= 100 ? 'OVER' : percent >= 80 ? 'WARNING' : 'SAFE',
            };
          })
          .sort((a, b) => b.percent - a.percent)
      ),

    create: (p) =>
      run((s) => {
        const cat = findCategory(s, p.category_id);
        if (!cat || cat.type !== 'EXPENSE') fail('Ngân sách chỉ áp dụng cho danh mục Chi tiêu!');
        if (!p.amount_limit || p.amount_limit <= 0) fail('Hạn mức phải lớn hơn 0!');
        if (s.budgets.some((b) => b.category_id === p.category_id && b.month === p.month && b.year === p.year)) {
          fail('Danh mục này đã có ngân sách trong tháng đó!');
        }
        const b = {
          id: uid(), category_id: p.category_id, amount_limit: Number(p.amount_limit),
          month: p.month, year: p.year, created_at: nowISO(),
        };
        s.budgets.push(b);
        return b;
      }),

    update: (id, p) =>
      run((s) => {
        const b = s.budgets.find((x) => x.id === id);
        if (!b) fail('Không tìm thấy ngân sách này!');
        if (!p.amount_limit || p.amount_limit <= 0) fail('Hạn mức phải lớn hơn 0!');
        b.amount_limit = Number(p.amount_limit);
        return b;
      }),
  },

  // ---------- Trích tiền định kỳ ----------
  recurring: {
    list: () =>
      run((s) => {
        const now = new Date();
        const y = now.getFullYear();
        const m = now.getMonth();
        return s.recurring_rules
          .map((r) => {
            const warning = s.warnings.find((w) => w.rule_id === r.id);
            const done = executedThisMonth(r, y, m);
            return {
              ...r,
              from_account: accountLite(s, r.from_account_id),
              to_account: accountLite(s, r.to_account_id),
              effective_day: dueDayOf(r, y, m),
              status: done ? 'DONE' : warning ? 'WARNING' : 'PENDING',
              warning_message: warning ? warning.message : null,
            };
          })
          .sort((a, b) => a.execution_day - b.execution_day);
      }),

    create: (p) =>
      run((s) => {
        validateRule(s, p);
        const r = {
          id: uid(), name: p.name.trim(), amount: Number(p.amount),
          from_account_id: p.from_account_id, to_account_id: p.to_account_id,
          execution_day: Number(p.execution_day), last_executed_at: null, created_at: nowISO(),
        };
        s.recurring_rules.push(r);
        return r;
      }),

    update: (id, p) =>
      run((s) => {
        const r = s.recurring_rules.find((x) => x.id === id);
        if (!r) fail('Không tìm thấy quy tắc này!');
        validateRule(s, p);
        r.name = p.name.trim();
        r.amount = Number(p.amount);
        r.from_account_id = p.from_account_id;
        r.to_account_id = p.to_account_id;
        r.execution_day = Number(p.execution_day);
        s.warnings = s.warnings.filter((w) => w.rule_id !== id);
        return r;
      }),

    remove: (id) =>
      run((s) => {
        s.recurring_rules = s.recurring_rules.filter((r) => r.id !== id);
        s.warnings = s.warnings.filter((w) => w.rule_id !== id);
        return { id };
      }),

    // Giả lập "chạy ngầm": đến ngày thì tạo giao dịch TRANSFER Ví -> Hũ
    runDue: () => run((s) => runDueRules(s)),
  },

  // ---------- Dashboard ----------
  dashboard: {
    get: () =>
      run((s) => {
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();

        const monthTx = s.transactions.filter((t) => inMonth(t.transaction_date, month, year));
        const income = monthTx.filter((t) => t.type === 'INCOME').reduce((a, t) => a + t.amount, 0);
        const expense = monthTx.filter((t) => t.type === 'EXPENSE').reduce((a, t) => a + t.amount, 0);

        const byCat = {};
        monthTx
          .filter((t) => t.type === 'EXPENSE')
          .forEach((t) => {
            byCat[t.category_id] = (byCat[t.category_id] || 0) + t.amount;
          });
        const expenseByCategory = Object.entries(byCat)
          .map(([id, total]) => {
            const c = findCategory(s, id);
            return { category_id: id, name: c?.name || 'Khác', color: c?.color || '#CBD5E1', icon: c?.icon, total };
          })
          .sort((a, b) => b.total - a.total);

        const wallets = s.accounts.filter((a) => a.type === 'WALLET');
        const jars = s.accounts.filter((a) => a.type === 'JAR');
        const sum = (arr) => arr.reduce((a, x) => a + x.balance, 0);

        const budgetAlerts = s.budgets
          .filter((b) => b.month === month && b.year === year)
          .map((b) => {
            const spent = monthTx
              .filter((t) => t.type === 'EXPENSE' && t.category_id === b.category_id)
              .reduce((a, t) => a + t.amount, 0);
            const percent = Math.round((spent / b.amount_limit) * 100);
            return { id: b.id, category: categoryLite(s, b.category_id), amount_limit: b.amount_limit, spent, percent };
          })
          .filter((b) => b.percent >= 80)
          .sort((a, b) => b.percent - a.percent);

        const recent = [...s.transactions]
          .sort((a, b) => b.transaction_date.localeCompare(a.transaction_date) || b.created_at.localeCompare(a.created_at))
          .slice(0, 6)
          .map((t) => enrichTx(s, t));

        return {
          month, year,
          netWorth: sum(s.accounts),
          totalWallets: sum(wallets),
          totalJars: sum(jars),
          income, expense, net: income - expense,
          expenseByCategory,
          wallets, jars,
          budgetAlerts,
          recentTransactions: recent,
          warnings: s.warnings,
        };
      }),
  },

  dismissWarning: (id) =>
    run((s) => {
      s.warnings = s.warnings.filter((w) => w.id !== id);
      return { id };
    }),

  /** Xóa dữ liệu xem thử và nạp lại dữ liệu mẫu */
  reset: () =>
    new Promise((resolve) => {
      localStorage.removeItem(storageKey());
      cache = null;
      cacheKey = null;
      load();
      resolve({ success: true });
    }),
};

function validateRule(s, p) {
  if (!p.name || !p.name.trim()) fail('Vui lòng nhập tên quy tắc!');
  if (!p.amount || Number(p.amount) <= 0) fail('Số tiền trích phải lớn hơn 0!');
  const day = Number(p.execution_day);
  if (!day || day < 1 || day > 31) fail('Ngày trích phải từ 1 đến 31!');
  const from = findAccount(s, p.from_account_id);
  const to = findAccount(s, p.to_account_id);
  if (!from || from.type !== 'WALLET') fail('Nguồn trích phải là một Ví!');
  if (!to || to.type !== 'JAR') fail('Nơi nhận phải là một Hũ!');
}

