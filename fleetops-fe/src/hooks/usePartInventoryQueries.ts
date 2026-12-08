import { authClient } from "@/lib/auth-client";
import { partsInventoryService, type CreatePartInventoryPayload } from "@/services/partsinventory.service";
import { getPartsInventoryRouteByRole } from "@/utils/rolehelper.utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { getApiError } from "@/utils/error.utils";

export const partInventoryKeys = {
    all: ["parts-inventory"] as const,
    filtered: (params: any) => ["parts-inventory", params] as const,
    stats: ["parts-inventory-stats"] as const,
    detail: (id: string) => ["parts-inventory", id] as const,
};

export const usePartsInventory = (params?: { search?: string; branchId?: string; category?: string; status?: string }) => {
    return useQuery({
        queryKey: partInventoryKeys.filtered(params),
        queryFn: () => partsInventoryService.getAll(params)
    });
}

export const usePartsInventoryStats = () => {
    return useQuery({
        queryKey: partInventoryKeys.stats,
        queryFn: partsInventoryService.getStats
    });
}

export const useGetPartInventory = (id: string) => {
    return useQuery({
        queryKey: partInventoryKeys.detail(id),
        queryFn: () => partsInventoryService.getOne(id),
        enabled: !!id,
    });
}


export const useCreatePartInventory = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    return useMutation({
        mutationFn: partsInventoryService.create,
        onSuccess: async () => {
            toast.success("Part created successfully");
            queryClient.invalidateQueries({ queryKey: partInventoryKeys.all });
            queryClient.invalidateQueries({ queryKey: partInventoryKeys.stats });
            const { data: session } = await authClient.getSession();
            const role = session?.user?.role;
            navigate(getPartsInventoryRouteByRole(role || "admin"));
        },
        onError: (error: AxiosError<{ message: string }>) => {
            toast.error(getApiError(error, "Failed to create part"));
        },
    });
}

export const useUpdatePartInventory = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    return useMutation({
        mutationFn: ({ id, payload }: { id: string, payload: Partial<CreatePartInventoryPayload> }) =>
            partsInventoryService.update(id, payload),
        onSuccess: async (_, variables) => {
            toast.success("Part updated successfully");
            queryClient.invalidateQueries({ queryKey: partInventoryKeys.all });
            queryClient.invalidateQueries({ queryKey: partInventoryKeys.stats });
            queryClient.invalidateQueries({ queryKey: partInventoryKeys.detail(variables.id) });
            const { data: session } = await authClient.getSession();
            const role = session?.user?.role;
            navigate(getPartsInventoryRouteByRole(role || "admin"));
        },
        onError: (error: AxiosError<{ message: string }>) => {
            toast.error(getApiError(error, "Failed to update part"));
        },
    });
}

export const useDeletePartInventory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => partsInventoryService.delete(id),
        onSuccess: () => {
            toast.success("Part deleted successfully");
            queryClient.invalidateQueries({ queryKey: partInventoryKeys.all });
            queryClient.invalidateQueries({ queryKey: partInventoryKeys.stats });
        },
        onError: (error: AxiosError<{ message: string }>) => {
            toast.error(getApiError(error, "Failed to delete part"));
        },
    });
}