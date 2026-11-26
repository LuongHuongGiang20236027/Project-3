import axiosClient from './axiosClient';

export const reportApi = {
  getDashboard: (month, year) =>
    axiosClient.get('/reports/dashboard', {
      params: {
        ...(month ? { month } : {}),
        ...(year ? { year } : {}),
      },
    }),
};
