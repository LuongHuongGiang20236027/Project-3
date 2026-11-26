import axiosClient from './axiosClient';

export const noteApi = {
  getAll: (month, year) =>
    axiosClient.get('/notes', {
      params: {
        ...(month !== undefined && month !== null ? { month } : {}),
        ...(year !== undefined && year !== null ? { year } : {}),
      },
    }),
  getReminders: () => axiosClient.get('/notes/reminders'),
  create: (data) => axiosClient.post('/notes', data),
  update: (id, data) => axiosClient.put(`/notes/${id}`, data),
  toggle: (id) => axiosClient.patch(`/notes/${id}/toggle`),
  delete: (id) => axiosClient.delete(`/notes/${id}`),
};

export default noteApi;
