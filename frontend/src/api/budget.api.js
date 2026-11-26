import axiosClient from './axiosClient';

// Ngân sách: Chỉ gắn với danh mục EXPENSE (Chi tiêu)
export const budgetApi = {
  getAll: (month, year) =>
    axiosClient.get('/budgets', {
      params: {
        ...(month !== undefined && month !== null ? { month } : {}),
        ...(year !== undefined && year !== null ? { year } : {}),
      },
    }),
  create: (data) => axiosClient.post('/budgets', data),
  update: (id, data) => axiosClient.put(`/budgets/${id}`, data),
};
