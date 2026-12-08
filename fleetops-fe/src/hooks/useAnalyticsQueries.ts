import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { analyticsService } from "@/services/analytics.service";

export interface ReportsData {
  stats: Array<{
    label: string;
    value: string;
    change: string;
    isPositive: boolean;
    icon: string;
    iconBg: string;
    changeLabel: string;
  }>;
  revenueTrend: Array<{
    month: string;
    rentals: number;
    services: number;
    parts: number;
    rvSales: number;
    totalRevenue: number;
  }>;
  revenueBreakdown: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  branchPerformance: Array<{
    id: string;
    branch: string;
    rentals: number;
    services: number;
    parts: number;
    rvSales: number;
    total: number;
  }>;
  financialSummary: Array<{
    id: string;
    month: string;
    rentals: number;
    services: number;
    parts: number;
    rvSales: number;
    total: number;
  }>;
}

export const analyticsKeys = {
  all: ["analytics"] as const,
  dashboard: ["analytics", "dashboard"] as const,
  reports: (filters: any) => ["analytics", "reports", filters] as const,
  topPerforming: (period?: string) => ["analytics", "top-performing-branches", period] as const,
  branchDashboard: ["analytics", "branch-dashboard"] as const,
};

export const useBranchDashboard = () => {
  return useQuery({
    queryKey: analyticsKeys.branchDashboard,
    queryFn: analyticsService.getBranchDashboard,
  });
};

export const useDashboardAnalytics = (year?: string) => {
  return useQuery({
    queryKey: [...analyticsKeys.dashboard, year],
    queryFn: () => analyticsService.getDashboard(year),
  });
};

export const useReportsAnalytics = (filters: { branchId?: string; startDate?: string; endDate?: string }, options?: any) => {
  return useQuery<ReportsData>({
    queryKey: analyticsKeys.reports(filters),
    queryFn: () => analyticsService.getReports(filters),
    ...options
  });
};

export const useTopPerformingBranches = (period?: string) => {
  return useQuery({
    queryKey: analyticsKeys.topPerforming(period),
    queryFn: () => analyticsService.getTopPerformingBranches(period),
  });
};

export const useDeleteAlert = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: analyticsService.deleteAlert,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: analyticsKeys.dashboard });
      queryClient.invalidateQueries({ queryKey: analyticsKeys.branchDashboard });
      queryClient.invalidateQueries({ queryKey: analyticsKeys.all });
    },
    onError: () => {
      // Handled in component
    }
  });
};

export const useMarkAlertAsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: analyticsService.markAlertAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: analyticsKeys.dashboard });
      queryClient.invalidateQueries({ queryKey: analyticsKeys.branchDashboard });
      queryClient.invalidateQueries({ queryKey: analyticsKeys.all });
    },
    onError: () => {
      // Handled in component
    }
  });
};
