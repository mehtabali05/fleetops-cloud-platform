import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axios } from "@/configs/axios.config";
import toast from "react-hot-toast";

const API_BASE = "security";

export const useSecuritySettings = () => {
  return useQuery({
    queryKey: ["security-settings"],
    queryFn: async () => {
      const { data } = await axios.get(`/${API_BASE}/settings`);
      return data;
    },
  });
};

export const useUpdateSecuritySettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dto: any) => {
      const { data } = await axios.post(`/${API_BASE}/settings`, dto);
      return data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["security-settings"] });
      toast.success(data?.message || "Security settings updated");
    },
    onError: () => {
      // Error is already handled by our axios interceptor
    },
  });
};

export const useSecurityLogs = (search?: string) => {
  return useQuery({
    queryKey: ["security-logs", search],
    queryFn: async () => {
      const { data } = await axios.get(`/${API_BASE}/logs`, {
        params: { search }
      });
      return Array.isArray(data) ? data : [];
    },
  });
};
