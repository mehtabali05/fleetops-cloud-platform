import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { branchService, type CreateBranchPayload } from "@/services/branch.service";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import { type ErrorWithMessage } from "@/configs/axios.config";
import { getApiError } from "@/utils/error.utils";

// Key Factory for consistency
export const branchKeys = {
  all: ["branches"] as const,
  detail: (id: string) => ["branches", id] as const,
  list: (params: { search?: string; status?: string }) => ["branches", "list", params] as const,
}; 

/**
 * HOOK: Fetch all branches
 */
export const useBranches = (params: { search?: string; status?: string } = {}) => {
  return useQuery({
    queryKey: branchKeys.list(params),
    queryFn: () => branchService.getAll(params),
  });
};

/**
 * HOOK: Fetch single branch
 */
export const useGetBranch = (id: string) => {
  return useQuery({
    queryKey: branchKeys.detail(id),
    queryFn: () => branchService.getOne(id),
    enabled: !!id, // Only run if ID is provided
  });
};

/**
 * HOOK: Create branch
 */
export const useCreateBranch = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: branchService.create,
    onSuccess: () => {
      toast.success("Branch created successfully");
      // Invalidate ensures the table fetches fresh data from Postgres
      queryClient.invalidateQueries({ queryKey: branchKeys.all });
      navigate("/branch-management");
    },
    onError: (error: AxiosError<ErrorWithMessage>) => {
      toast.error(getApiError(error, "Failed to create branch"));
    },
  });
};

/**
 * HOOK: Update branch
 */
export const useUpdateBranch = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    // We pass an object because mutationFn only takes one argument
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateBranchPayload> }) => 
      branchService.update(id, data),
    
    onSuccess: (_, variables) => {
      toast.success("Branch updated");
      queryClient.invalidateQueries({ queryKey: branchKeys.all });
      queryClient.invalidateQueries({ queryKey: branchKeys.detail(variables.id) });
      navigate("/branch-management");
    },
    onError: (error : AxiosError<ErrorWithMessage>) => {
      toast.error(getApiError(error, "Failed to update branch"));
    },
  });
};


/**
 * HOOK: Delete branch
 * Usage: const { mutate: removeBranch } = useDeleteBranch();
 */
export const useDeleteBranch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => branchService.delete(id),

    onSuccess: () => {
      toast.success("Branch deleted successfully");
      queryClient.invalidateQueries({ queryKey: branchKeys.all });
    },

    onError: (error: AxiosError<ErrorWithMessage>) => {
       toast.error(getApiError(error, "Failed to delete branch"));
    },
  });
};

// export const useManagers = () => {
//   return useQuery({
//     queryKey: ["managers"],
//     queryFn: async () => {
//       const res = await axios.get("/services/managers"); 
//       console.log("Managers: ", res);
//       return res.data;
//     },
//   });
// };