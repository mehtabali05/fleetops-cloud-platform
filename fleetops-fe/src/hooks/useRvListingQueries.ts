import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rvListingService, type CreateRVListingPayload } from "@/services/rvlisting.service";
import { useNavigate } from "react-router-dom";
import { authClient } from "@/lib/auth-client";
import { getRvSaleRouteByRole } from "@/utils/rolehelper.utils";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { getApiError } from "@/utils/error.utils";


export const rvListingKeys = {
  all: (filters?: any) => ["rv-listings", filters] as const,
  detail: (id: string) => ["rv-listings", id] as const,
};


export const useRvListings = (filters?: { search?: string; status?: string; category?: string; branchId?: string }) => {
  return useQuery({
    queryKey: rvListingKeys.all(filters),
    queryFn: () => rvListingService.getAll(filters),
  });
};


export const useGetRvListing = (id: string) => {
  return useQuery({
    queryKey: rvListingKeys.detail(id),
    queryFn: () => rvListingService.getOne(id),
    enabled: !!id, 
  });
};


export const useCreateRvListing = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: rvListingService.create,
    onSuccess: async () => {
      toast.success("RV listing created successfully");
      queryClient.invalidateQueries({ queryKey: ["rv-listings"] });
      const { data: session } = await authClient.getSession();
      const role = session?.user?.role;
      navigate(getRvSaleRouteByRole(role || "admin"));
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to create RV listing"));
    },
  });
};


export const useUpdateRvListing = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateRVListingPayload> }) =>
      rvListingService.update(id, payload),
    onSuccess: async (_, variables) => {
      toast.success("RV listing updated successfully");
      queryClient.invalidateQueries({ queryKey: ["rv-listings"] });
      queryClient.invalidateQueries({ queryKey: rvListingKeys.detail(variables.id) });
      const { data: session } = await authClient.getSession();
      const role = session?.user?.role;
      navigate(getRvSaleRouteByRole(role || "admin"));
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to update RV listing"));
    },
  });
};


export const useDeleteRVListing = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => rvListingService.delete(id),
    onSuccess: () => {
      toast.success("RV listing deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["rv-listings"] });
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to delete RV listing"));
    },
  });
};