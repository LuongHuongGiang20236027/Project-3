import axiosClient from './axiosClient';

// Giao dịch: INCOME | EXPENSE | TRANSFER
export const transactionApi = {
  getAll: (filters = {}) => axiosClient.get('/transactions', { params: filters }),
  create: (data) => axiosClient.post('/transactions', data),
};
