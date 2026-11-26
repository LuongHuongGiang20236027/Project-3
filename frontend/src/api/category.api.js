import axiosClient from './axiosClient';

// Danh mục phân loại: EXPENSE | INCOME. Không có chức năng xóa.
export const categoryApi = {
  getAll: (type) => axiosClient.get('/categories', { params: type ? { type } : {} }),
  create: (data) => axiosClient.post('/categories', data),
  update: (id, data) => axiosClient.put(`/categories/${id}`, data),
};
