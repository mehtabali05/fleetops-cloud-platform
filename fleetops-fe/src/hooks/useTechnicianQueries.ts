import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  technicianService,
  type CreateTechnicianPayload,
  type UpdateTechnicianPayload,
} from "@/services/technician.service";

export const technicianKeys = {
  all: ["technicians"] as const,
  detail: (id: string) => ["technicians", id] as const,
};

export const useTechnicians = (params?: { search?: string; status?: string; skillCategory?: string }) => {
  return useQuery({
    queryKey: params ? ["technicians", params] : technicianKeys.all,
    queryFn: () => technicianService.getAll(params),
  });
};

export const useGetTechnician = (id: string) => {
  return useQuery({
    queryKey: technicianKeys.detail(id),
    queryFn: () => technicianService.getOne(id),
    enabled: !!id,
  });
};

export const useCreateTechnician = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTechnicianPayload) => technicianService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: technicianKeys.all });
    },
  });
};

export const useUpdateTechnician = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateTechnicianPayload;
    }) => technicianService.update(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: technicianKeys.all });
      queryClient.invalidateQueries({
        queryKey: technicianKeys.detail(variables.id),
      });
    },
  });
};

export const useDeleteTechnician = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => technicianService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: technicianKeys.all });
    },
  });
};