import { axios } from "@/configs/axios.config";

// Matches Backend DTO/Schema exactly
export const RentalStatus = {
  ACTIVE: "active",
  PENDING: "pending",
  COMPLETED: "completed",
  CONFIRMED: "confirmed",
  CANCELED: "canceled",
} as const;

export type RentalStatus = (typeof RentalStatus)[keyof typeof RentalStatus];

type Rental = {
  id: string;
  rentalId: string;
  customerName: string;
  customerId?: string;
  branchName: string;
  branchId?: string;
  rvType?: string;
  rvListingId?: string;
  status: "active" | "pending" | "confirmed" | "completed" | "canceled";
  startDate: string;
  returnDate: string;
  amount: string;
};

export interface CreateRentalPayload {
  customerId: string;
  branchId: string;
  rvListingId: string;
  status?: RentalStatus;
  startDate: string;
  returnDate: string;
  totalAmount: string;
}

export interface CustomerDashboardRental {
  id: string;
  rentalId: string;
  branchId?: string;
  branchName?: string;
  rvType?: string;
  status: string;
  startDate: string;
  returnDate: string;
  amount: string;
}

export interface CustomerDashboardResponse {
  customer: {
    name: string;
    email: string;
    phone: string;
    status: string;
  };
  stats: {
    totalCompletedRentals: number;
    activeBranches: number;
    ongoingServices: number;
    notifications: number;
    totalSpent: string;
  };
  recentCompletedRentals: CustomerDashboardRental[];
  recentNotifications: any[];
}

export type CustomerRentalHistoryStatus = "Active" | "Upcoming" | "Completed";

export interface CustomerRentalHistoryItem {
  id: string;
  rentalId: string;
  bookingId: string;
  model: string;
  type: string;
  image: string;
  branchName?: string;
  location: string;
  status: CustomerRentalHistoryStatus;
  rawStatus: string;
  startDate: string;
  returnDate: string;
  price: string;
}

export interface RentalDetailResponse {
  id: string;
  rentalId: string;
  customerId?: string;
  customerName?: string;
  branchId?: string;
  branchName?: string;
  rvListingId?: string;
  rvType?: string;
  rvImage?: string;
  status: string;
  startDate: string;
  returnDate: string;
  amount: string;
}

export const rentalService = {
  getAll: ({ search, status, branchId }: { search?: string; status?: string; branchId?: string } = {}) =>
    axios.get<Rental[]>("/rentals", { params: { search, status, branchId } }).then((res) => res.data),

  getOne: (id: string) => axios.get<Rental>(`/rentals/${id}`).then((res) => res.data),

  getCustomerDashboard: () =>
    axios.get<CustomerDashboardResponse>("/rentals/customer/dashboard").then((res) => res.data),

  getCustomerRentalHistory: () =>
    axios.get<CustomerRentalHistoryItem[]>("/rentals/customer/history").then((res) => res.data),

  getRentalDetail: (id: string) =>
    axios.get<RentalDetailResponse>(`/rentals/${id}`).then((res) => res.data),

  create: (payload: CreateRentalPayload) =>
    axios.post("/rentals", payload).then((res) => res.data),

  update: (id: string, payload: Partial<CreateRentalPayload>) =>
    axios.patch(`/rentals/${id}`, payload).then((res) => res.data),

  delete: (id: string) => axios.delete(`/rentals/${id}`).then((res) => res.data),
};