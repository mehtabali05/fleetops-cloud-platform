import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { companyService, type UpdateCompanySettingsPayload } from "@/services/company.service";


export const companyKeys = {
  all: ["company-settings"] as const,
};

export const useCompanySettings = () => {
  return useQuery({
    queryKey: companyKeys.all,
    queryFn: companyService.getSettings,
  });
};

export const useUpdateCompanySettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateCompanySettingsPayload) =>
      companyService.updateSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: companyKeys.all });
    },
    onError: () => {
      // Handled in component
    },
  });
};

export const useUploadLogo = () => {
  return useMutation({
    mutationFn: (file: File) => companyService.uploadLogo(file),
    onError: () => {
      // Handled in component
    },
  });
};
