import { useEffect, useMemo, useState } from "react";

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
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { BsFillPlusSquareFill } from "react-icons/bs";
import type {User, UserRole } from "@/services/user.service";
import { useCreateUser, useUpdateUser } from "@/hooks/useUserQueries";
import { useBranches } from "@/hooks/useBranchQueries";
import toast from "react-hot-toast";

interface AddUserModalProps {
  triggerButton?: React.ReactNode;
  initialData?: User;
  mode?: "create" | "edit" | "view";
  disabled?: boolean;
}

// interface AddUserModalProps {
//   onSubmit?: (userData: CreateUserPayload) => void;
//   branches?: BranchOption[];
//   isSubmitting?: boolean;
//   triggerButton?: React.ReactNode;
//   initialData?: User;
//   mode?: "create" | "edit" | "view";
// }
 
// type FormState = {
//   fullName: string;
//   email: string;
//   phone: string;
//   role: UserRole;
//   branchId: string;
//   password: string;
//   confirmPassword: string;
//   isActive: boolean;
// };


const INITIAL_FORM = {
  fullName: "",
  email: "",
  phone: "",
  role: "manager" as UserRole,
  branchId: "",
  password: "",
  confirmPassword: "",
  isActive: true,
};

export function AddUserModal({ 
  triggerButton,
  initialData,
  mode = "create",
  disabled = false,
 }: AddUserModalProps) {
  const [open, setOpen] = useState(false);
  const isViewMode = mode === "view";
  const isEditMode = mode === "edit";

  const { mutate: createUser, isPending: isCreating } = useCreateUser();
  const { mutate: updateUser, isPending: isUpdating } = useUpdateUser();
  const { data: branches = [] } = useBranches();

    const [formData, setFormData] = useState(INITIAL_FORM);

  const isSubmitting = isCreating || isUpdating;

  const roles = useMemo(
    () => [
      { label: "Manager", value: "manager" as const },
      { label: "Technician", value: "technician" as const },
    ],
    [],
  );

 // ✅ FIXED: remove `branches` dependency and force clean reset
useEffect(() => {
if (open && initialData) {
  setFormData({
    ...formData,
    fullName: initialData.fullName ?? "",
    email: initialData.email ?? "",
    phone: initialData.phone ?? "",
    role: initialData.role ?? "manager",
    branchId: initialData.branchId ?? "",
    
    // 🔥 FORCE RESET PASSWORD EVERY TIME
    password: "",
    confirmPassword: "",
    
    isActive: initialData.status === "active",
  });
}else if (open && !initialData) {
  setFormData(INITIAL_FORM); 
}
}, [open, mode, initialData]); // ✅ CLEAN DEPENDENCIES ONLY

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isViewMode) return;

    if (!formData.fullName.trim()) {
      toast.error("Full name is required");
      return;
    }

    if (!formData.email.trim()) {
      toast.error("Email is required");
      return;
    }

    if (!isEditMode) {
      if (!formData.password) {
        toast.error("Password is required");
        return;
      }

      if (formData.password.length < 8) {
        toast.error("Password must be at least 8 characters");
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }
    }

    if (isEditMode && formData.password) {
      if (formData.password.length < 8) {
        toast.error("Password must be at least 8 characters");
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }
    }

    const payload = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      role: formData.role.toLocaleLowerCase() as UserRole,
      branchId: formData.branchId,
      isActive: formData.isActive,
      ...(formData.password && { password: formData.password }),
    };

    if (isEditMode && initialData?.id) {
      updateUser(
        { id: initialData.id, payload },
        {
          onSuccess: () => setOpen(false),
        }
      );
    }else {
      createUser(payload as any, {
        onSuccess: () => {
          setFormData(INITIAL_FORM);
          setOpen(false);
        },
      });
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
            {triggerButton ? (
              <DialogTrigger asChild disabled={disabled}>{triggerButton}</DialogTrigger>
            ) : (
              <DialogTrigger asChild disabled={disabled}>
                <Button disabled={disabled} className="rounded-lg w-38 text-sm  bg-rvlightblue cursor-pointer font-OutfitMedium px-16 py-6 text-slate-800 hover:bg-cyan-500">
                  <BsFillPlusSquareFill />
                  Add New User
                </Button>
              </DialogTrigger>
            )}

      <DialogContent className="max-w-xl sm:max-w-2xl 2xl:max-w-4xl  max-h-[90vh] overflow-y-auto scrollbar-hide rounded-3xl p-0">
        <div className="p-6 pb-0">
          <DialogHeader>
            <div className="flex items-center justify-between mb-2">
              <DialogTitle className="text-xl 2xl:text-2xl font-semibold text-rvblue">
                {isViewMode ? "View User" : isEditMode ? "Edit User" : "Add new User"}
              </DialogTitle>

            </div>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div className="space-y-2">
              <Label
                htmlFor="fullName"
                className="text-sm font-semibold text-slate-700"
              >
                Full Name
              </Label>
              <Input
                id="fullName"
                placeholder="Enter full name"
                value={formData.fullName}
                disabled={isViewMode}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                className="h-12 rounded-lg border-slate-200  focus:ring-blue-500 focus:border-blue-500 text-lg placeholder-slate-400"
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="text-sm font-semibold text-slate-700"
              >
                Email address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter email address"
                value={formData.email}
                disabled={isViewMode}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="h-12 rounded-lg border-slate-200  focus:ring-blue-500 focus:border-blue-500 text-lg placeholder-slate-400"
              />
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label
                htmlFor="phone"
                className="text-sm font-semibold text-slate-700"
              >
                Phone
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="Enter phone number"
                value={formData.phone}
                disabled={isViewMode}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="h-12 rounded-lg border-slate-200  focus:ring-blue-500 focus:border-blue-500 text-lg placeholder-slate-400"
              />
            </div>

            {/* Role */}
            <div className="space-y-2">
              <Label
                htmlFor="role"
                className="text-sm font-semibold text-slate-700"
              >
                Role
              </Label>
              <Select
                value={formData.role}
                disabled={isViewMode}
                onValueChange={(value) =>
                  setFormData({ ...formData, role: value as UserRole})
                }
              >
                <SelectTrigger className="h-12 w-full rounded-lg border-slate-200  focus:ring-blue-500">
                  <SelectValue placeholder="Select Role"/>
                </SelectTrigger>
                <SelectContent className="rounded-lg">
                  {roles.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      {role.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

          {/* Branch */}
                      <div className="space-y-2">
                         <Label
                           htmlFor="branch"
                           className="text-sm font-medium text-slate-700"
                         >
                           Branch
                         </Label>
                         <Select
                           value={formData.branchId || ""}
                           disabled={isViewMode}
                           onValueChange={(value) =>
                             setFormData({ ...formData, branchId: value })
                           }
                         >
                           <SelectTrigger className="w-full rounded-lg px-4 py-5  bg-rv-white shadow-none">
                             <SelectValue placeholder="Select Branch" />
                           </SelectTrigger>
                           <SelectContent className="rounded-xl">
                               {branches.map((branch) => (
                                 <SelectItem key={branch.id} value={branch.id}>
                                   {branch.name}
                                 </SelectItem>
                               ))}
                           </SelectContent>
                         </Select>
                      </div> 

          {!isViewMode && <>
            {/* Password */}
            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="text-sm font-semibold text-slate-700"
              >
               {isEditMode ? "New Password (optional)" : "Password"}
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="h-12 rounded-lg border-slate-200  focus:ring-blue-500 focus:border-blue-500 text-lg placeholder-slate-400"
              />
            </div>
 
            {/* Confirm Password */}
            <div className="space-y-2">
              <Label
                htmlFor="confirmPassword"
                className="text-sm font-semibold text-slate-700"
              >
                Confirm Password
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm password"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                className="h-12 rounded-lg border-slate-200  focus:ring-blue-500 focus:border-blue-500 text-lg placeholder-slate-400"
              />
            </div>
          </>}

            {/* Active Status */}
            <div className="flex items-center space-x-2">
              <div className="flex items-center justify-between bg-[#FBFBFC] p-4 w-full rounded-xl border border-slate-100">
                <div>
                  <Label
                    htmlFor="isActive"
                    className="text-base font-semibold text-slate-900 cursor-pointer"
                  >
                    Status
                  </Label>
                  <p className="text-sm text-slate-500">
                    User account is currently active
                  </p>
                </div>

                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  disabled={isViewMode}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, isActive: checked })
                  }
                  className="data-[state=checked]:bg-rv-toggle-bg **:data-[slot=switch-thumb]:bg-rv-switch-thumb"
                />
              </div>
            </div>

            <DialogFooter className="p-6 pt-0 bg-slate-50/50 rounded-b-3xl">
              <div className="flex w-full gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="h-12 bg-[#F8F8F8] rounded-lg border border-[#d9d9d9] -50 text-slate-700"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-12 w-[80%] bg-rvlightblue hover:bg-rv-sidebar-darkblue text-[#0B4050] font-OutfitMedium rounded-lg  transition-all duration-200"
                >
                  {isSubmitting
                      ? isEditMode
                        ? "Updating..."
                        : "Creating..."
                      : isEditMode
                      ? "Update User"
                      : "Add User"}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </div>

      </DialogContent>
    </Dialog>
  );
}