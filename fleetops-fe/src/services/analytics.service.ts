import { axios } from "@/configs/axios.config";

export const analyticsService = {
  getDashboard: async (year?: string) => {
    const response = await axios.get('/analytics/dashboard', { params: { year } });
    return response.data;
  },
  getReports: async (filters: { branchId?: string; startDate?: string; endDate?: string } = {}) => {
    const params = new URLSearchParams();
    if (filters.branchId && filters.branchId !== 'all') params.append('branchId', filters.branchId);
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    
    const response = await axios.get(`/analytics/reports?${params.toString()}`);
    return response.data;
  },
  deleteAlert: async (id: string) => {
    const response = await axios.delete(`/analytics/alerts/${id}`);
    return response.data;
  },
  markAlertAsRead: async (id: string) => {
    const response = await axios.patch(`/analytics/alerts/${id}/read`);
    return response.data;
  },
  getTopPerformingBranches: async (period?: string) => {
    const response = await axios.get('/analytics/top-performing-branches', { params: { period } });
    return response.data;
  },
  getBranchDashboard: async () => {
    const response = await axios.get('/analytics/branch-dashboard');
    return response.data;
  }
};
