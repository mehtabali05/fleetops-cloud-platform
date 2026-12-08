import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { AxiosError } from "axios";
import { type ErrorWithMessage } from "@/configs/axios.config";
import { getApiError } from "@/utils/error.utils";
import { timeTrackingService } from "@/services/time-tracking.service";

export const timeTrackingKeys = {
  currentShift: ["time-tracking", "current-shift"] as const,
  history: ["time-tracking", "history"] as const,
};

export const useCurrentShift = () => {
  return useQuery({
    queryKey: timeTrackingKeys.currentShift,
    queryFn: timeTrackingService.getCurrentShift,
  });
};

export const useShiftHistory = () => {
  return useQuery({
    queryKey: timeTrackingKeys.history,
    queryFn: timeTrackingService.getHistory,
  });
};

export const useClockIn = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => timeTrackingService.clockIn(),
    onSuccess: () => {
      toast.success("Clocked in successfully");
      queryClient.invalidateQueries({ queryKey: timeTrackingKeys.currentShift });
      queryClient.invalidateQueries({ queryKey: timeTrackingKeys.history });
    },
    onError: (error: AxiosError<ErrorWithMessage>) => {
      toast.error(getApiError(error, "Failed to clock in"));
    },
  });
};

export const useStartBreak = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: timeTrackingService.startBreak,
    onSuccess: () => {
      toast.success("Break started");
      queryClient.invalidateQueries({ queryKey: timeTrackingKeys.currentShift });
    },
    onError: (error: AxiosError<ErrorWithMessage>) => {
      toast.error(getApiError(error, "Failed to start break"));
    },
  });
};

export const useEndBreak = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: timeTrackingService.endBreak,
    onSuccess: () => {
      toast.success("Break ended");
      queryClient.invalidateQueries({ queryKey: timeTrackingKeys.currentShift });
    },
    onError: (error: AxiosError<ErrorWithMessage>) => {
      toast.error(getApiError(error, "Failed to end break"));
    },
  });
};

export const useClockOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => timeTrackingService.clockOut(),
    onSuccess: () => {
      toast.success("Clocked out successfully");
      queryClient.invalidateQueries({ queryKey: timeTrackingKeys.currentShift });
      queryClient.invalidateQueries({ queryKey: timeTrackingKeys.history });
    },
    onError: (error: AxiosError<ErrorWithMessage>) => {
      toast.error(getApiError(error, "Failed to clock out"));
    },
  });
};