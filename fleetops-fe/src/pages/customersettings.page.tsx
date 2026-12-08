import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import {
    User,
    Shield,
    Bell,
    MapPin,
    Eye,
    EyeOff,
    Camera,
} from "lucide-react";
import { getPasswordHelpText } from "@/utils/security.utils";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
    useMyCustomerProfile,
    useUpdateMyCustomerProfile,
    useUploadCustomerImage,
} from "@/hooks/useCustomerQueries";
import { useSecuritySettings } from "@/hooks/useSecurityQueries";

/* --- Sub-Components --- */

const SidebarItem = ({
    icon: Icon,
    label,
    isActive,
    onClick
}: {
    icon: any,
    label: string,
    isActive: boolean,
    onClick: () => void
}) => (
    <button
        onClick={onClick}
        className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-semibold text-sm cursor-pointer",
            isActive
                ? "bg-[#AEE4F2]/30 text-[#0E7490]"
                : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
        )}
    >
        <Icon className={cn("size-5 cursor-pointer", isActive ? "text-[#0E7490]" : "text-slate-400")} />
        {label}
    </button>
);


const PasswordField = ({ label, placeholder, value, onChange }: { label: string, placeholder: string, value: string, onChange: (val: string) => void }) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="space-y-2">
            <Label className="text-sm font-bold text-slate-700">{label}</Label>
            <div className="relative">
                <Input
                    type={showPassword ? "text" : "password"}
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="h-14 bg-[#F8FAFC] border-none rounded-2xl placeholder:text-slate-400 px-6 font-medium pr-12"
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                >
                    {showPassword ? <EyeOff className="size-5 cursor-pointer" /> : <Eye className="size-5 cursor-pointer" />}
                </button>
            </div>
        </div>
    );
};

const NotificationRow = ({
    title,
    description,
    checked,
    onChange
}: {
    title: string;
    description: string;
    checked: boolean;
    onChange: (val: boolean) => void;
}) => (
    <div className="flex items-center justify-between py-6 border-b border-slate-50 last:border-0">
        <div className="space-y-1">
            <h4 className="text-base font-bold text-slate-700">{title}</h4>
            <p className="text-sm text-slate-400 font-medium">{description}</p>
        </div>
        <Switch
            checked={checked}
            onCheckedChange={onChange}
            className="data-[state=checked]:bg-[#AEE4F2] data-[state=unchecked]:bg-slate-300 border-none h-6 w-11 cursor-pointer"
        />
    </div>
);

/* --- Main Page Component --- */

export const CustomerSettingsPage = () => {
    const [activeTab, setActiveTab] = useState("Profile");
    const { data: profile } = useMyCustomerProfile();
    const updateSettings = useUpdateMyCustomerProfile();
    const uploadImage = useUploadCustomerImage();
    const { data: securitySettings, isLoading: isSecurityLoading } = useSecuritySettings();
    // const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    // const [showNewPassword, setShowNewPassword] = useState(false);
    // const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const lastProfileIdRef = useRef<string | null>(null);

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phoneNumber: "",
        streetAddress: "",
        city: "",
        state: "",
        zipCode: "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
        profileImage: "",
        notifyEmail: true,
        notifySms: true,
        notifyRentals: true,
        notifyServices: true,
        notifyPayments: true,
        notifyPartReplacementRequest: true,
        notifyMarketing: false,
    });

    useEffect(() => {
        if (!profile) return;
        if (profile.id === lastProfileIdRef.current) return;
        lastProfileIdRef.current = profile.id;
        setFormData((prev) => ({
            ...prev,
            fullName: profile.fullName || "",
            email: profile.email || "",
            phoneNumber: profile.phoneNumber || "",
            streetAddress: profile.streetAddress || "",
            city: profile.city || "",
            state: profile.state || "",
            zipCode: profile.zipCode || "",
            profileImage: profile.profileImage || "",
            notifyEmail: profile.notifyEmail ?? true,
            notifySms: profile.notifySms ?? true,
            notifyRentals: profile.notifyRentals ?? true,
            notifyServices: profile.notifyServices ?? true,
            notifyPayments: profile.notifyPayments ?? true,
            notifyPartReplacementRequest: profile.notifyPartReplacementRequest ?? true,
            notifyMarketing: profile.notifyMarketing ?? false,
        }));
    }, [profile]);

    const handleSubmit = () => {
        if (formData.newPassword) {
            if (formData.newPassword !== formData.confirmPassword) {
                toast.error("New passwords do not match.");
                return;
            }
            if (!formData.currentPassword) {
                toast.error("Current password is required to set a new password.");
                return;
            }
        }

        const payload: any = {
            fullName: formData.fullName.trim(),
            currentPassword: formData.currentPassword || undefined,
            newPassword: formData.newPassword || undefined,
            streetAddress: formData.streetAddress || undefined,
            city: formData.city || undefined,
            state: formData.state || undefined,
            zipCode: formData.zipCode || undefined,
            phoneNumber: formData.phoneNumber || undefined,
            profileImage: formData.profileImage || undefined,
            notifyEmail: formData.notifyEmail,
            notifySms: formData.notifySms,
            notifyRentals: formData.notifyRentals,
            notifyServices: formData.notifyServices,
            notifyPayments: formData.notifyPayments,
            notifyPartReplacementRequest: formData.notifyPartReplacementRequest,
            notifyMarketing: formData.notifyMarketing,
        };

        updateSettings.mutate(payload,
            {
                onSuccess: async (_, variables) => {
                    const isPasswordChange = !!variables.newPassword;
                    setFormData(prev => ({
                        ...prev,
                        currentPassword: "",
                        newPassword: "",
                        confirmPassword: "",
                        profileImage: ""
                    }));
                    
                    if (isPasswordChange) {
                        toast.success("Password updated successfully. Please sign in again.");
                        await new Promise(resolve => setTimeout(resolve, 1500));
                        await authClient.signOut();
                        window.location.href = "/signin";
                    } else {
                        toast.success("Settings updated successfully!");
                    }
                }
            }
        );
    };

    return (
        <div className="flex bg-white rounded-2xl min-h-screen px-6 py-6 gap-10">

            {/* LEFT SIDEBAR NAVIGATION */}
            <div className="w-64 space-y-2">
                <SidebarItem
                    icon={User}
                    label="Profile"
                    isActive={activeTab === "Profile"}
                    onClick={() => setActiveTab("Profile")}
                />
                <SidebarItem
                    icon={Shield}
                    label="Security"
                    isActive={activeTab === "Security"}
                    onClick={() => setActiveTab("Security")}
                />
                <SidebarItem
                    icon={Bell}
                    label="Notifications"
                    isActive={activeTab === "Notifications"}
                    onClick={() => setActiveTab("Notifications")}
                />
            </div>

            {/* <div className="h-screen w-4 bg-slate-100 " /> */}

            {/* MAIN CONTENT AREA */}
            <div className="flex-1">


                {activeTab === "Profile" && (

                    <>
                        {/* Header Section */}
                        <div className="flex justify-between items-start mb-10">
                            <div className="space-y-1">
                                <h2 className="text-xl font-bold text-slate-800">Profile Photo</h2>
                            </div>
                            <div className="flex gap-3">
                                {/* <Button variant="outline" className="rounded-xl px-8 h-12 border-slate-200 text-slate-600 font-bold hover:bg-slate-50">
                                    Cancel
                                </Button> */}
                                <Button
                                    onClick={handleSubmit}
                                    disabled={updateSettings.isPending || uploadImage.isPending}
                                    className="bg-[#AEE4F2] hover:bg-[#92d3e4] text-[#1E3A5F] font-bold px-8 h-12 rounded-xl border-none shadow-none cursor-pointer"
                                >
                                    {updateSettings.isPending ? "Saving..." : "Save Changes"}
                                </Button>
                            </div>
                        </div>

                        {/* Profile Photo Section */}
                        <div className="flex items-center gap-8 mb-12">
                            <div className="relative">
                                <div className="size-28 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center p-1">
                                    <div className="size-full bg-[#E2E8F0] object-cover rounded-full flex items-center justify-center overflow-hidden">
                                        {formData.profileImage || profile?.profileImage ? (
                                            <img src={formData.profileImage || profile?.profileImage || ""} alt="Profile" className="size-full object-cover" />
                                        ) : (
                                            <User className="size-14 text-slate-400 mt-4" />
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div className="relative inline-block">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                uploadImage.mutate(file, {
                                                    onSuccess: (data) => {
                                                        setFormData(prev => ({ ...prev, profileImage: data.url }));
                                                    }
                                                });
                                            }
                                        }}
                                        disabled={uploadImage.isPending || updateSettings.isPending}
                                    />
                                    <Button disabled={uploadImage.isPending || updateSettings.isPending} className="bg-[#2D3339] hover:bg-[#1e2327] text-white rounded-xl px-6 h-11 flex gap-2 font-bold pointer-events-none">
                                        <Camera className="size-4" />
                                        {uploadImage.isPending ? "Uploading..." : "Upload Photo"}
                                    </Button>
                                </div>
                                <p className="text-[12px] text-slate-400 font-medium tracking-wide">
                                    JPG, PNG or GIF. Max size 2MB.
                                </p>
                            </div>
                        </div>

                        {/* Personal Information Form */}
                        <div className="space-y-10">
                            <div className="space-y-6">
                                <h3 className="text-lg font-bold text-slate-800">Personal Information</h3>

                                <div className="grid grid-cols-2 gap-x-6 gap-y-6">
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="fullName"
                                            className="text-sm font-bold text-slate-700">Full Name</Label>
                                        <Input
                                            id="fullName"
                                            value={formData.fullName}
                                            onChange={(e) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    fullName: e.target.value,
                                                }))
                                            }
                                            placeholder="Enter full name" className="h-14 bg-[#F8FAFC] border-none rounded-2xl placeholder:text-slate-300 px-6 font-medium" />
                                    </div>
                                    {/* <div className="space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">Last Name</Label>
                                        <Input placeholder="Enter last name" className="h-14 bg-[#F8FAFC] border-none rounded-2xl placeholder:text-slate-300 px-6 font-medium" />
                                    </div> */}
                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">Email</Label>
                                        <Input
                                            value={formData.email} readOnly
                                            placeholder="Enter your email address" className="h-14 bg-[#F8FAFC] border-none rounded-2xl placeholder:text-slate-300 px-6 font-medium"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">Phone</Label>
                                        <Input
                                            value={formData.phoneNumber}
                                            onChange={(e) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    phoneNumber: e.target.value,
                                                }))
                                            }
                                            placeholder="Enter phone number" className="h-14 bg-[#F8FAFC] border-none rounded-2xl placeholder:text-slate-300 px-6 font-medium"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Divider */}
                            <div className="h-px bg-slate-100 w-full" />

                            {/* Address Section */}
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-slate-700">Street Address</Label>
                                    <div className="relative">
                                        <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 size-5 text-slate-400 cursor-pointer" />
                                        <Input
                                            value={formData.streetAddress}
                                            onChange={(e) => {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    streetAddress: e.target.value,
                                                }))
                                            }}
                                            placeholder="Enter you address" className="h-14 bg-[#F8FAFC] border-none rounded-2xl pl-14 placeholder:text-slate-300 font-medium" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-12 gap-6">
                                    <div className="col-span-5 space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">City</Label>
                                        <Input
                                            value={formData.city}
                                            onChange={(e) => {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    city: e.target.value,
                                                }))
                                            }}
                                            placeholder="Your city name" className="h-14 bg-[#F8FAFC] border-none rounded-2xl placeholder:text-slate-300 px-6 font-medium" />
                                    </div>
                                    <div className="col-span-4 space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">State</Label>
                                        <Input
                                            value={formData.state}
                                            onChange={(e) => {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    state: e.target.value,
                                                }))
                                            }}
                                            placeholder="State name" className="h-14 bg-[#F8FAFC] border-none rounded-2xl placeholder:text-slate-300 px-6 font-medium" />
                                    </div>
                                    <div className="col-span-3 space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">ZIP Code</Label>
                                        <Input
                                            value={formData.zipCode}
                                            onChange={(e) => {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    zipCode: e.target.value,
                                                }))
                                            }}
                                            placeholder="Enter zip code" className="h-14 bg-[#F8FAFC] border-none rounded-2xl placeholder:text-slate-300 px-6 font-medium" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}


                {activeTab === "Security" && (
                    <div className="space-y-12 animate-in fade-in duration-300">

                        {/* Header Section */}
                        <div className="flex justify-between items-start gap-6">
                            {/* Info Box */}
                            <div className="bg-[#AEE4F2] p-6 rounded-2xl max-w-xl">
                                <p className="text-sm font-medium text-[#1E3A5F] leading-relaxed">
                                    {isSecurityLoading ? "Loading policy..." : getPasswordHelpText(securitySettings)}
                                </p>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                {/* <Button variant="outline" className="rounded-xl px-8 h-12 border-slate-200 text-slate-600 font-bold hover:bg-slate-50">
                                    Cancel
                                </Button> */}
                                <Button
                                    onClick={handleSubmit}
                                    disabled={updateSettings.isPending}
                                    className="bg-[#AEE4F2] hover:bg-[#92d3e4] text-[#1E3A5F] font-bold px-8 h-12 rounded-xl border-none shadow-none cursor-pointer"
                                >
                                    {updateSettings.isPending ? "Saving..." : "Save Changes"}
                                </Button>
                            </div>
                        </div>

                        {/* Password Forms */}
                        <div className="space-y-8 max-w-4xl">
                            <PasswordField
                                label="Current Password"
                                placeholder="Enter current password"
                                value={formData.currentPassword}
                                onChange={(val) => setFormData(p => ({ ...p, currentPassword: val }))}
                            />

                            <div className="space-y-8 pt-2">
                                <PasswordField
                                    label="New Password"
                                    placeholder="Enter new password"
                                    value={formData.newPassword}
                                    onChange={(val) => setFormData(p => ({ ...p, newPassword: val }))}
                                />
                                <PasswordField
                                    label="Re-type Password"
                                    placeholder="Re-type the password"
                                    value={formData.confirmPassword}
                                    onChange={(val) => setFormData(p => ({ ...p, confirmPassword: val }))}
                                />
                            </div>
                        </div>

                    </div>
                )}

                {activeTab === "Notifications" && (
                    <div className="space-y-10 animate-in fade-in duration-300">

                        {/* Header Section */}
                        <div className="flex justify-between items-start">
                            <div className="space-y-1">
                                <h2 className="text-xl font-bold text-slate-800">Notifications</h2>
                                <p className="text-sm text-slate-500 font-medium">
                                    Manage your personal alert settings for branch activities
                                </p>
                            </div>

                            <div className="flex gap-3">
                                {/* <Button variant="outline" className="rounded-xl px-8 h-12 border-slate-200 text-slate-600 font-bold hover:bg-slate-50">
                                    Cancel
                                </Button> */}
                                <Button
                                    onClick={handleSubmit}
                                    disabled={updateSettings.isPending}
                                    className="bg-[#AEE4F2] cursor-pointer hover:bg-[#92d3e4] text-[#1E3A5F] font-bold px-8 h-12 rounded-xl border-none shadow-none"
                                >
                                    {updateSettings.isPending ? "Saving..." : "Save Changes"}
                                </Button>
                            </div>
                        </div>

                        {/* Notification Settings List */}
                        <div className="space-y-2">
                            <NotificationRow
                                title="Email Notifications"
                                description="Receive notifications via email"
                                checked={formData.notifyEmail}
                                onChange={(val) => setFormData(p => ({ ...p, notifyEmail: val }))}
                            />
                            <NotificationRow
                                title="SMS Notifications"
                                description="Receive notifications via text message"
                                checked={formData.notifySms}
                                onChange={(val) => setFormData(p => ({ ...p, notifySms: val }))}
                            />
                            <NotificationRow
                                title="Rental Updates"
                                description="Updates about your rental bookings"
                                checked={formData.notifyRentals}
                                onChange={(val) => setFormData(p => ({ ...p, notifyRentals: val }))}
                            />
                            <NotificationRow
                                title="Service Updates"
                                description="Updates about service orders"
                                checked={formData.notifyServices}
                                onChange={(val) => setFormData(p => ({ ...p, notifyServices: val }))}
                            />
                            {/* <NotificationRow
                                title="Payment Reminders"
                                description="Reminders for upcoming payments"
                                checked={formData.notifyPayments}
                                onChange={(val) => setFormData(p => ({ ...p, notifyPayments: val }))}
                            /> */}
                            <NotificationRow
                                title="Part Replacement Request"
                                description="Updates about your requested part replacements"
                                checked={formData.notifyPartReplacementRequest || false}
                                onChange={(val) => setFormData(p => ({ ...p, notifyPartReplacementRequest: val }))}
                            />
                            {/* <NotificationRow
                                title="Marketing Emails"
                                description="Promotional offers and updates"
                                checked={formData.notifyMarketing}
                                onChange={(val) => setFormData(p => ({ ...p, notifyMarketing: val }))}
                            /> */}
                        </div>

                    </div>
                )}


            </div>
        </div >
    );
};

export default CustomerSettingsPage;