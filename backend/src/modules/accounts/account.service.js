const AccountModel = require('./account.model');
const httpError = require('../../utils/httpError');

const DEFAULTS = {
  WALLET: { icon: 'wallet', color: '#A0C4FF', label: 'ví' },
  JAR: { icon: 'piggy-bank', color: '#FFC6FF', label: 'hũ' },
};

const COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

const cleanName = (name, label) => {
  const value = typeof name === 'string' ? name.trim() : '';
  if (!value) throw httpError(400, `Tên ${label} không được để trống!`);
  if (value.length > 100) throw httpError(400, `Tên ${label} tối đa 100 ký tự!`);
  return value;
};

const cleanColor = (color) => {
  if (color === undefined || color === null || color === '') return undefined;
  if (!COLOR_REGEX.test(color)) throw httpError(400, 'Mã màu không hợp lệ (dạng #RRGGBB)!');
  return color;
};

const cleanIcon = (icon) => {
  if (icon === undefined || icon === null || icon === '') return undefined;
  if (typeof icon !== 'string' || icon.length > 50) throw httpError(400, 'Icon không hợp lệ!');
  return icon;
};

const AccountService = {
  async list(userId, type) {
    return AccountModel.findAll(userId, type);
  },

  async getOne(id, userId, type) {
    const account = await AccountModel.findById(id, userId, type);
    if (!account) throw httpError(404, `Không tìm thấy ${DEFAULTS[type].label} này!`);
    return account;
  },

  async create(userId, type, { name, balance, icon, color }) {
    const def = DEFAULTS[type];
    const initial = balance === undefined || balance === null || balance === '' ? 0 : Number(balance);
    if (!Number.isFinite(initial) || initial < 0) {
      throw httpError(400, 'Số dư ban đầu phải là số không âm!');
    }
    return AccountModel.create({
      userId,
      type,
      name: cleanName(name, def.label),
      balance: initial,
      icon: cleanIcon(icon) || def.icon,
      color: cleanColor(color) || def.color,
    });
  },

  async update(id, userId, type, { name, icon, color }) {
    await this.getOne(id, userId, type);
    const label = DEFAULTS[type].label;
    return AccountModel.update(id, userId, {
      name: name !== undefined ? cleanName(name, label) : undefined,
      icon: cleanIcon(icon),
      color: cleanColor(color),
    });
  },
};

module.exports = AccountService;
