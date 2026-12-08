import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  branchSettingsService,
  type UpdateMySettingsPayload,
} from "@/services/branchsetting.service";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { authClient } from "@/lib/auth-client";
import { useNavigate } from "react-router-dom";

export const settingsKeys = {
  me: ["settings", "me"] as const,
};

export const useMySettingsProfile = () => {
  return useQuery({
    queryKey: settingsKeys.me,
    queryFn: branchSettingsService.getMyProfile,
  });
};

export const useCustomerProfile = () => {
  return useQuery({
    queryKey: settingsKeys.me,
    queryFn: branchSettingsService.getCustomerProfile,
  });
};

export const useUpdateMySettings = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: UpdateMySettingsPayload) =>
      branchSettingsService.updateMyProfile(payload),

    onSuccess: (_, variables) => {
      toast.success("Settings updated successfully");
      queryClient.invalidateQueries({ queryKey: settingsKeys.me });
      
      // If password was changed, sign out and redirect to sign-in
      if (variables.newPassword) {
        toast.success("Password changed. Please sign in again.");
        authClient.signOut().then(() => {
          navigate("/signin");
        });
      }
    },

    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data?.message || "Failed to update settings");
    },
  });
};