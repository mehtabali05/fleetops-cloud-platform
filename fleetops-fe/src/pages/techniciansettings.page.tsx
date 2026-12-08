import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

import {
  useMySettingsProfile,
  useUpdateMySettings,
} from "@/hooks/useBranchSettingQueries";
import { useSecuritySettings } from "@/hooks/useSecurityQueries";
import { Lock } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getPasswordHelpText } from "@/utils/security.utils";

/* --- Sub-Component for Notification Rows --- */
const NotificationRow = ({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) => (
  <div className="flex items-center justify-between py-4 border-b border-[#DDDDDD] last:border-0">
    <div className="space-y-1">
      <h4 className="text-base font-bold text-[#434343] ">{title}</h4>
      <p className="text-sm text-slate-400 font-medium">{description}</p>
    </div>
    <Switch
      checked={checked}
      onCheckedChange={onChange}
      className="data-[state=checked]:bg-rv-toggle-bg data-[state=unchecked]:bg-gray-200 **:data-[slot=switch-thumb]:bg-rv-switch-thumb"

    />
  </div>
);

export const TechnicianSettingsPage = () => {
  const [activeTab, setActiveTab] = useState("personal");

  // 🔥 API HOOKS
  const { data: profile, error: profileError } = useMySettingsProfile();
  const updateSettings = useUpdateMySettings();
  const { data: securitySettings, isLoading: isSecurityLoading } = useSecuritySettings();

  useEffect(() => {
    if (profileError) {
      toast.error("Failed to load profile settings");
    }
  }, [profileError]);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [hasPrefilled, setHasPrefilled] = useState(false);

  // 🔥 FORM STATE (NEW)
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // 🔥 NOTIFICATION STATE (NEW)
  const [notifications, setNotifications] = useState({
    notifyJobAssigned: true,
    notifyStatusChanged: true,
    notifyPartsUpdates: true,
    notifyStaffClockInOut: true,
    notifyGeneralUpdates: true,
  });

  // 🔥 PREFILL DATA (IMPORTANT)
  useEffect(() => {
    if (profile && !hasPrefilled) {
      setFormData((prev) => ({
        ...prev,
        fullName: profile.fullName || "",
        email: profile.email || "",
        phoneNumber: profile.phoneNumber || "",
      }));
      setNotifications({
        notifyJobAssigned: profile.settings?.notifyJobAssigned ?? true,
        notifyStatusChanged: profile.settings?.notifyStatusChanged ?? true,
        notifyPartsUpdates: profile.settings?.notifyPartsUpdates ?? true,
        notifyStaffClockInOut: profile.settings?.notifyStaffClockInOut ?? true,
        notifyGeneralUpdates: profile.settings?.notifyGeneralUpdates ?? true,
      });
      setHasPrefilled(true);
    }
  }, [profile, hasPrefilled]);

  // 🔥 HANDLE SUBMIT (NEW)
  const handleSubmit = () => {
    updateSettings.mutate({
      fullName: formData.fullName.trim(),
      currentPassword: formData.currentPassword || undefined,
      newPassword: formData.newPassword || undefined,
      confirmPassword: formData.confirmPassword || undefined,
      ...notifications,
    },
      {
        onSuccess: async (_, variables) => {
          const isPasswordChange = !!variables.newPassword;
          if (isPasswordChange) {
            toast.success("Password updated successfully. Please sign in again.");
            await new Promise(resolve => setTimeout(resolve, 1500));
            // @ts-ignore - authClient is global or needs import
            await authClient.signOut();
            window.location.href = "/signin";
          } else {
            toast.success("Profile updated successfully");
            // Clear only profile fields if needed, but usually we just invalidate
            setFormData({
              fullName: "",
              email: "",
              phoneNumber: "",
              currentPassword: "",
              newPassword: "",
              confirmPassword: "",
            });
          }
        },
      });
  };

  return (
    <div className="w-full bg-white rounded-xl p-6 h-full ">

      {/* Header Section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-800">
            {activeTab === "personal" ? "Personal information" : "Notifications"}
          </h2>
          {/* {activeTab === "notifications" && (
            <p className="text-sm text-slate-400 font-medium">Manage your personal alert settings for branch activities</p>
          )} */}
        </div>

        <div className="flex items-center gap-4">
          {/* Tab Switcher */}
          <div className="flex bg-[#F8FAFC] p-1.5 rounded-xl border border-slate-100">
            <button
              onClick={() => setActiveTab("personal")}
              className={cn(
                "px-6 py-2 rounded-lg text-sm transition-all",
                activeTab === "personal"
                  ? "bg-[#2D3339] text-white shadow-md"
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              Personal Information
            </button>
            <button
              onClick={() => setActiveTab("notifications")}
              className={cn(
                "px-6 py-2 rounded-lg text-sm transition-all",
                activeTab === "notifications"
                  ? "bg-[#2D3339] text-white shadow-md"
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              Notifications
            </button>
          </div>

          {/* SAVE BUTTON */}
          <Button
            onClick={handleSubmit}
            disabled={updateSettings.isPending}
            className="bg-[#AEE4F2] text-[#1E3A5F] font-bold py-6 px-8 rounded-lg hover:bg-[#AEE4F2]"
          >
            {updateSettings.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Conditional Rendering based on activeTab */}
      {activeTab === "personal" ? (
        <div className="grid grid-cols-1 gap-12 max-w-2xl animate-in fade-in duration-300">
          {/* Personal Information Form */}
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-900">Full Name</Label>
              <Input
                value={formData.fullName}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    fullName: e.target.value,
                  }))
                }
                placeholder="Enter full name"
                className="h-12 bg-[#F8FAFC] border-none rounded-xl placeholder:text-slate-400"
              />
            </div>

            {/* EMAIL ADDRESS */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-900">Email Address</Label>
              <div className="relative">
                <Input
                  value={formData.email} readOnly
                  className="h-12 bg-[#F8FAFC] border-none rounded-xl placeholder:text-slate-400"
                />
                <Lock className="absolute right-3 top-3 size-4 text-slate-400" />
              </div>
            </div>

            {/* PHONE NUMBER */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-900">Phone Number</Label>
              <Input
                autoComplete="tel"
                value={formData.phoneNumber}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    phoneNumber: e.target.value,
                  }))
                }
                placeholder="(555) 987-6543"
                className="h-12 bg-[#F8FAFC] border-none rounded-xl placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Password & Security Section */}
          <div className="space-y-4 pt-4">
            <h2 className="text-xl font-bold text-slate-800">Password & Security</h2>

            <div className="bg-[#F4F9FF] p-6 rounded-2xl border border-blue-50/50">
              <p className="text-sm text-slate-500 leading-relaxed font-medium">
                {isSecurityLoading ? "Loading policy..." : getPasswordHelpText(securitySettings)}
              </p>
            </div>

            <div className="space-y-3">
              {/* Current Password */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-900">Current Password</Label>
                <div className="space-y-1">
                  <Input
                    autoComplete="off"
                    type={showCurrentPassword ? "text" : "password"}
                    value={formData.currentPassword}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        currentPassword: e.target.value,
                      }))
                    }
                    placeholder="Create password"
                    className="h-12 bg-[#F8FAFC] border-none rounded-xl placeholder:text-slate-400"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="text-[11px] font-bold text-blue-500 hover:underline"
                    >
                      {showCurrentPassword ? "Hide Password" : "Show Password"}
                    </button>
                  </div>
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-900">New Password</Label>
                <div className="space-y-1">
                  <Input
                    autoComplete="new-password"
                    type={showNewPassword ? "text" : "password"}
                    value={formData.newPassword}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                    placeholder="Re-enter your password"
                    className="h-12 bg-[#F8FAFC] border-none rounded-xl placeholder:text-slate-400"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="text-[11px] font-bold text-blue-500 hover:underline"
                    >
                      {showNewPassword ? "Hide Password" : "Show Password"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-900">Confirm Password</Label>
                <div className="space-y-1">
                  <Input
                    autoComplete="new-password"
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    placeholder="Re-enter your password"
                    className="h-12 bg-[#F8FAFC] border-none rounded-xl placeholder:text-slate-400"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="text-[11px] font-bold text-blue-500 hover:underline"
                    >
                      {showConfirmPassword ? "Hide Password" : "Show Password"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Notifications View */
        <div className="animate-in fade-in duration-300">
          <NotificationRow
            title="Job Assignment Alerts"
            description="Get notified when new jobs are assigned"
            checked={notifications.notifyJobAssigned}
            onChange={(val) =>
              setNotifications((prev) => ({ ...prev, notifyJobAssigned: val }))
            }
          />
          <NotificationRow
            title="Service Status Changes"
            description="Get notified when job status is updated"
            checked={notifications.notifyStatusChanged}
            onChange={(val) =>
              setNotifications((prev) => ({ ...prev, notifyStatusChanged: val }))
            }
          />
          <NotificationRow
            title="Parts Approval Alerts"
            description="Get notified when parts requests are approved or rejected"
            checked={notifications.notifyPartsUpdates}
            onChange={(val) =>
              setNotifications((prev) => ({ ...prev, notifyPartsUpdates: val }))
            }
          />
          {/* <NotificationRow
            title="Shift Activity"
            description="Get notified about your clock-in and clock-out activities"
            checked={notifications.notifyStaffClockInOut}
            onChange={(val) =>
              setNotifications((prev) => ({ ...prev, notifyStaffClockInOut: val }))
            }
          /> */}
          {/* <NotificationRow
            title="General Updates"
            description="Get notified about system updates and general announcements"
            checked={notifications.notifyGeneralUpdates}
            onChange={(val) =>
              setNotifications((prev) => ({ ...prev, notifyGeneralUpdates: val }))
            }
          /> */}
        </div>
      )}
    </div>
  );
};