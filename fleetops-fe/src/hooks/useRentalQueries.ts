import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rentalService, type CreateRentalPayload } from "@/services/rental.service";
import { useNavigate } from "react-router-dom";
import { authClient } from "@/lib/auth-client";
import { getRentalRouteByRole } from "@/utils/rolehelper.utils";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { getApiError } from "@/utils/error.utils";

export const rentalKeys = {
  all: ["rentals"] as const,
  detail: (id: string) => ["rentals", id] as const,
  customerDashboard: ["rentals", "customer-dashboard"] as const,
  customerHistory: ["rentals", "customer-history"] as const,
  list: (params: { search?: string; status?: string; branchId?: string }) => ["rentals", "list", params] as const,
};

export const useRentals = (params: { search?: string; status?: string; branchId?: string } = {}) => {
  return useQuery({
    queryKey: rentalKeys.list(params),
    queryFn: () => rentalService.getAll(params),
  });
};

export const useCustomerDashboard = () => {
  return useQuery({
    queryKey: rentalKeys.customerDashboard,
    queryFn: rentalService.getCustomerDashboard,
  });
};

export const useCustomerRentalHistory = () => {
  return useQuery({
    queryKey: rentalKeys.customerHistory,
    queryFn: rentalService.getCustomerRentalHistory,
  });
};

export const useRentalDetail = (id: string, enabled = true) => {
  return useQuery({
    queryKey: rentalKeys.detail(id),
    queryFn: () => rentalService.getRentalDetail(id),
    enabled: !!id && enabled,
  });
};

export const useGetRental = (id: string) => {
  return useQuery({
    queryKey: rentalKeys.detail(id),
    queryFn: () => rentalService.getOne(id),
    enabled: !!id, // Only run if ID is provided
  });
};

export const useCreateRental = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: rentalService.create,
    onSuccess: async () => {
      toast.success("Rental created successfully");
      queryClient.invalidateQueries({ queryKey: rentalKeys.all });
      const { data: session } = await authClient.getSession();
      const role = session?.user?.role;
      navigate(getRentalRouteByRole(role || "admin"));
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to create rental"));
    },
  });
};


export const useUpdateRental = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateRentalPayload> }) =>
      rentalService.update(id, payload),
    onSuccess: async (_, variables) => {
      toast.success("Rental updated successfully");
      queryClient.invalidateQueries({ queryKey: rentalKeys.all });
      queryClient.invalidateQueries({ queryKey: rentalKeys.detail(variables.id) });
      const { data: session } = await authClient.getSession();
      const role = session?.user?.role;
      navigate(getRentalRouteByRole(role || "admin"));
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to update rental"));
    },
  });
};

export const useDeleteRental = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => rentalService.delete(id),
    onSuccess: () => {
      toast.success("Rental deleted successfully");
      queryClient.invalidateQueries({ queryKey: rentalKeys.all });
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to delete rental"));
    },
  });
};