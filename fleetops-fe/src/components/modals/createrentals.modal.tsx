import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { BsFillPlusSquareFill } from "react-icons/bs";
import { useCreateRental, useUpdateRental } from "@/hooks/useRentalQueries";
import { useRvListings } from "@/hooks/useRvListingQueries";
import { useBranches } from "@/hooks/useBranchQueries";
import type { RentalStatus } from "@/services/rental.service";
import { useCustomers } from "@/hooks/useCustomerQueries";
import { authClient } from "@/lib/auth-client";

interface AddNewRentalModalProps {
  triggerButton?: React.ReactNode;
  initialData?: any;
  mode?: "create" | "edit" | "view";
  disabled?: boolean;
}

const INITIAL_DATA = {
  customerId: "",
  branchId: "",
  rvListingId: "",
  status: "active" as RentalStatus,
  startDate: "",
  returnDate: "",
  amount: "",
};

export function AddNewRentalModal({
  triggerButton,
  initialData,
  mode = "create",
  disabled = false,
}: AddNewRentalModalProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_DATA);

  const isViewMode = mode === "view";
  const isEditMode = mode === "edit";

  // Role from reactive session (adminPlugin exposes role in the session)
  const { data: sessionData } = authClient.useSession();
  const isManager = (sessionData?.user as any)?.role === "manager";

  const { mutate: createRental, isPending: isCreatingRental } = useCreateRental();
  const { mutate: updateRental, isPending: isUpdatingRental } = useUpdateRental();

  const { data: rvListings = [], isLoading: loadingRVs } = useRvListings();
  const { data: branches = [] } = useBranches();
  const { data: customers = [] } = useCustomers();

  const isSubmitting = isCreatingRental || isUpdatingRental;

  // Backend already scopes branches/customers/RVs to the manager's branch.
  // branches[0] is always the manager's own branch — no extra session call needed.
  const activeBranchId = isManager ? (branches[0]?.id ?? "") : formData.branchId;

  const filteredCustomers = useMemo(
    () => (activeBranchId ? customers.filter((c: any) => c.branchId === activeBranchId) : customers),
    [customers, activeBranchId],
  );

  const filteredRvListings = useMemo(
    () => (activeBranchId ? rvListings.filter((rv: any) => rv.branchId === activeBranchId) : rvListings),
    [rvListings, activeBranchId],
  );

  // Populate form when modal opens or when data resolves
  useEffect(() => {
    if (!open) return;

    const foundBranch = branches.find(
      (b: any) => b.id === initialData?.branchId || b.name === initialData?.branchName,
    );
    const foundRV = rvListings.find(
      (rv: any) =>
        rv.id === initialData?.rvListingId ||
        rv.rvModel === initialData?.rvType ||
        rv.name === initialData?.rvType,
    );
    const foundCustomer = customers.find((c: any) => c.id === initialData?.customerId);

    if (initialData) {
      setFormData({
        customerId: foundCustomer?.id || initialData?.customerId || "",
        branchId: isManager ? (branches[0]?.id ?? "") : foundBranch?.id || initialData?.branchId || "",
        rvListingId: foundRV?.id || initialData?.rvListingId || "",
        status: (initialData?.status || "active").toLowerCase() as RentalStatus,
        startDate: initialData?.startDate ? initialData.startDate.split("T")[0] : "",
        returnDate: initialData?.returnDate ? initialData.returnDate.split("T")[0] : "",
        amount: initialData?.amount || initialData?.totalAmount || "",
      });
    } else {
      setFormData({
        ...INITIAL_DATA,
        branchId: isManager ? (branches[0]?.id ?? "") : "",
      });
    }
  }, [open, initialData, rvListings, branches, customers, isManager]);

  // Clear customer/RV when branch changes (admin switching branches)
  useEffect(() => {
    if (!formData.branchId) return;
    if (formData.customerId && !filteredCustomers.some((c: any) => c.id === formData.customerId)) {
      setFormData((prev) => ({ ...prev, customerId: "" }));
    }
    if (formData.rvListingId && !filteredRvListings.some((rv: any) => rv.id === formData.rvListingId)) {
      setFormData((prev) => ({ ...prev, rvListingId: "" }));
    }
  }, [formData.branchId, filteredCustomers, filteredRvListings, formData.customerId, formData.rvListingId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;

    const payload = {
      customerId: formData.customerId,
      branchId: activeBranchId || formData.branchId,
      rvListingId: formData.rvListingId,
      status: formData.status,
      totalAmount: formData.amount.toString(),
      startDate: formData.startDate,
      returnDate: formData.returnDate,
    };

    if (isEditMode && initialData?.id) {
      updateRental({ id: initialData.id, payload }, { onSuccess: () => setOpen(false) });
    } else {
      createRental(payload, {
        onSuccess: () => {
          setFormData(INITIAL_DATA);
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
          <Button disabled={disabled} className="rounded-lg w-38 text-sm bg-rvlightblue cursor-pointer font-OutfitMedium px-16 py-6 text-slate-800 hover:bg-cyan-500">
            <BsFillPlusSquareFill />
            Add New Rental
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="w-[90vw]! max-w-xl sm:max-w-2xl 2xl:max-w-4xl max-h-[90vh] overflow-y-auto scrollbar-hide rounded-2xl sm:rounded-3xl p-5 sm:p-7 2xl:p-10">
        <DialogHeader className="mb-1">
          <DialogTitle className="text-lg sm:text-xl 2xl:text-2xl font-semibold text-slate-800">
            {isViewMode ? "Rental Details" : isEditMode ? "Edit Rental" : "Add New Rental"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 2xl:space-y-5">
          {/* Customer Name */}
          <div className="space-y-1.5">
            <Label className="text-sm 2xl:text-base font-medium text-slate-700">
              Customer Name <span className="text-red-500">*</span>
            </Label>
            <Select
              disabled={isViewMode}
              value={formData.customerId}
              onValueChange={(value) => setFormData({ ...formData, customerId: value })}
            >
              <SelectTrigger className="w-full h-11 sm:h-12 2xl:h-14 rounded-xl px-4 2xl:text-base bg-rv-white shadow-none cursor-pointer">
                <SelectValue placeholder="Select Customer" />
              </SelectTrigger>
              <SelectContent className="rounded-xl 2xl:text-base">
                {filteredCustomers.map((customer: any) => (
                  <SelectItem key={customer.id} value={customer.id}>
                    {customer.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Branch + RV Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 2xl:gap-5">
            <div className="space-y-1.5">
              <Label className="text-sm 2xl:text-base font-medium text-slate-700">
                Branch <span className="text-red-500">*</span>
              </Label>
              {isManager ? (
                // Manager: branch locked — backend already scoped it
                <Input
                  disabled
                  value={branches[0]?.name ?? "Loading..."}
                  className="w-full h-11 sm:h-12 2xl:h-14 rounded-xl px-4 2xl:text-base bg-rv-white shadow-none"
                />
              ) : (
                // Admin: full dropdown
                <Select
                  disabled={isViewMode}
                  value={formData.branchId}
                  onValueChange={(value) => setFormData({ ...formData, branchId: value })}
                >
                  <SelectTrigger className="w-full h-11 sm:h-12 2xl:h-14 rounded-xl px-4 2xl:text-base bg-rv-white shadow-none">
                    <SelectValue placeholder="Select Branch" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl 2xl:text-base">
                    {branches.map((b: any) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm 2xl:text-base font-medium text-slate-700">
                RV Type <span className="text-red-500">*</span>
              </Label>
              <Select
                disabled={isViewMode}
                value={formData.rvListingId}
                onValueChange={(value) => setFormData({ ...formData, rvListingId: value })}
              >
                <SelectTrigger className="w-full h-11 sm:h-12 2xl:h-14 rounded-xl px-4 2xl:text-base bg-rv-white shadow-none">
                  <SelectValue placeholder={loadingRVs ? "Loading RVs..." : "Select RV"} />
                </SelectTrigger>
                <SelectContent className="rounded-xl 2xl:text-base">
                  {filteredRvListings.map((rv) => (
                    <SelectItem key={rv.id} value={rv.id.toString()}>
                      {rv.rvModel} ({rv.category})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Status + Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 2xl:gap-5">
            <div className="space-y-1.5">
              <Label className="text-sm 2xl:text-base font-medium text-slate-700">
                Status <span className="text-red-500">*</span>
              </Label>
              <Select
                disabled={isViewMode}
                key={formData.status}
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value as RentalStatus })}
              >
                <SelectTrigger className="w-full h-11 sm:h-12 2xl:h-14 rounded-xl px-4 2xl:text-base bg-rv-white shadow-none">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl 2xl:text-base">
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="canceled">Canceled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm 2xl:text-base font-medium text-slate-700">
                Amount ($) <span className="text-red-500">*</span>
              </Label>
              <Input
                disabled={isViewMode}
                id="amount"
                type="number"
                placeholder="e.g., 1500"
                value={formData.amount}
                min={0}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full h-11 sm:h-12 2xl:h-14 rounded-xl px-4 2xl:text-base bg-rv-white shadow-none"
                required
              />
            </div>
          </div>

          {/* Start Date + Return Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 2xl:gap-5">
            <div className="space-y-1.5">
              <Label className="text-sm 2xl:text-base font-medium text-slate-700">
                Start Date <span className="text-red-500">*</span>
              </Label>
              <Input
                disabled={isViewMode}
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full h-11 sm:h-12 2xl:h-14 rounded-xl px-4 2xl:text-base bg-rv-white shadow-none"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm 2xl:text-base font-medium text-slate-700">
                Return Date <span className="text-red-500">*</span>
              </Label>
              <Input
                disabled={isViewMode}
                id="returnDate"
                type="date"
                value={formData.returnDate}
                onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
                className="w-full h-11 sm:h-12 2xl:h-14 rounded-xl px-4 2xl:text-base bg-rv-white shadow-none"
                required
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1 h-11 sm:h-12 2xl:h-14 rounded-xl border-slate-200 text-slate-700 2xl:text-base font-semibold"
            >
              Cancel
            </Button>
            {!isViewMode && (
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-[3] h-11 sm:h-12 2xl:h-14 rounded-xl bg-rvlightblue hover:bg-[#52AEBE] font-semibold text-slate-800 2xl:text-base disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : isEditMode ? "Update Rental" : "Add New Rental"}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
