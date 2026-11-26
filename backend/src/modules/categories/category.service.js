const CategoryModel = require('./category.model');
const httpError = require('../../utils/httpError');

const TYPES = ['EXPENSE', 'INCOME'];
const DEFAULT_COLOR = { EXPENSE: '#FFD6A5', INCOME: '#CAFFBF' };
const COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

const cleanName = (name) => {
  const value = typeof name === 'string' ? name.trim() : '';
  if (!value) throw httpError(400, 'Tên danh mục không được để trống!');
  if (value.length > 100) throw httpError(400, 'Tên danh mục tối đa 100 ký tự!');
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

const CategoryService = {
  async list(userId, type) {
    if (type && !TYPES.includes(type)) throw httpError(400, 'Loại danh mục không hợp lệ!');
    return CategoryModel.findAll(userId, type || undefined);
  },

  async create(userId, { name, type, icon, color }) {
    if (!TYPES.includes(type)) throw httpError(400, 'Loại danh mục phải là EXPENSE hoặc INCOME!');
    const finalName = cleanName(name);
    if (await CategoryModel.findByName(userId, type, finalName)) {
      throw httpError(409, 'Danh mục này đã tồn tại!');
    }
    return CategoryModel.create({
      userId,
      name: finalName,
      type,
      icon: cleanIcon(icon) || 'tag',
      color: cleanColor(color) || DEFAULT_COLOR[type],
    });
  },

  async update(id, userId, { name, icon, color }) {
    const existing = await CategoryModel.findById(id, userId);
    if (!existing) throw httpError(404, 'Không tìm thấy danh mục này!');

    let finalName;
    if (name !== undefined) {
      finalName = cleanName(name);
      if (await CategoryModel.findByName(userId, existing.type, finalName, id)) {
        throw httpError(409, 'Danh mục này đã tồn tại!');
      }
    }
    return CategoryModel.update(id, userId, {
      name: finalName,
      icon: cleanIcon(icon),
      color: cleanColor(color),
    });
  },
};

module.exports = CategoryService;
