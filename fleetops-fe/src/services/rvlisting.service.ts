import { axios } from "@/configs/axios.config";

export const RVListingStatus = {
  AVAILABLE: "available",
  RESERVED: "reserved",
  SOLD: "sold",
} as const;

export const RVCategory = {
    MOTOR_HOME: "motor-home",
    TRAILER: "trailer",
    CAMPER: "camper",
    CLASS_A: "class-a",
    CLASS_B: "class-b",
    CLASS_C: "class-c",
    FIFTH_WHEEL: "fifth-wheel",
    TOY_HAULER: "toy-hauler",
    POP_UP: "pop-up",
    TRUCK_CAMPER: "truck-camper",
} as const;

export const RVTransmission = {
    AUTOMATIC: "automatic",
    MANUAL: "manual",
} as const;

export const RVFuelType = {
    GAS: "gas",
    DIESEL: "diesel",
    ELECTRIC: "electric",
} as const;

export type RVListingStatus = (typeof RVListingStatus)[keyof typeof RVListingStatus];
export type RVCategory = (typeof RVCategory)[keyof typeof RVCategory];
export type RVTransmission = (typeof RVTransmission)[keyof typeof RVTransmission];
export type RVFuelType = (typeof RVFuelType)[keyof typeof RVFuelType];

export interface RVListing {
  id: string;
  rvListingId: string;
  branch: string | null;
  rvModel: string; 
  category: RVCategory;
  status: RVListingStatus;
  listedDate: string | null;
  saleDate: string | null; 
  price: string;
} 

export interface CreateRVListingPayload {
  branchId: string;
  name: string;
  category: RVCategory;
  status: RVListingStatus;
  price: string;
  year: string;
  length: string;
  sleeps: string;
  transmission: RVTransmission;
  fuelType: RVFuelType;
  imageUrl: string;
  image?: File | null;
  listedDate?: string;
  saleDate?: string;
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

export const rvListingService = {
  getAll: (filters?: { search?: string; status?: string; category?: string; branchId?: string }) => {
    const params = new URLSearchParams();
    if (filters?.search) params.append("search", filters.search);
    if (filters?.status) params.append("status", filters.status);
    if (filters?.category) params.append("category", filters.category);
    if (filters?.branchId) params.append("branchId", filters.branchId);
    return axios
      .get<RVListing[]>(`/rv-listings?${params.toString()}`)
      .then((res) => res.data);
  },

  getOne: (id: string) => 
    axios.get<RVListing>(`/rv-listings/${id}`).then((res) => res.data),

  create: (payload: CreateRVListingPayload) => 
    axios.post<RVListing>("/rv-listings", toFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((res) => res.data),

  update: (id: string, payload: Partial<CreateRVListingPayload>) => 
    axios.patch<RVListing>(`/rv-listings/${id}`, toFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((res) => res.data),

  delete: (id: string) => 
    axios.delete(`/rv-listings/${id}`).then((res) => res.data),
};