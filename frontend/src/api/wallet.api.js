import axiosClient from './axiosClient';

// Ví chi tiêu (accounts.type = 'WALLET'). Không có chức năng xóa.
export const walletApi = {
  getAll: () => axiosClient.get('/wallets'),
  getById: (id) => axiosClient.get(`/wallets/${id}`),
  create: (data) => axiosClient.post('/wallets', data),
  update: (id, data) => axiosClient.put(`/wallets/${id}`, data),
};
