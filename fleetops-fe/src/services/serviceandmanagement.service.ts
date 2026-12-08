import { axios } from "@/configs/axios.config";

export const ServiceAndManagementStatus = {
  PENDING: "pending",
  ASSIGNED: "assigned",
  IN_PROGRESS: "in_progress",
  WAITING_PARTS: "waiting_parts",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
} as const;

export const ServicePriority = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
} as const;

export type ServicePriority =
  (typeof ServicePriority)[keyof typeof ServicePriority];

export type ServiceAndManagementStatus =
  (typeof ServiceAndManagementStatus)[keyof typeof ServiceAndManagementStatus];

export interface ServiceAndManagement {
  id: string;
  serviceId: string;
  branch: { id: string | null; name: string | null } | null;
  rental: { id: string | null; rentalId: string | null } | null;
  rvListing: {
    id: string | null;
    name: string | null;
    year?: string | null;
    category?: string | null;
    status?: string | null;
  } | null;
  technician: { id: string | null; name: string | null } | null;
  jobDescription: string | null;
  status: ServiceAndManagementStatus;
  priority: ServicePriority;
  estimatedHours?: string | null;
  timeEstimate?: string;
  cost?: string | null;
  partsRequests?: ServicePartRequest[];
  createdAt?: string;
  updatedAt?: string;
}

export type CustomerServiceTrackingStatus =
  | "Pending"
  | "Assigned"
  | "In Progress"
  | "Waiting Parts"
  | "Completed"
  | "Cancelled";

export interface CustomerServiceTrackingItem {
  id: string;
  serviceId: string;
  rentalId?: string | null;
  rentalDisplayId?: string | null;
  jobDescription: string;
  status: CustomerServiceTrackingStatus;
  rawStatus: ServiceAndManagementStatus;
  priority: ServicePriority;
  progress: number;
  estimatedHours?: string | null;
  cost?: string | null;
  createdAt?: string;
  updatedAt?: string;
  branchName?: string;
  location?: string;
  rv: {
    id?: string | null;
    name: string;
    category?: string;
    image?: string;
  };
  rental: {
    id?: string | null;
    rentalId?: string | null;
    startDate?: string;
    returnDate?: string;
  };
  technician: {
    id?: string | null;
    name: string;
  };
  partsRequests?: ServicePartRequest[];
}

export interface CustomerServiceTrackingDetail extends CustomerServiceTrackingItem {
  timeline: {
    id: string;
    type: string;
    label: string;
    eventAt: string;
    createdAt?: string;
  }[];
}


// CHANGED:
// added for job details "Parts Required" section
export interface ServicePartRequest {
  id: string;
  serviceId: string;
  requestedPartName: string;
  quantity: number;
  status: string;
  notes?: string | null;
  managerNote?: string | null;
  partInventoryId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface TechnicianDashboardStats {
  todayJobs: number;
  jobsInProgress: number;
  jobsCompletedToday: number;
  waitingParts: number;
}

export interface CreateServiceAndManagementPayload {
  branchId: string;
  rvListingId?: string;
  rentalId?: string;
  technicianId?: string;
  jobDescription?: string;
  status?: ServiceAndManagementStatus;
  priority?: ServicePriority;
  estimatedHours?: string;
  cost?: string;
}

export interface UpdateServiceAndManagementPayload
  extends Partial<CreateServiceAndManagementPayload> { }

export const serviceAndManagementService = {
  getAll: (filters?: { search?: string; status?: string; branchId?: string }) => {
    const params = new URLSearchParams();
    if (filters?.search) params.append("search", filters.search);
    if (filters?.status) params.append("status", filters.status);
    if (filters?.branchId) params.append("branchId", filters.branchId);
    return axios
      .get<ServiceAndManagement[]>(`/services?${params.toString()}`)
      .then((res) => res.data);
  },

  getOne: (id: string) =>
    axios.get<ServiceAndManagement>(`/services/${id}`).then((res) => res.data),

  create: (payload: CreateServiceAndManagementPayload) =>
    axios.post<ServiceAndManagement>("/services", payload).then((res) => res.data),

  update: (id: string, payload: UpdateServiceAndManagementPayload) =>
    axios.patch<ServiceAndManagement>(`/services/${id}`, payload).then((res) => res.data),

  delete: (id: string) =>
    axios.delete(`/services/${id}`).then((res) => res.data),

  // TECHNICIAN APIS
  getMyJobs: () =>
    axios.get<ServiceAndManagement[]>("/services/my-jobs").then((res) => res.data),

  getMyJobStats: () =>
    axios
      .get<TechnicianDashboardStats>("/services/my-jobs/stats")
      .then((res) => res.data),

  getMyJobById: (id: string) =>
    axios.get<ServiceAndManagement>(`/services/my-jobs/${id}`).then((res) => res.data),

  updateMyJobStatus: (id: string, status: ServiceAndManagementStatus) =>
    axios
      .patch<ServiceAndManagement>(`/services/my-jobs/${id}/status`, { status })
      .then((res) => res.data),

  // CUSTOMER APIS
  getCustomerServiceTracking: () =>
    axios
      .get<CustomerServiceTrackingItem[]>("/services/customer/tracking")
      .then((res) => res.data),

  getCustomerServiceTrackingById: (id: string) =>
    axios
      .get<CustomerServiceTrackingDetail>(`/services/customer/tracking/${id}`)
      .then((res) => res.data),
};