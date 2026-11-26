import axiosClient from './axiosClient';

// Hũ để dành (accounts.type = 'JAR'). Không có mục tiêu, không có chức năng xóa.
export const jarApi = {
  getAll: () => axiosClient.get('/jars'),
  getById: (id) => axiosClient.get(`/jars/${id}`),
  create: (data) => axiosClient.post('/jars', data),
  update: (id, data) => axiosClient.put(`/jars/${id}`, data),
};
