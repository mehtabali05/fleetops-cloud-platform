import { useEffect, useState } from "react";
import toast from "react-hot-toast";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { BsFillPlusSquareFill } from "react-icons/bs";
import { useCreateCustomer, useUpdateCustomer } from "@/hooks/useCustomerQueries";

interface CustomerFormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  streetAddress: string;
  status: "active" | "inactive";
  notes: string;
  customerType: "regular" | "vip";
  password: string; // NEW
  confirmPassword: string; // NEW
}

interface AddCustomerModalProps {
  triggerButton?: React.ReactNode;
  initialData?: {
    id?: string;
    fullName?: string;
    email?: string;
    phoneNumber?: string | null;
    streetAddress?: string | null;
    status?: "active" | "inactive";
    notes?: string | null;
    customerType?: "regular" | "vip";
  };
  mode?: "create" | "edit" | "view";
  disabled?: boolean;
}

const INITIAL_FORM_DATA: CustomerFormData = {
  fullName: "",
  email: "",
  phoneNumber: "",
  streetAddress: "",
  status: "active",
  notes: "",
  customerType: "regular",
  password: "",
  confirmPassword: "",
};

export function AddCustomerModal({
  triggerButton,
  initialData,
  mode = "create",
  disabled = false,
}: AddCustomerModalProps) {
  const [open, setOpen] = useState(false);

  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();

  const isViewMode = mode === "view";
  const isEditMode = mode === "edit";
  const isSubmitting = createCustomer.isPending || updateCustomer.isPending;

  const [formData, setFormData] = useState<CustomerFormData>(INITIAL_FORM_DATA);

  useEffect(() => {
    if (open && initialData && mode !== "create") {
      setFormData({
        fullName: initialData.fullName || "",
        email: initialData.email || "",
        phoneNumber: initialData.phoneNumber || "",
        streetAddress: initialData.streetAddress || "",
        status: initialData.status || "active",
        notes: initialData.notes || "",
        customerType: initialData.customerType || "regular",
        password: "",
        confirmPassword: "",
      });
    } else if (open && !initialData) {
      setFormData(INITIAL_FORM_DATA);
    }
  }, [open, initialData]);

  const resetForm = () => {
    setFormData(INITIAL_FORM_DATA);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;

    if (!formData.fullName.trim()) {
      toast.error("Full name is required");
      return;
    }

    if (!formData.email.trim()) {
      toast.error("Email address is required");
      return;
    }

    if (!isEditMode) {
      if (!formData.password) {
        toast.error("Password is required for new customers");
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
        toast.error("New password must be at least 8 characters");
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        toast.error("New passwords do not match");
        return;
      }
    }

    const payload = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phoneNumber: formData.phoneNumber.trim(),
      streetAddress: formData.streetAddress.trim(),
      status: formData.status,
      notes: formData.notes.trim(),
      customerType: formData.customerType,
      ...(formData.password ? { password: formData.password } : {}),
    };

    if (isEditMode && initialData?.id) {
      updateCustomer.mutate(
        {
          id: initialData.id,
          payload,
        },
        {
          onSuccess: () => {
            setOpen(false);
          },
        }
      );
      return;
    }

    createCustomer.mutate(payload, {
      onSuccess: () => {
        resetForm();
        setOpen(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {triggerButton ? (
        <DialogTrigger asChild disabled={disabled}>{triggerButton}</DialogTrigger>
      ) : (
        <DialogTrigger asChild disabled={disabled}>
          <Button disabled={disabled} className="bg-[#AEE4F2] hover:bg-[#92d3e4] text-[#1E293B] py-6 px-6 rounded-lg border-none shadow-none flex gap-4">
            <BsFillPlusSquareFill className="w-4 h-4 size-10" />
            Add Customer
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="max-w-xl sm:max-w-2xl 2xl:max-w-4xl max-h-[90vh] overflow-y-auto scrollbar-hide rounded-3xl p-6 sm:p-8 2xl:p-12">
        <DialogHeader>
          <DialogTitle className="text-xl 2xl:text-2xl font-semibold text-rvblue mb-4">
            {isViewMode
              ? "Customer Details"
              : isEditMode
                ? "Edit Customer"
                : "Add New Customer"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-2">
          {/* Full Name */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-900">Full Name</Label>
            <Input
              required
              disabled={isViewMode}
              placeholder="Winnebego View24V"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="h-11 sm:h-12 2xl:h-14 bg-[#F8FAFC] border-none rounded-xl placeholder:text-slate-400"
            />
          </div>

          {/* Email & Phone - Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-900">Email Address</Label>
              <Input
                required
                disabled={isViewMode}
                type="email"
                placeholder="david.c@roamingbears.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="h-12 bg-[#F8FAFC] border-none rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-900">Phone Number</Label>
              <Input
                disabled={isViewMode}
                type="tel"
                placeholder="(555) 567-8901"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                className="h-12 bg-[#F8FAFC] border-none rounded-xl"
              />
            </div>
          </div>

          {/* Password */}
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

          {/* Address & Status - Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-900">Address</Label>
              <Input
                disabled={isViewMode}
                placeholder="Enter customer address"
                value={formData.streetAddress}
                onChange={(e) => setFormData({ ...formData, streetAddress: e.target.value })}
                className="h-12 bg-[#F8FAFC] border-none rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-900">Status</Label>
              <Select
                disabled={isViewMode}
                value={formData.status}
                onValueChange={(val: "active" | "inactive") => setFormData({ ...formData, status: val })}
              >
                <SelectTrigger className="h-11 sm:h-12 2xl:h-14 w-full bg-[#F8FAFC] border-none rounded-xl shadow-none focus:ring-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-900">
              Customer Type
            </Label>
            <Select
              disabled={isViewMode}
              value={formData.customerType}
              onValueChange={(val: "regular" | "vip") =>
                setFormData({ ...formData, customerType: val })
              }
            >
              <SelectTrigger className="py-6 w-full bg-[#F8FAFC] border-none rounded-xl shadow-none focus:ring-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="regular">Regular</SelectItem>
                <SelectItem value="vip">VIP</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Notes - Textarea */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-900">Notes</Label>
            <Textarea
              disabled={isViewMode}
              placeholder="Add any additional notes...."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="min-h-15 bg-[#F8FAFC] border-none rounded-xl resize-none placeholder:text-slate-400 focus-visible:ring-0"
            />
          </div>
          <DialogFooter className="mt-6 flex flex-row gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1 h-11 sm:h-12 2xl:h-14 rounded-xl border-slate-200 text-slate-900 font-semibold bg-white hover:bg-slate-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-2 h-11 sm:h-12 2xl:h-14 bg-rvlightblue hover:bg-[#52AEBE] text-slate-800 font-semibold rounded-xl border-none shadow-none"
            >
              {isSubmitting
                ? "Saving..."
                : isEditMode
                  ? "Update Customer"
                  : "Save Customer"}
            </Button>
          </DialogFooter>
        </form>

      </DialogContent>
    </Dialog>
  );
}