import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  partRequestsService,
  type CreatePartRequestPayload,
  type ReviewPartRequestPayload,
  type UpdatePartRequestPayload,
} from "@/services/partrequests.service";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { getApiError } from "@/utils/error.utils";

export const partRequestKeys = {
  my: ["part-requests", "my"] as const,
  myDetail: (id: string) => ["part-requests", "my", id] as const,
  manager: ["part-requests", "manager"] as const,
};

export const useMyPartRequests = () =>
  useQuery({
    queryKey: partRequestKeys.my,
    queryFn: partRequestsService.getMy,
  });

export const useMyPartRequest = (id: string) =>
  useQuery({
    queryKey: partRequestKeys.myDetail(id),
    queryFn: () => partRequestsService.getMyOne(id),
    enabled: !!id,
  });

export const useCreatePartRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePartRequestPayload) =>
      partRequestsService.create(payload),
    onSuccess: () => {
      toast.success("Part request submitted successfully");
      queryClient.invalidateQueries({ queryKey: partRequestKeys.my });
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to submit part request"));
    },
  });
};

export const useUpdateMyPartRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdatePartRequestPayload;
    }) => partRequestsService.updateMy(id, payload),
    onSuccess: (_, vars) => {
      toast.success("Part request updated");
      queryClient.invalidateQueries({ queryKey: partRequestKeys.my });
      queryClient.invalidateQueries({
        queryKey: partRequestKeys.myDetail(vars.id),
      });
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to update part request"));
    },
  });
};

export const useDeleteMyPartRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => partRequestsService.deleteMy(id),
    onSuccess: () => {
      toast.success("Part request deleted");
      queryClient.invalidateQueries({ queryKey: partRequestKeys.my });
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to delete part request"));
    },
  });
};

export const useManagerPartRequests = (enabled = true) =>
  useQuery({
    queryKey: partRequestKeys.manager,
    queryFn: partRequestsService.getManager,
    enabled,
  });

export const useReviewPartRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ReviewPartRequestPayload;
    }) => partRequestsService.reviewManager(id, payload),
    onSuccess: () => {
      toast.success("Part request reviewed");
      queryClient.invalidateQueries({ queryKey: partRequestKeys.manager });
      queryClient.invalidateQueries({ queryKey: partRequestKeys.my });
      queryClient.invalidateQueries({ queryKey: ["parts-inventory"] });
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(getApiError(error, "Failed to review part request"));
    },
  });
};