import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
import {
  Building2,
  Bell,
  Shield,
  Upload,
  Building,
  Eye,
  EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { useUserSettings, useUpdateUserSettings } from "@/hooks/useUserQueries";
import { useSecuritySettings, useUpdateSecuritySettings, useSecurityLogs } from "@/hooks/useSecurityQueries";
import { useEffect } from "react";
import { useSession } from "@/hooks/usesession";
import { useCompanySettings, useUpdateCompanySettings, useUploadLogo } from "@/hooks/useCompanyQueries";
import { useUpdateMySettings } from "@/hooks/useBranchSettingQueries";
import { toast } from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { format } from "date-fns";
import { getPasswordHelpText } from "@/utils/security.utils";

export const SettingsPage = () => {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "admin";
  const [activeTab, setActiveTab] = useState(isAdmin ? "company" : "notifications");

  const [securitySubTab, setSecuritySubTab] = useState("password");
  const [logSearch, setLogSearch] = useState("");
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    retype: false,
  });

  // Queries & Mutations
  const { data: userSettings, isLoading: isUserLoading } = useUserSettings();
  const updateUserMutation = useUpdateUserSettings();

  const { data: companySettings, isLoading: isCompanyLoading } = useCompanySettings();
  const updateCompanyMutation = useUpdateCompanySettings();
  const uploadLogoMutation = useUploadLogo();

  const { data: globalSecuritySettings, isLoading: isSecurityLoading } = useSecuritySettings();
  const updateGlobalSecurityMutation = useUpdateSecuritySettings();
  const { data: logs, isLoading: isLogsLoading } = useSecurityLogs(logSearch);

  const updateSecurityMutation = useUpdateMySettings();

  // Local States
  const [localUserSettings, setLocalUserSettings] = useState<any>(null);
  const [localCompanySettings, setLocalCompanySettings] = useState<any>(null);
  const [localSecuritySettings, setLocalSecuritySettings] = useState<any>(null);
  const [securityForm, setSecurityForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (userSettings) {
      setLocalUserSettings(userSettings);
    }
  }, [userSettings]);

  useEffect(() => {
    if (companySettings) {
      setLocalCompanySettings(companySettings);
    }
  }, [companySettings]);

  useEffect(() => {
    if (globalSecuritySettings) {
      setLocalSecuritySettings(globalSecuritySettings);
    }
  }, [globalSecuritySettings]);

  const handleUserToggle = (key: string, value: boolean) => {
    setLocalUserSettings((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleUserSave = () => {
    if (localUserSettings) {
      updateUserMutation.mutate(localUserSettings, {
        onSuccess: () => toast.success("Notification settings saved"),
        onError: (err: any) => toast.error(err.response?.data?.message || "Failed to save notifications"),
      });
    }
  };

  const handleCompanyChange = (key: string, value: string) => {
    setLocalCompanySettings((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleCompanySave = () => {
    if (localCompanySettings) {
      updateCompanyMutation.mutate(localCompanySettings, {
        onSuccess: () => toast.success("Company profile updated"),
        onError: (err: any) => toast.error(err.response?.data?.message || "Failed to update company"),
      });
    }
  };

  const handleGlobalSecurityChange = (key: string, value: any) => {
    setLocalSecuritySettings((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleGlobalSecuritySave = () => {
    if (localSecuritySettings) {
      updateGlobalSecurityMutation.mutate(localSecuritySettings);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await uploadLogoMutation.mutateAsync(file);
      if (res?.url) {
        setLocalCompanySettings((prev: any) => ({ ...prev, imageUrl: res.url }));
        toast.success("Logo uploaded. Remember to save changes.");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Logo upload failed");
    }
  };

  const handleSecurityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSecurityForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSecuritySave = () => {
    if (!securityForm.currentPassword || !securityForm.newPassword || !securityForm.confirmPassword) {
      toast.error("All password fields are required");
      return;
    }
    if (securityForm.newPassword !== securityForm.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    updateSecurityMutation.mutate({
      currentPassword: securityForm.currentPassword,
      newPassword: securityForm.newPassword,
      confirmPassword: securityForm.confirmPassword,
    }, {
      onSuccess: async (_, variables) => {
        const isPasswordChange = !!variables.newPassword;
        if (isPasswordChange) {
          toast.success("Password updated successfully. Please sign in again.");
          await new Promise(resolve => setTimeout(resolve, 1500));
          await authClient.signOut();
          window.location.href = "/signin";
        } else {
          toast.success("Profile updated successfully");
          queryClient.invalidateQueries({ queryKey: ["user-profile"] });
          queryClient.invalidateQueries({ queryKey: ["my-profile"] });
        }
      },
      onError: (err: any) => {
        const message = err.response?.data?.message || "Failed to update password";
        toast.error(Array.isArray(message) ? message[0] : message);
      }
    });
  };

  const togglePasswordVisibility = (field: keyof typeof showPassword) => {
    setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const sidebarItems = [
    ...(isAdmin ? [
      { id: "company", label: "Company Profile", icon: Building2 },
    ] : []),
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: Shield },
  ];

  const notificationSettings = [
    { title: "New Booking", description: "Get notified when a new rental is booked at your branch", key: "notifyNewBooking" },
    { title: "Overdue Return", description: "Alert when a rental vehicle is past its scheduled return time", key: "notifyOverdueReturn" },
    { title: "Low Stock Warning", description: "Get notified when parts inventory falls below minimum threshold", key: "notifyLowStock" },
    { title: "Job Assigned", description: "Notify when a service job is assigned to a technician", key: "notifyJobAssigned" },
    { title: "Job Completed", description: "Alert when a technician marks a service job as complete", key: "notifyJobCompleted" },
    { title: "Rental Status Updated", description: "Alert when a rental status is changed (Confirmed, Picked Up, etc.)", key: "notifyRentalStatusChanged" },
    { title: "Service Status Updated", description: "Alert when a service job status is changed (In Progress, Waiting Parts, etc.)", key: "notifyServiceStatusChanged" },
    { title: "Parts & Inventory Updates", description: "Notify when parts are updated or requested", key: "notifyPartsUpdates" },
    { title: "Staff Clock In/Out", description: "Notify when technicians check in or out of shifts", key: "notifyStaffClockInOut" },
    { title: "User Management", description: "Notify when users are created, updated, or deleted", key: "notifyUserManagement" },
    { title: "Part Replacement Request", description: "Notify when customers request a part replacement", key: "notifyPartReplacementRequest" },
    { title: "General System Updates", description: "Alert for general system improvements or listing changes", key: "notifyGeneralUpdates" },
  ];

  if (isUserLoading || isCompanyLoading || isSecurityLoading) return <div className="p-8">Loading settings...</div>;

  return (
    <div className="flex min-h-screen bg-white font-sans text-slate-800">
      {/* Sidebar */}
      <aside className="w-64 border-r border-gray-100 p-6 flex-shrink-0">
        <nav className="space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                  isActive
                    ? "bg-sky-50 text-sky-500"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900",
                )}
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-sky-500" : "text-gray-400")} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 max-w-5xl">
        {/* --- COMPANY PROFILE TAB --- */}
        {activeTab === "company" && isAdmin && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-xl font-bold text-gray-900">Company Profile</h1>
              <div className="flex gap-3">
                {/* <Button variant="outline" className="bg-white border-gray-200 text-gray-700 hover:bg-gray-50">Cancel</Button> */}
                <Button
                  onClick={handleCompanySave}
                  disabled={updateCompanyMutation.isPending}
                  className="bg-sky-300 hover:bg-sky-400 text-sky-900 border-none shadow-sm"
                >
                  {updateCompanyMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>

            <div className="space-y-8">
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Company Logo</Label>
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 overflow-hidden">
                    {localCompanySettings?.imageUrl ? (
                      <img src={localCompanySettings.imageUrl} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                      <Building className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="relative">
                      <input
                        type="file"
                        id="logo-upload"
                        className="hidden"
                        accept="image/*"
                        onChange={handleLogoUpload}
                      />
                      <Button
                        asChild
                        className="bg-gray-800 hover:bg-gray-900 text-white h-10 px-6 cursor-pointer"
                        disabled={uploadLogoMutation.isPending}
                      >
                        <label htmlFor="logo-upload">
                          <Upload className="w-4 h-4 mr-2" />
                          {uploadLogoMutation.isPending ? "Uploading..." : "Upload Logo"}
                        </label>
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500">Recommended: 200x200px, PNG or JPG</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6 max-w-3xl">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-gray-700">Company Name</Label>
                  <Input
                    id="name"
                    value={localCompanySettings?.name || ""}
                    onChange={(e) => handleCompanyChange("name", e.target.value)}
                    className="bg-gray-50/50 border-gray-100 h-11 text-gray-600 focus-visible:ring-sky-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address" className="text-gray-700">Address</Label>
                  <Input
                    id="address"
                    value={localCompanySettings?.address || ""}
                    onChange={(e) => handleCompanyChange("address", e.target.value)}
                    className="bg-gray-50/50 border-gray-100 h-11 text-gray-600 focus-visible:ring-sky-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-gray-700">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={localCompanySettings?.email || ""}
                    onChange={(e) => handleCompanyChange("email", e.target.value)}
                    className="bg-gray-50/50 border-gray-100 h-11 text-gray-600 focus-visible:ring-sky-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber" className="text-gray-700">Phone</Label>
                  <Input
                    id="phoneNumber"
                    type="tel"
                    value={localCompanySettings?.phoneNumber || ""}
                    onChange={(e) => handleCompanyChange("phoneNumber", e.target.value)}
                    className="bg-gray-50/50 border-gray-100 h-11 text-gray-600 focus-visible:ring-sky-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website" className="text-gray-700">Website</Label>
                  <Input
                    id="website"
                    placeholder="http://"
                    value={localCompanySettings?.website || ""}
                    onChange={(e) => handleCompanyChange("website", e.target.value)}
                    className="bg-gray-50/50 border-gray-100 h-11 text-gray-600 placeholder:text-gray-400 focus-visible:ring-sky-200"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- NOTIFICATIONS TAB --- */}
        {activeTab === "notifications" && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="space-y-1">
                <h1 className="text-xl font-bold text-gray-900">Notifications</h1>
                <p className="text-sm text-gray-500">Manage your personal alert settings</p>
              </div>
              <Button
                onClick={handleUserSave}
                disabled={updateUserMutation.isPending}
                className="bg-sky-300 hover:bg-sky-400 text-sky-900 border-none shadow-sm px-6"
              >
                {updateUserMutation.isPending ? "Saving..." : "Save Settings"}
              </Button>
            </div>

            <div className="space-y-1 divide-y divide-gray-100 max-w-4xl">
              {notificationSettings.map((item, index) => (
                <div key={index} className="flex items-center justify-between py-5">
                  <div className="space-y-1 pr-8">
                    <h3 className="text-sm font-medium text-gray-700">{item.title}</h3>
                    <p className="text-xs text-gray-400">{item.description}</p>
                  </div>
                  <Switch
                    checked={localUserSettings?.[item.key] ?? false}
                    onCheckedChange={(val) => handleUserToggle(item.key, val)}
                    className="data-[state=checked]:bg-sky-400 data-[state=unchecked]:bg-gray-300"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- SECURITY TAB --- */}
        {activeTab === "security" && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-xl font-bold text-gray-900">Security Settings</h1>
              <div className="flex gap-3">
                {securitySubTab === "password" ? (
                  <>
                    <Button variant="outline" className="bg-white border-gray-200 text-gray-700 hover:bg-gray-50">Cancel</Button>
                    <Button
                      onClick={handleSecuritySave}
                      disabled={updateSecurityMutation.isPending}
                      className="bg-sky-300 hover:bg-sky-400 text-sky-900 border-none shadow-sm"
                    >
                      {updateSecurityMutation.isPending ? "Updating..." : "Update Password"}
                    </Button>
                  </>
                ) : securitySubTab === "policy" ? (
                  <Button
                    onClick={handleGlobalSecuritySave}
                    disabled={updateGlobalSecurityMutation.isPending}
                    className="bg-sky-300 hover:bg-sky-400 text-sky-900 border-none shadow-sm"
                  >
                    {updateGlobalSecurityMutation.isPending ? "Saving..." : "Save Policy"}
                  </Button>
                ) : null}
              </div>
            </div>

            <div className="bg-gray-50 p-1 rounded-lg inline-flex items-center border border-gray-100 mb-6">
              <button
                onClick={() => setSecuritySubTab("password")}
                className={cn(
                  "px-6 py-2 rounded-md text-sm font-medium transition-all",
                  securitySubTab === "password" ? "bg-gray-800 text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
                )}
              >
                Change Password
              </button>
              {isAdmin && (
                <>
                  <button
                    onClick={() => setSecuritySubTab("policy")}
                    className={cn(
                      "px-6 py-2 rounded-md text-sm font-medium transition-all ml-1",
                      securitySubTab === "policy" ? "bg-gray-800 text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
                    )}
                  >
                    Security Policy
                  </button>
                  <button
                    onClick={() => setSecuritySubTab("logs")}
                    className={cn(
                      "px-6 py-2 rounded-md text-sm font-medium transition-all ml-1",
                      securitySubTab === "logs" ? "bg-gray-800 text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
                    )}
                  >
                    System Log
                  </button>
                </>
              )}
            </div>

            {securitySubTab === "password" && (
              <div className="space-y-8 max-w-3xl animate-in slide-in-from-left-2 duration-300">
                <div className="bg-sky-200/60 text-sky-900 px-6 py-4 rounded-lg text-sm leading-relaxed">
                  {getPasswordHelpText(globalSecuritySettings)}
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700">Current Password</Label>
                    <div className="relative">
                      <Input
                        id="currentPassword"
                        type={showPassword.current ? "text" : "password"}
                        placeholder="Enter current password"
                        value={securityForm.currentPassword}
                        onChange={handleSecurityChange}
                        className="bg-gray-50/50 border-gray-100 h-11 text-gray-600 focus-visible:ring-sky-200 pr-10"
                      />
                      <button onClick={() => togglePasswordVisibility("current")} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
                        {showPassword.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700">New Password</Label>
                    <div className="relative">
                      <Input
                        id="newPassword"
                        type={showPassword.new ? "text" : "password"}
                        placeholder="Enter new password"
                        value={securityForm.newPassword}
                        onChange={handleSecurityChange}
                        className="bg-gray-50/50 border-gray-100 h-11 text-gray-600 focus-visible:ring-sky-200 pr-10"
                      />
                      <button onClick={() => togglePasswordVisibility("new")} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
                        {showPassword.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700">Confirm New Password</Label>
                    <div className="relative">
                      <Input
                        id="confirmPassword"
                        type={showPassword.retype ? "text" : "password"}
                        placeholder="Confirm the password"
                        value={securityForm.confirmPassword}
                        onChange={handleSecurityChange}
                        className="bg-gray-50/50 border-gray-100 h-11 text-gray-600 focus-visible:ring-sky-200 pr-10"
                      />
                      <button onClick={() => togglePasswordVisibility("retype")} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
                        {showPassword.retype ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {securitySubTab === "policy" && isAdmin && (
              <div className="space-y-8 max-w-2xl animate-in slide-in-from-up-2 duration-300">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Minimum Password Length</Label>
                    <Input
                      type="number"
                      value={localSecuritySettings?.passwordMinLength || 8}
                      onChange={(e) => handleGlobalSecurityChange("passwordMinLength", parseInt(e.target.value))}
                      className="bg-gray-50/50 border-gray-100 h-11 text-gray-600 focus-visible:ring-sky-200"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Session Timeout (Minutes)</Label>
                    <Input
                      type="number"
                      value={localSecuritySettings?.sessionTimeoutMinutes || 30}
                      onChange={(e) => handleGlobalSecurityChange("sessionTimeoutMinutes", parseInt(e.target.value))}
                      className="bg-gray-50/50 border-gray-100 h-11 text-gray-600 focus-visible:ring-sky-200"
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <Label className="text-gray-700 font-medium cursor-pointer">Require Numbers</Label>
                    <Switch
                      checked={localSecuritySettings?.passwordRequireNumber || false}
                      onCheckedChange={(val) => handleGlobalSecurityChange("passwordRequireNumber", val)}
                      className="data-[state=checked]:bg-sky-400"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-gray-700 font-medium cursor-pointer">Require Special Characters</Label>
                    <Switch
                      checked={localSecuritySettings?.passwordRequireSymbol || false}
                      onCheckedChange={(val) => handleGlobalSecurityChange("passwordRequireSymbol", val)}
                      className="data-[state=checked]:bg-sky-400"
                    />
                  </div>
                  <div className="flex items-center justify-between py-2 bg-sky-50/30 p-4 rounded-xl border border-sky-100/50">
                    <div className="space-y-1">
                      <Label className="text-sky-900 font-bold text-base cursor-pointer">2FA Authentication</Label>
                      <p className="text-xs text-sky-600 font-medium">Require email OTP for all login attempts</p>
                    </div>
                    <Switch
                      checked={localSecuritySettings?.twoFactorEnabled || false}
                      onCheckedChange={(val) => handleGlobalSecurityChange("twoFactorEnabled", val)}
                      className="data-[state=checked]:bg-sky-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {securitySubTab === "logs" && isAdmin && (
              <div className="space-y-6 animate-in slide-in-from-right-2 duration-300">
                <div className="flex gap-4">
                  <Input
                    placeholder="Search logs by action, user, or details..."
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    className="max-w-md bg-gray-50/50 border-gray-100 h-10"
                  />
                </div>

                <div className="border border-gray-100 rounded-xl overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] font-bold tracking-wider">
                      <tr>
                        <th className="px-6 py-4">Timestamp</th>
                        <th className="px-6 py-4">User</th>
                        <th className="px-6 py-4">Action</th>
                        <th className="px-6 py-4">Details</th>
                        <th className="px-6 py-4">IP Address</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {isLogsLoading ? (
                        <tr><td colSpan={5} className="px-6 py-10 text-center text-gray-400">Loading logs...</td></tr>
                      ) : logs?.length === 0 ? (
                        <tr><td colSpan={5} className="px-6 py-10 text-center text-gray-400">No logs found</td></tr>
                      ) : (
                        logs?.map((log: any) => (
                          <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-6 py-4 text-gray-500 font-medium whitespace-nowrap">
                              {format(new Date(log.createdAt), "MMM d, HH:mm:ss")}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col">
                                <span className="text-gray-700 font-semibold">{log.user?.name || "System"}</span>
                                <span className="text-[10px] text-gray-400">{log.user?.email || "Anonymous"}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={cn(
                                "px-2 py-1 rounded-md text-[10px] font-bold",
                                log.action.includes("SUCCESS") ? "bg-green-50 text-green-600" :
                                  log.action.includes("FAILURE") || log.action.includes("FAILED") ? "bg-red-50 text-red-600" :
                                    "bg-sky-50 text-sky-600"
                              )}>
                                {log.action}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-gray-500 max-w-xs truncate">
                              {log.details}
                            </td>
                            <td className="px-6 py-4 text-gray-400 font-mono text-[11px]">
                              {log.ipAddress || "—"}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};