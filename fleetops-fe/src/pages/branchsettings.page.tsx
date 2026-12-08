import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock } from "lucide-react";
import { useMySettingsProfile, useUpdateMySettings } from "@/hooks/useBranchSettingQueries";
import { useSecuritySettings } from "@/hooks/useSecurityQueries";
import { getPasswordHelpText } from "@/utils/security.utils";
import { toast } from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

export const BranchSettingsPage = () => {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [hasPrefilled, setHasPrefilled] = useState(false);

  const { data: profile, isLoading: isProfileLoading } = useMySettingsProfile();
  const updateSettings = useUpdateMySettings();
  const { data: securitySettings, isLoading: isSecurityLoading } = useSecuritySettings();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  /**
   * Prefill form from backend profile
   */
  useEffect(() => {
    // Prefill only first time page loads
    if (profile && !hasPrefilled) {
      setFormData((prev) => ({
        ...prev,
        fullName: profile.fullName || "",
        email: profile.email || "",
      }));
      setHasPrefilled(true);
    }
  }, [profile, hasPrefilled]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    updateSettings.mutate(
      {
        fullName: formData.fullName.trim(),
        currentPassword: formData.currentPassword || undefined,
        newPassword: formData.newPassword || undefined,
        confirmPassword: formData.confirmPassword || undefined,
      },
      {
        onSuccess: async () => {
          toast.success("Settings updated successfully");

          const isPasswordChange = !!(formData.currentPassword || formData.newPassword);
          if (isPasswordChange) {
            toast.loading("Password updated. Logging out...");
            await authClient.signOut();
            window.location.href = "/signin";
            return;
          }

          // Clear password fields after successful update
          setFormData((prev) => ({
            ...prev,
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
          }));
        },
        onError: (error: any) => {
          const message = error.response?.data?.message || "Failed to update settings";
          toast.error(Array.isArray(message) ? message[0] : message);
        },
      }
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full  bg-white rounded-[32px] p-10 shadow-sm border border-slate-50">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-2xl font-bold text-slate-800">Personal information</h2>
        <Button
          type="submit"
          disabled={isProfileLoading || updateSettings.isPending}
          className="bg-[#AEE4F2] hover:bg-[#92d3e4] text-[#1E3A5F] font-bold py-6 px-8 rounded-xl border-none shadow-none">
          {updateSettings.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {/* Personal Information Section */}
      <div className="space-y-2 max-w-lg">
        {/* Full Name */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold text-slate-900">Full Name</Label>
          <Input
            value={formData.fullName}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, fullName: e.target.value }))
            }
            placeholder="Enter full name"
            className="h-12 bg-[#F8FAFC] border-none rounded-xl placeholder:text-slate-400 focus-visible:ring-1 focus-visible:ring-cyan-200"
          />
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold text-slate-900">Email Address</Label>
          <div className="relative">
            <Input
              value={formData.email}
              readOnly
              className="h-12 bg-[#F8FAFC] border-none rounded-xl text-slate-500 pr-10"
            />
            <Lock className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          </div>
        </div>
      </div>

      {/* Password & Security Section */}
      <div className="mt-8 space-y-2">
        <h2 className="text-xl font-bold text-slate-800">Password & Security</h2>

        {/* Info Box */}
        <div className="bg-[#F6FAFF] px-2 py-3 rounded-lg max-w-lg border border-blue-50">
          <p className="text-sm text-[#919191] leading-relaxed">
            {isSecurityLoading ? "Loading policy..." : getPasswordHelpText(securitySettings)}
          </p>
        </div>

        {/* Password Fields */}
        <div className="space-y-6 max-w-lg">
          {/* Current Password */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-900">Current Password</Label>
            <div className="relative group">
              <Input
                type={showCurrent ? "text" : "password"}
                placeholder="Enter current password"
                value={formData.currentPassword}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    currentPassword: e.target.value,
                  }))
                }
                className="h-12 bg-[#F8FAFC] border-none rounded-xl placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute -bottom-6 right-0 text-xs font-medium text-blue-500 hover:text-blue-600 transition-colors"
              >
                {showCurrent ? "Hide Password" : "Show Password"}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div className="space-y-2 pt-4">
            <Label className="text-sm font-semibold text-slate-900">New Password</Label>
            <div className="relative">
              <Input
                type={showNew ? "text" : "password"}
                placeholder="Enter new password"
                value={formData.newPassword}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    newPassword: e.target.value,
                  }))
                }
                className="h-12 bg-[#F8FAFC] border-none rounded-xl placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute -bottom-6 right-0 text-xs font-medium text-blue-500 hover:text-blue-600 transition-colors"
              >
                {showNew ? "Hide Password" : "Show Password"}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-2 pt-4">
            <Label className="text-sm font-semibold text-slate-900">Confirm Password</Label>
            <div className="relative">
              <Input
                type={showConfirm ? "text" : "password"}
                placeholder="Re-enter new password"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    confirmPassword: e.target.value,
                  }))
                }
                className="h-12 bg-[#F8FAFC] border-none rounded-xl placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute -bottom-6 right-0 text-xs font-medium text-blue-500 hover:text-blue-600 transition-colors"
              >
                {showConfirm ? "Hide Password" : "Show Password"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};