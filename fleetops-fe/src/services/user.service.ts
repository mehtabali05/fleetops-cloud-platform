import { axios } from "@/configs/axios.config";

export const UserRole = {
  ADMIN: "admin",
  MANAGER: "manager",
  TECHNICIAN: "technician",
  CUSTOMER: "customer",
} as const;

export const UserStatus = {
  ACTIVE: "active",
  INACTIVE: "inactive",
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];
export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];

export interface User {
  id: string;
  userId: string; 
  fullName: string;
  email: string;
  phone: string | null;
  role: UserRole; 
  permissions: string[] | null;
  branchId: string | null;
  branchName: string | null;
  status: UserStatus;
  createdAt: string;
}

export interface Technician {
  id: string;
  name: string;
  role: UserRole; // reuse existing UserRole type
}

export interface Manager {
  id: string;
  name: string;
  role: UserRole; // reuse existing UserRole type
}

export interface CreateUserPayload {
  fullName: string;
  email: string;
  phone?: string;
  role: UserRole;
  branchId?: string;
  password: string;
  isActive: boolean;
}

export interface UpdateUserPayload {
  fullName?: string;
  email?: string;
  phone?: string;
  role?: UserRole;
  branchId?: string;
  password?: string;
  isActive?: boolean;
  permissions?: string[];
}

export interface UserFilters {
  role?: string;
  branch?: string;
  status?: string;
  search?: string;
}

export const userService = {
  getAll: (filters?: UserFilters) =>
    axios.get<User[]>("/users", { params: filters }).then((res) => res.data),

  getTechnicians: () =>
    axios.get<Technician[]>("/users/technicians").then((res) => res.data),

  getManagers: () =>
    axios.get<Manager[]>("/users/managers").then((res) => res.data),

  getOne: (id: string) =>
    axios.get<User>(`/users/${id}`).then((res) => res.data),

  create: (payload: CreateUserPayload) =>
    axios.post<User>("/users", payload).then((res) => res.data),

  update: (id: string, payload: UpdateUserPayload) =>
    axios.patch<User>(`/users/${id}`, payload).then((res) => res.data),

  delete: (id: string) =>
    axios.delete(`/users/${id}`).then((res) => res.data),

  getRolePermissions: async (role: string) => {
    const res = await axios.get(`/users/permissions?role=${role}`);
    return res.data;
  },

  // ✅ SETTINGS
  getSettings: () =>
    axios.get("/users/settings").then((res) => res.data),

  updateSettings: (payload: any) =>
    axios.patch("/users/settings", payload).then((res) => res.data),

  // ✅ UPDATE permissions
  updateRolePermissions: async (payload: {
    role: string;
    permissions: Record<string, string[]>;
  }) => {
    const res = await axios.post(`/users/update-permissions`, payload);
    return res.data;
  },
};