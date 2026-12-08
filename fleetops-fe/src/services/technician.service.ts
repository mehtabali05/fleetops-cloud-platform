import { axios } from "@/configs/axios.config";

export const TechnicianSkillCategory = {
  GENERAL_REPAIR: "general_repair",
  ELECTRICAL: "electrical",
  PLUMBING: "plumbing",
  INSPECTION: "inspection",
} as const;

export const TechnicianStatus = {
  ACTIVE: "active",
  INACTIVE: "inactive",
} as const;

export type TechnicianSkillCategory =
  (typeof TechnicianSkillCategory)[keyof typeof TechnicianSkillCategory];

export type TechnicianStatus =
  (typeof TechnicianStatus)[keyof typeof TechnicianStatus];

export interface Technician {
  id: string; // real DB id
  technicianId: string; // display id e.g. TEC-ABC123
  name: string;
  email: string;
  phoneNumber: string | null;
  skillCategory: TechnicianSkillCategory | null;
  status: TechnicianStatus;
  displayStatus: "Active" | "Working" | "Inactive";
  assignedJobsToday: number;
  serviceDuration: string;
  branch?: {
    id: string;
    name: string;
  } | null;
}

export interface CreateTechnicianPayload {
  name: string;
  email: string;
  phoneNumber?: string;
  branchId?: string;
  skillCategory?: TechnicianSkillCategory;
  status?: TechnicianStatus;
  password?: string; // NEW
}

export interface UpdateTechnicianPayload
  extends Partial<CreateTechnicianPayload> {
  password?: string;
}

export const technicianService = {
  getAll: (params?: { status?: string; customerType?: string; search?: string }) =>
    axios
      .get<Technician[]>("/technicians", { params })
      .then((res) => res.data),

  getOne: (id: string) =>
    axios.get<Technician>(`/technicians/${id}`).then((res) => res.data),

  create: (payload: CreateTechnicianPayload) =>
    axios.post<Technician>("/technicians", payload).then((res) => res.data),

  update: (id: string, payload: UpdateTechnicianPayload) =>
    axios.patch<Technician>(`/technicians/${id}`, payload).then((res) => res.data),

  delete: (id: string) =>
    axios.delete(`/technicians/${id}`).then((res) => res.data),
};