import { axios } from "@/configs/axios.config";

export interface UpdateMySettingsPayload {
  fullName?: string;
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
  // Notification Preferences
  notifyNewBooking?: boolean;
  notifyOverdueReturn?: boolean;
  notifyLowStock?: boolean;
  notifyJobAssigned?: boolean;
  notifyJobCompleted?: boolean;
  notifyStatusChanged?: boolean;
  notifyPartsUpdates?: boolean;
  notifyStaffClockInOut?: boolean;
}

export const branchSettingsService = {
  getMyProfile: async () => {
    const res = await axios.get("/branch-settings/me");
    return res.data;
  },

  updateMyProfile: async (payload: UpdateMySettingsPayload) => {
    const res = await axios.patch("/branch-settings/me", payload);
    return res.data;
  },

  getCustomerProfile: async () => {
    const res = await axios.get("/customers/me");
    return res.data;
  },

  updateNotificationSettings: async (settings: Partial<UpdateMySettingsPayload>) => {
    const res = await axios.patch("/notifications/settings", settings);
    return res.data;
  }
};