const NoteModel = require('./note.model');

const NoteService = {
  async list(userId, query = {}) {
    const now = new Date();
    const month = parseInt(query.month, 10) || now.getMonth() + 1;
    const year = parseInt(query.year, 10) || now.getFullYear();
    return await NoteModel.findByMonth(userId, month, year);
  },

  async getReminders(userId) {
    return await NoteModel.findUpcomingReminders(userId);
  },

  async create(userId, data) {
    const { title, note_date, amount, remind_before_days, color, note } = data;
    if (!title || !title.trim()) {
      throw new Error('Tiêu đề ghi chú không được để trống!');
    }
    if (!note_date) {
      throw new Error('Vui lòng chọn ngày cho ghi chú!');
    }

    const numAmount = amount !== undefined && amount !== '' ? Number(amount) : 0;
    if (isNaN(numAmount) || numAmount < 0) {
      throw new Error('Số tiền ước tính không hợp lệ!');
    }

    const remindDays = remind_before_days !== undefined ? parseInt(remind_before_days, 10) : 3;

    return await NoteModel.create({
      userId,
      title: title.trim(),
      amount: numAmount,
      note_date,
      remind_before_days: remindDays,
      color: color || '#A0C4FF',
      note: note ? note.trim() : '',
    });
  },

  async update(id, userId, data) {
    const existing = await NoteModel.findById(id, userId);
    if (!existing) {
      throw new Error('Không tìm thấy ghi chú cần chỉnh sửa!');
    }

    const numAmount = data.amount !== undefined ? Number(data.amount) : undefined;
    const remindDays = data.remind_before_days !== undefined ? parseInt(data.remind_before_days, 10) : undefined;

    return await NoteModel.update(id, userId, {
      title: data.title !== undefined ? data.title.trim() : undefined,
      amount: numAmount,
      note_date: data.note_date,
      remind_before_days: remindDays,
      color: data.color,
      note: data.note !== undefined ? data.note.trim() : undefined,
      is_completed: data.is_completed,
    });
  },

  async toggle(id, userId) {
    const existing = await NoteModel.findById(id, userId);
    if (!existing) {
      throw new Error('Không tìm thấy ghi chú!');
    }
    return await NoteModel.toggleComplete(id, userId);
  },

  async delete(id, userId) {
    const existing = await NoteModel.findById(id, userId);
    if (!existing) {
      throw new Error('Không tìm thấy ghi chú cần xóa!');
    }
    return await NoteModel.delete(id, userId);
  }
};

module.exports = NoteService;
