import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  customerService,
  type CreateCustomerPayload,
  type UpdateCustomerPayload,
} from "@/services/customer.service";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { getApiError } from "@/utils/error.utils";

export const customerKeys = {
  all: ["customers"] as const,
  list: (filters?: { status?: string; customerType?: string }) =>
    ["customers", "list", filters] as const,
  detail: (id: string) => ["customers", id] as const,
  me: ["customers", "me"] as const,
};

export const useCustomers = (filters?: {
  status?: string;
  customerType?: string;
  search?: string;
}) => {
  return useQuery({
    queryKey: customerKeys.list(filters),
    queryFn: () => customerService.getAll(filters),
  });
};

export const useCustomer = (id: string) => {
  return useQuery({
    queryKey: customerKeys.detail(id),
    queryFn: () => customerService.getOne(id),
    enabled: !!id,
  });
};

export const useCreateCustomer = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: CreateCustomerPayload) => customerService.create(payload),
    onSuccess: () => {
      toast.success("Customer created successfully");
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
      navigate("/branch/customers");
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to create customer"));
    },
  });
};

export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateCustomerPayload;
    }) => customerService.update(id, payload),
    onSuccess: (_, variables) => {
      toast.success("Customer updated successfully");
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
      queryClient.invalidateQueries({
        queryKey: customerKeys.detail(variables.id),
      });
      navigate("/branch/customers");
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to update customer"));
    },
  });
};

export const useDeleteCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => customerService.delete(id),
    onSuccess: () => {
      toast.success("Customer deleted successfully");
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to delete customer"));
    },
  });
};

export const useMyCustomerProfile = () => {
  return useQuery({
    queryKey: customerKeys.me,
    queryFn: customerService.getMyProfile,
    staleTime: 0,
    gcTime: 0,
  });
};

export const useUpdateMyCustomerProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateCustomerPayload) =>
      customerService.updateMyProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.me });
    },
  });
};

export const useUploadCustomerImage = () => {
  return useMutation({
    mutationFn: (file: File) => customerService.uploadProfileImage(file),
    onSuccess: () => {
       // Optional: invalidate queries if needed
    }
  });
};