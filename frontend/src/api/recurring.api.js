import axiosClient from './axiosClient';

// Tự động trích tiền từ Ví sang Hũ định kỳ
export const recurringApi = {
  getAll: () => axiosClient.get('/recurring'),
  create: (data) => axiosClient.post('/recurring', data),
  update: (id, data) => axiosClient.put(`/recurring/${id}`, data),
  remove: (id) => axiosClient.delete(`/recurring/${id}`),
  runDue: () => axiosClient.post('/recurring/run'),
};
