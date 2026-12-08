import { axios } from "@/configs/axios.config";

export const CustomerStatus = {
  ACTIVE: "active",
  INACTIVE: "inactive",
} as const;

export type CustomerStatus =
  (typeof CustomerStatus)[keyof typeof CustomerStatus];

export const CustomerType = {
  REGULAR: "regular",
  VIP: "vip",
} as const;

export type CustomerType =
  (typeof CustomerType)[keyof typeof CustomerType];

export interface Customer {
  id: string;
  custId: string;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  streetAddress?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  notes?: string | null;
  totalRentals: number;
  totalServices: number;
  status: CustomerStatus;
  customerType: CustomerType;
  lastVisitDate: string | null;
  branchName?: string | null;
  branchId?: string | null;
}

export interface CustomerDetail extends Customer {
  streetAddress?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  notes?: string | null;
  branchId?: string | null;
  createdAt?: string;
  updatedAt?: string;
  profileImage?: string | null;
  notifyEmail?: boolean;
  notifySms?: boolean;
  notifyRentals?: boolean;
  notifyServices?: boolean;
  notifyPayments?: boolean;
  notifyPartReplacementRequest?: boolean;
  notifyMarketing?: boolean;
}

export interface CreateCustomerPayload {
  fullName: string;
  email: string;
  phoneNumber?: string;
  streetAddress?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  notes?: string;
  status?: CustomerStatus;
  customerType?: CustomerType;
  branchId?: string;
  password?: string; // NEW
}

export interface UpdateCustomerPayload extends Partial<CreateCustomerPayload> {
  currentPassword?: string;
  newPassword?: string;
  profileImage?: string; // optional profile image upload
  notifyEmail?: boolean;
  notifySms?: boolean;
  notifyRentals?: boolean;
  notifyServices?: boolean;
  notifyPayments?: boolean;
  notifyPartReplacementRequest?: boolean;
  notifyMarketing?: boolean;
}

export const customerService = {
  getAll: (params?: { status?: string; customerType?: string }) =>
    axios
      .get<Customer[]>("/customers", { params })
      .then((res) => res.data),

  getOne: (id: string) =>
    axios.get<CustomerDetail>(`/customers/${id}`).then((res) => res.data),

  create: (payload: CreateCustomerPayload) =>
    axios.post("/customers", payload).then((res) => res.data),

  update: (id: string, payload: UpdateCustomerPayload) =>
    axios.patch(`/customers/${id}`, payload).then((res) => res.data),

  delete: (id: string) =>
    axios.delete(`/customers/${id}`).then((res) => res.data),

  getMyProfile: () =>
    axios.get<CustomerDetail>("/customers/me/profile").then((res) => res.data),

  updateMyProfile: (payload: UpdateCustomerPayload) =>
    axios.patch<CustomerDetail>("/customers/me/profile", payload).then((res) => res.data),

  uploadProfileImage: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return axios
      .post<{ url: string; publicId: string }>("/upload/image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => res.data);
  },
};