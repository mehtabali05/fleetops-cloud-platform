import { axios } from "@/configs/axios.config";

export const PartRequestStatus = {
  REQUESTED: "requested",
  APPROVED: "approved",
  REJECTED: "rejected",
  READY_FOR_PICKUP: "ready_for_pickup",
} as const;

export type PartRequestStatus =
  (typeof PartRequestStatus)[keyof typeof PartRequestStatus];

export interface PartRequest {
  id: string;
  requestedPartName: string;
  quantity: number;
  notes?: string | null;
  managerNote?: string | null;
  status: PartRequestStatus;
  createdAt?: string;
  updatedAt?: string;
  service: {
    id: string;
    serviceId: string;
  };
  partInventory?: {
    id: string | null;
    name: string | null;
    partId?: string | null;
  } | null;
}

export interface CreatePartRequestPayload {
  serviceId: string;
  requestedPartName?: string;
  partInventoryId?: string;
  quantity: number;
  notes?: string;
}


export interface UpdatePartRequestPayload {
  requestedPartName?: string;
  partInventoryId?: string;
  quantity?: number;
  notes?: string;
}

export interface ReviewPartRequestPayload {
  status: PartRequestStatus;
  managerNote?: string;
  partInventoryId?: string;
}

export const partRequestsService = {
  getMy: () =>
    axios.get<PartRequest[]>("/part-requests/my").then((res) => res.data),

  getMyOne: (id: string) =>
    axios.get<PartRequest>(`/part-requests/my/${id}`).then((res) => res.data),

  create: (payload: CreatePartRequestPayload) =>
    axios.post<PartRequest>("/part-requests", payload).then((res) => res.data),

  updateMy: (id: string, payload: UpdatePartRequestPayload) =>
    axios.patch<PartRequest>(`/part-requests/my/${id}`, payload).then((res) => res.data),

  deleteMy: (id: string) =>
    axios.delete(`/part-requests/my/${id}`).then((res) => res.data),

  getManager: () =>
    axios.get<any[]>("/part-requests/manager").then((res) => res.data),

  reviewManager: (id: string, payload: ReviewPartRequestPayload) =>
    axios.patch(`/part-requests/manager/${id}/review`, payload).then((res) => res.data),
};