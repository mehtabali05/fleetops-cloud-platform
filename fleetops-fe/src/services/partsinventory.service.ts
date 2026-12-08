import { axios } from "@/configs/axios.config";

export const PartsInventoryStatus = {
  IN_STOCK: "in stock",
  LOW_STOCK: "low stock",
  OUT_OF_STOCK: "out of stock",
} as const;

export const PartsInventoryCategory = {
  PLUMBING: "plumbing",
  ELECTRIC: "electric",
  APPLIANCES: "appliances",
  TOWING: "towing",
  BRAKES: "brakes",
  LIGHTING: "lighting",
} as const;


export type PartsInventoryStatus = (typeof PartsInventoryStatus)[keyof typeof PartsInventoryStatus];
export type PartsInventoryCategory = (typeof PartsInventoryCategory)[keyof typeof PartsInventoryCategory];

export interface PartInventory {
  id: string;
  name: string;
  partId: string;
  category: PartsInventoryCategory;
  branch: string | "-";
  branchId?: string;
  status: PartsInventoryStatus;
  quantity: number;
  reorder: number;
  costPrice: string;
  salePrice: string;
  imageUrl: string | null;
  description: string | null;
}

export interface CreatePartInventoryPayload {
  name: string;
  partId: string;
  category: PartsInventoryCategory;
  branchId: string;
  quantity: number;
  reorder: number;
  costPrice: string;
  salePrice: string; // Keep naming consistent!
  imageUrl?: string | null;
  image?: File | null;
  description?: string;
}

const toFormData = (payload: any) => {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, value as string | Blob);
    }
  });
  return formData;
};

export const partsInventoryService = {
  getAll: (params?: { search?: string; branchId?: string; category?: string; status?: string }) =>
    axios.get<PartInventory[]>("/parts-inventory", { params }).then((res) => res.data),

  getStats: () =>
    axios.get<any[]>("/parts-inventory/stats").then((res) => res.data),

  getOne: (id: string) =>
    axios.get<PartInventory>(`/parts-inventory/${id}`).then((res) => res.data),

  create: (payload: CreatePartInventoryPayload) =>
    axios.post<PartInventory>("/parts-inventory", toFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((res) => res.data),

  update: (id: string, payload: Partial<CreatePartInventoryPayload>) =>
    axios.patch<PartInventory>(`/parts-inventory/${id}`, toFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((res) => res.data),

  delete: (id: string) =>
    axios.delete(`/parts-inventory/${id}`).then((res) => res.data),
};