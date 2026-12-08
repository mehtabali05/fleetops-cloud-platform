import { axios } from "@/configs/axios.config";

export interface ShiftEvent {
  id: string;
  type:
    | "clock_in"
    | "break_start"
    | "break_end"
    | "clock_out"
    | "job_started"
    | "job_resumed"
    | "job_completed";
  label: string;
  eventAt: string;
  serviceId?: string | null;
}

export interface ShiftBreak {
  id: string;
  startedAt: string;
  endedAt?: string | null;
  durationMinutes: number;
}

export interface CurrentShift {
  id: string;
  shiftDate: string;
  clockInAt: string;
  clockOutAt?: string | null;
  status: "active" | "on_break" | "completed";
  totalBreakMinutes: number;
  totalWorkedMinutes: number;
  breaks: ShiftBreak[];
  events: ShiftEvent[];
}

export interface ShiftHistoryItem {
  id: string;
  shiftDate: string;
  clockInAt: string;
  clockOutAt?: string | null;
  totalBreakMinutes: number;
  totalWorkedMinutes: number;
  status: string;
}

export const timeTrackingService = {
  getCurrentShift: () =>
    axios.get<CurrentShift | null>("/time-tracking/current-shift").then((res) => res.data),

  getHistory: () =>
    axios.get<ShiftHistoryItem[]>("/time-tracking/history").then((res) => res.data),

  clockIn: (payload?: { notes?: string }) =>
    axios.post("/time-tracking/clock-in", payload ?? {}).then((res) => res.data),

  startBreak: () =>
    axios.post("/time-tracking/start-break").then((res) => res.data),

  endBreak: () =>
    axios.patch("/time-tracking/end-break").then((res) => res.data),

  clockOut: (payload?: { notes?: string }) =>
    axios.patch("/time-tracking/clock-out", payload ?? {}).then((res) => res.data),
};