import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  userService,
  type CreateUserPayload,
  type Manager,
  type Technician,
  type UpdateUserPayload,
  type UserFilters,
} from "@/services/user.service";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { getApiError } from "@/utils/error.utils";

export const userKeys = {
  all: ["users"] as const,
  list: (filters: UserFilters) => ["users", "list", filters] as const,
  detail: (id: string) => ["users", id] as const,
  settings: ["users", "settings"] as const,
};

export const technicianKeys = {
  all: ["technicians"] as const,
};

export const managerKeys = {
  all: ["managers"] as const,
};

export const useUsers = (filters: UserFilters) => {
  return useQuery({
    queryKey: userKeys.list(filters),
    queryFn: () => userService.getAll(filters),
  });
};

export const useGetUser = (id: string) => {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => userService.getOne(id),
    enabled: !!id,
  });
};

export const useCreateUser = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: CreateUserPayload) => userService.create(payload),
    onSuccess: () => {
      toast.success("User created successfully");
      queryClient.invalidateQueries({ queryKey: userKeys.all });
      navigate("/user-management");
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to create user"));
    },
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload }) =>
      userService.update(id, payload),
    onSuccess: (_, variables) => {
      toast.success("User updated successfully");
      queryClient.invalidateQueries({ queryKey: userKeys.all });
      queryClient.invalidateQueries({ queryKey: userKeys.detail(variables.id) });
      navigate("/user-management");
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to update user"));
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => userService.delete(id),
    onSuccess: () => {
      toast.success("User deleted successfully");
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to delete user"));
    },
  });
};

export const useTechnicians = () => {
  return useQuery<Technician[]>({
    queryKey: technicianKeys.all,
    queryFn: userService.getTechnicians, // ✅ service call, not axios directly
  });
};

export const useManagers = () => {
  return useQuery<Manager[]>({
    queryKey: managerKeys.all,
    queryFn: userService.getManagers, // ✅ service call, not axios directly
  });
};

export const useUserSettings = () => {
  return useQuery({
    queryKey: userKeys.settings,
    queryFn: userService.getSettings,
  });
};

export const useUpdateUserSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: any) => userService.updateSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.settings });
    },
  });
};