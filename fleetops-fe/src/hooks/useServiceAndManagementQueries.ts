import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  serviceAndManagementService,
  type CreateServiceAndManagementPayload,
  type ServiceAndManagementStatus,
} from "@/services/serviceandmanagement.service";
import { useNavigate } from "react-router-dom";
import { authClient } from "@/lib/auth-client";
import { getServiceRouteByRole } from "@/utils/rolehelper.utils";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { getApiError } from "@/utils/error.utils";

export const serviceAndManagementKeys = {
  all: (filters?: any) => ["services", filters] as const,
  detail: (id: string) => ["services", id] as const,

  // TECHNICIAN KEYS
  myJobs: ["services", "my-jobs"] as const,
  myJobStats: ["services", "my-jobs", "stats"] as const,
  myJobDetail: (id: string) => ["services", "my-jobs", id] as const,

  // CUSTOMER KEYS
  customerTracking: ["services", "customer-tracking"] as const,
  customerTrackingDetail: (id: string) => ["services", "customer-tracking", id] as const,
};

export const useServices = (filters?: { search?: string; status?: string; branchId?: string }) => {
  return useQuery({
    queryKey: serviceAndManagementKeys.all(filters),
    queryFn: () => serviceAndManagementService.getAll(filters),
  });
};

export const useGetService = (id: string) => {
  return useQuery({
    queryKey: serviceAndManagementKeys.detail(id),
    queryFn: () => serviceAndManagementService.getOne(id),
    enabled: !!id,
  });
};

export const useCreateService = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: serviceAndManagementService.create,
    onSuccess: async () => {
      toast.success("Service created successfully");
      queryClient.invalidateQueries({ queryKey: serviceAndManagementKeys.all() });
      const { data: session } = await authClient.getSession();
      const role = session?.user?.role;
      navigate(getServiceRouteByRole(role || "admin"));
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to create service"));
    },
  });
};

export const useUpdateService = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateServiceAndManagementPayload>;
    }) => serviceAndManagementService.update(id, data),

    onSuccess: async (_, variables) => {
      toast.success("Service updated successfully");
      queryClient.invalidateQueries({ queryKey: serviceAndManagementKeys.all() });
      queryClient.invalidateQueries({
        queryKey: serviceAndManagementKeys.detail(variables.id),
      });
      const { data: session } = await authClient.getSession();
      const role = session?.user?.role;
      navigate(getServiceRouteByRole(role || "admin"));
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to update service"));
    },
  });
};

export const useDeleteService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => serviceAndManagementService.delete(id),
    onSuccess: () => {
      toast.success("Service deleted successfully");
      queryClient.invalidateQueries({ queryKey: serviceAndManagementKeys.all() });
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to delete service"));
    },
  });
};


// TECHNICIAN HOOKS
export const useMyJobs = () => {
  return useQuery({
    queryKey: serviceAndManagementKeys.myJobs,
    queryFn: serviceAndManagementService.getMyJobs,
  });
};

export const useMyJobStats = () => {
  return useQuery({
    queryKey: serviceAndManagementKeys.myJobStats,
    queryFn: serviceAndManagementService.getMyJobStats,
  });
};

export const useMyJobById = (id: string) => {
  return useQuery({
    queryKey: serviceAndManagementKeys.myJobDetail(id),
    queryFn: () => serviceAndManagementService.getMyJobById(id),
    enabled: !!id,
  });
};

export const useUpdateMyJobStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: ServiceAndManagementStatus;
    }) => serviceAndManagementService.updateMyJobStatus(id, status),

    // ✅ OPTIMISTIC UPDATE
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({
        queryKey: serviceAndManagementKeys.myJobDetail(id),
      });

      const previousJob = queryClient.getQueryData(
        serviceAndManagementKeys.myJobDetail(id)
      );

      // update UI instantly
      queryClient.setQueryData(
        serviceAndManagementKeys.myJobDetail(id),
        (old: any) => ({
          ...old,
          status,
        })
      );

      return { previousJob };
    },

    // rollback if error
    onError: (error: AxiosError<{ message: string }>, variables, context) => {
      toast.error(getApiError(error, "Failed to update job status"));
      if (context?.previousJob) {
        queryClient.setQueryData(
          serviceAndManagementKeys.myJobDetail(variables.id),
          context.previousJob
        );
      }
    },

    onSuccess: (_, variables) => {
      toast.success("Job status updated successfully");
      queryClient.invalidateQueries({
        queryKey: serviceAndManagementKeys.myJobs,
      });

      queryClient.invalidateQueries({
        queryKey: serviceAndManagementKeys.myJobStats,
      });

      queryClient.invalidateQueries({
        queryKey: serviceAndManagementKeys.myJobDetail(variables.id),
      });
    },
  });
};


// CUSTOMER HOOKS
export const useCustomerServiceTracking = () => {
  return useQuery({
    queryKey: serviceAndManagementKeys.customerTracking,
    queryFn: serviceAndManagementService.getCustomerServiceTracking,
  });
};

export const useCustomerServiceTrackingDetail = (id: string, enabled = true) => {
  return useQuery({
    queryKey: serviceAndManagementKeys.customerTrackingDetail(id),
    queryFn: () => serviceAndManagementService.getCustomerServiceTrackingById(id),
    enabled: !!id && enabled,
  });
};