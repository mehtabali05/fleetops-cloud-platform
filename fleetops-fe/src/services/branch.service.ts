import { axios } from "@/configs/axios.config";

/**
 * BEST PRACTICE: Use 'as const' for fixed status values 
 * to ensure strict type safety across the frontend.
 */
export const BranchStatus = {
  ACTIVE: "active",
  CLOSED: "closed",
} as const;

export type BranchStatus = (typeof BranchStatus)[keyof typeof BranchStatus];

export interface Branch {
  id: string;
  name: string;
  code: string;
  status: BranchStatus
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  phoneNumber?: string;
  emailAddress?: string;
  branchManager: { id: string; name: string };
  technician: { id: string; name: string };
  accessRentals?: boolean;
  accessSales?: boolean;
  accessServiceAndMaintenance?: boolean;
  accessPartInventory?: boolean;
  totalRentals?: number;
  revenue?: string;
  activeServices?: number;
  partsSales?: string;
}
/**
 * This interface represents the data sent to the backend to create a branch.
 * It includes the detailed fields required for Postgres storage.
 */
export interface CreateBranchPayload {
  name: string;
  code: string;
  status: BranchStatus
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  phoneNumber?: string;
  emailAddress?: string;
  branchManagerId?: string;
  technicianId?: string;
  accessRentals?: boolean;
  accessSales?: boolean;
  accessServiceAndMaintenance?: boolean;
  accessPartInventory?: boolean;
}

/**
 * branchService Object: Encapsulates all API logic into a single namespace.
 */
export const branchService = {
  // Fetches all branches for the table view
  getAll: ({ search, status }: { search?: string; status?: string } = {}) =>
    axios.get<Branch[]>("/branches", { params: { search, status } }).then((res) => res.data),

  // Fetches a single branch's full details
  getOne: (id: string) =>
    axios.get<Branch>(`/branches/${id}`).then((res) => res.data),

  // Sends the CreateBranchPayload to the NestJS POST endpoint
  create: (payload: CreateBranchPayload) =>
    axios.post<Branch>("/branches", payload).then((res) => res.data),

  // Uses Partial to allow sending only the fields that need updating
  update: (id: string, payload: Partial<CreateBranchPayload>) =>
    axios.patch<Branch>(`/branches/${id}`, payload).then((res) => res.data),

  // Standard DELETE request
  delete: (id: string) =>
    axios.delete(`/branches/${id}`).then((res) => res.data),
};