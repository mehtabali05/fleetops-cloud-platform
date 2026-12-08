import { useEffect, useState } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { BsFillPlusSquareFill } from "react-icons/bs";
import { TechnicianSkillCategory, TechnicianStatus } from "@/services/technician.service";
import { useCreateTechnician, useUpdateTechnician } from "@/hooks/useTechnicianQueries";
import toast from "react-hot-toast";

interface AddNewTechnicianModalProps {
    triggerButton?: React.ReactNode;
    initialData?: any;
    mode?: "create" | "view" | "edit";
    disabled?: boolean;
}

const INITIAL_DATA = {
    name: "",
    email: "",
    phoneNumber: "",
    skillCategory: "general_repair" as TechnicianSkillCategory,
    status: "active" as TechnicianStatus,
    password: "",
    confirmPassword: "",
};

export function AddTechnicianModal({
    triggerButton,
    initialData,
    mode = "create",
    disabled = false,
}: AddNewTechnicianModalProps) {
    const [open, setOpen] = useState(false);

    const isViewMode = mode === "view";
    const isEditMode = mode === "edit";

    const { mutate: createTechnician, isPending: isCreating } = useCreateTechnician();
    const { mutate: updateTechnician, isPending: isUpdating } = useUpdateTechnician();

    const [formData, setFormData] = useState(INITIAL_DATA);

    useEffect(() => {
        if (open && initialData && mode !== "create") {
            setFormData({
                name: initialData.name || "",
                email: initialData.email || "",
                phoneNumber: initialData.phoneNumber || "",
                skillCategory:
                    initialData.skillCategory || TechnicianSkillCategory.GENERAL_REPAIR,
                status: initialData.status || TechnicianStatus.ACTIVE,
                password: "",
                confirmPassword: "",
            });
        } else if (open && !initialData) {
            setFormData(INITIAL_DATA);
        }
    }, [open, initialData]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isViewMode) return;

        if (!isEditMode && !formData.password) {
            toast.error("Password is required");
            return;
        }

        if (formData.password && formData.password.length < 8) {
            return;
        }

        if (formData.password && formData.password !== formData.confirmPassword) {
            return;
        }

        const payload = {
            name: formData.name,
            email: formData.email,
            phoneNumber: formData.phoneNumber,
            skillCategory: formData.skillCategory,
            status: formData.status,
            ...(formData.password ? { password: formData.password } : {}),
        };

        if (isEditMode && initialData?.id) {
            updateTechnician(
                { id: initialData.id, data: payload },
                {
                    onSuccess: () => setOpen(false),
                }
            );
        } else {
            createTechnician(payload, {
                onSuccess: () => {
                    setFormData(INITIAL_DATA);
                    setOpen(false);
                },
            });
        }
    };

    const isLoading = isCreating || isUpdating;
    const isDisabled = isViewMode || isLoading;
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {triggerButton ? (
                <DialogTrigger asChild disabled={disabled}>{triggerButton}</DialogTrigger>
            ) : (
                <DialogTrigger asChild disabled={disabled}>
                    <Button disabled={disabled} className="rounded-lg w-44 text-sm bg-rvlightblue cursor-pointer font-OutfitMedium px-6 py-6 text-slate-800 hover:bg-cyan-500">
                        <BsFillPlusSquareFill />
                        Add Technician
                    </Button>
                </DialogTrigger>
            )}

            <DialogContent className="max-w-xl sm:max-w-2xl 2xl:max-w-4xl max-h-[90vh] overflow-y-auto scrollbar-hide rounded-3xl p-6 sm:p-8 2xl:p-12">
                <DialogHeader>
                    <DialogTitle className="text-xl 2xl:text-2xl font-semibold text-rvblue mb-4">
                        {isViewMode
                            ? "Technician Details"
                            : isEditMode
                                ? "Edit Technician"
                                : "Add New Technician"}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Full Name - Single Column */}
                    <div className="space-y-2">
                        <Label htmlFor="name" className="text-sm font-semibold text-slate-900">Full Name</Label>
                        <Input
                            id="name"
                            placeholder="Winnebego View24V"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="h-11 sm:h-12 2xl:h-14 bg-[#F8FAFC] border-none rounded-xl placeholder:text-slate-400"
                            required
                            disabled={isDisabled}
                        />
                    </div>

                    {/* Email & Phone - Two Columns */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-sm font-semibold text-slate-900">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="david.c@roamingbears.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="h-12 bg-[#F8FAFC] border-none rounded-xl"
                                required
                                disabled={isDisabled}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-sm font-semibold text-slate-900">Phone Number</Label>
                            <Input
                                type="tel"
                                placeholder="(555) 567-8901"
                                value={formData.phoneNumber}
                                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                                className="h-12 bg-[#F8FAFC] border-none rounded-xl"
                            />
                        </div>
                    </div>

                    {/* Password - Two Columns */}
                    {!isViewMode && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold text-slate-900">
                                    {isEditMode ? "New Password (optional)" : "Password"}
                                </Label>
                                <Input
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="Enter password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="h-12 bg-[#F8FAFC] border-none rounded-xl"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold text-slate-900">
                                    Confirm Password
                                </Label>
                                <Input
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="Confirm password"
                                    value={formData.confirmPassword}
                                    onChange={(e) =>
                                        setFormData({ ...formData, confirmPassword: e.target.value })
                                    }
                                    className="h-12 bg-[#F8FAFC] border-none rounded-xl"
                                />
                            </div>
                        </div>
                    )}

                    {/* Category & Status - Two Columns */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-sm font-semibold text-slate-900">Skill Category</Label>
                            <Select
                                value={formData.skillCategory}
                                onValueChange={(val) => setFormData({ ...formData, skillCategory: val as TechnicianSkillCategory })}
                                disabled={isDisabled}
                            >
                                <SelectTrigger className="h-11 sm:h-12 2xl:h-14 bg-[#F8FAFC] border-none rounded-xl shadow-none">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="general_repair">General Repair</SelectItem>
                                    <SelectItem value="electrical">Electrical</SelectItem>
                                    <SelectItem value="plumbing">Plumbing</SelectItem>
                                    <SelectItem value="inspection">Inspection</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-sm font-semibold text-slate-900">Status</Label>
                            <Select
                                disabled={isDisabled}
                                value={formData.status}
                                onValueChange={(val) => setFormData({ ...formData, status: val as TechnicianStatus })}
                            >
                                <SelectTrigger className="h-11 sm:h-12 2xl:h-14 bg-[#F8FAFC] border-none rounded-xl shadow-none">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Info Box */}
                    <div className="bg-[#F8FAFC] p-5 rounded-2xl">
                        <p className="text-sm text-slate-400 leading-relaxed">
                            The new technician will be added to your branch with default performance stats.
                        </p>
                    </div>
                    <DialogFooter className="mt-6 flex flex-row gap-4">
                        <Button
                            type="button"
                            variant="outline"
                            className="flex-1 h-11 sm:h-12 2xl:h-14 rounded-xl border-slate-200 text-slate-900 font-semibold"
                            onClick={() => setOpen(false)}
                        >
                            Cancel
                        </Button>
                        {!isViewMode && (
                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="flex-2 h-11 sm:h-12 2xl:h-14 bg-rvlightblue hover:bg-[#52AEBE] text-slate-800 font-semibold rounded-xl border-none shadow-none"
                            >
                                {isEditMode
                                    ? isLoading
                                        ? "Updating..."
                                        : "Update Technician"
                                    : isLoading
                                        ? "Saving..."
                                        : "Add Technician"}
                            </Button>
                        )}
                    </DialogFooter>
                </form>

            </DialogContent>
        </Dialog>
    );
}