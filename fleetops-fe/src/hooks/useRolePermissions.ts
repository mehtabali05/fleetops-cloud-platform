import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { userService } from "@/services/user.service";

export const rolePermissionKeys = {
  all: ["role-permissions"] as const,
  detail: (role: string) => ["role-permissions", role] as const,
};

// ✅ Fetch hook
export const useRolePermissions = (role: string) => {
  return useQuery({
    queryKey: rolePermissionKeys.detail(role),
    queryFn: () => userService.getRolePermissions(role),
    enabled: !!role,
  });
};

// ✅ Update hook
export const useUpdateRolePermissions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: userService.updateRolePermissions,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: rolePermissionKeys.detail(variables.role),
      });
    },

    onError: () => {
      // Handled in component
    },
  });
};