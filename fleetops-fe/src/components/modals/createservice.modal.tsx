import { useEffect, useState, useMemo } from "react";
import { ServiceAndManagementStatus, ServicePriority } from "@/services/serviceandmanagement.service";
import { useCreateService, useUpdateService } from "@/hooks/useServiceAndManagementQueries";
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
import { Textarea } from "../ui/textarea";
import { useBranches } from "@/hooks/useBranchQueries";
import { useRvListings } from "@/hooks/useRvListingQueries";
import { useTechnicians } from "@/hooks/useUserQueries";
import { useRentals } from "@/hooks/useRentalQueries";

interface AddNewServiceJobModalProps {
  triggerButton?: React.ReactNode;
  initialData?: any;
  mode?: "create" | "edit" | "view";
  disabled?: boolean;
}

const INITIAL_FORM = {
  branch: "",
  rvType: "",
  technician: "",
  rental: "",
  issueDescription: "",
  status: "pending" as ServiceAndManagementStatus,
  priority: "high" as ServicePriority,
  estimatedTime: "",
  cost: "",
};

export function AddNewServiceJobModal({
  triggerButton,
  initialData,
  mode = "create",
  disabled = false,
}: AddNewServiceJobModalProps) {
  const [open, setOpen] = useState(false);
  const isViewMode = mode === "view";
  const isEditMode = mode === "edit";

  const { data: branches = [] } = useBranches();
  const { data: rvListings = [] } = useRvListings();
  const { data: technicians = [] } = useTechnicians();
  const { data: rentals = [] } = useRentals();

  const createServiceMutation = useCreateService();
  const updateServiceMutation = useUpdateService();

  const [formData, setFormData] = useState(INITIAL_FORM);

  const isSubmitting =
    createServiceMutation.isPending || updateServiceMutation.isPending;

  const dialogTitle = useMemo(() => {
    if (isViewMode) return "View Service";
    if (isEditMode) return "Edit Service";
    return "Add New Service Job";
  }, [isEditMode, isViewMode]);

  useEffect(() => {
    const foundBranch = branches.find(
      (b: any) => b.name === initialData?.branch || b.id === initialData?.branchId
    );

    const foundRV = rvListings.find(
      (rv: any) =>
        rv.id === initialData?.rvListing?.id ||
        rv.id === initialData?.rvListingId ||
        rv.rvModel === initialData?.rvType
    );

    const foundTech = technicians.find(
      (t: any) =>
        t.id === initialData?.technician?.id ||
        t.id === initialData?.technicianId ||
        t.name === initialData?.technician
    );

    const foundRental = rentals.find(
      (r: any) =>
        r.id === initialData?.rental?.id ||
        r.id === initialData?.rentalId
    );

    if (open && initialData) {
      setFormData({
        branch: foundBranch?.id?.toString() || initialData?.branchId || "",
        rvType: foundRV?.id || initialData?.rvListing?.id || "",
        rental: foundRental?.id || initialData?.rentalId || initialData?.rental?.id || initialData?.rental || "",
        technician:
          foundTech?.id?.toString() ||
          initialData?.technician?.id ||
          initialData?.technicianId ||
          "",
        status: (() => {
          if (!initialData?.status) return "pending";
          const s = initialData.status.toLowerCase();
          if (s === "in progress") return "in_progress";
          if (s === "waiting parts") return "waiting_parts";
          return s as ServiceAndManagementStatus;
        })(),
        priority: initialData?.priority || "high",
        issueDescription: initialData?.jobDescription || "",
        estimatedTime: initialData?.estimatedHours?.toString() || "",
        cost: initialData?.cost?.toString() || "",
      });
    } else if (open && !initialData) {
      setFormData(INITIAL_FORM);
    }
  }, [open, initialData, branches, rvListings, technicians, rentals]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isViewMode) return;

    const payload = {
      branchId: formData.branch,
      rvListingId: formData.rvType,
      technicianId: formData.technician,
      rentalId: formData.rental,
      jobDescription: formData.issueDescription,
      status: formData.status,
      priority: formData.priority,
      estimatedHours: formData.estimatedTime.toString(),
      cost: formData.cost.toString(),
    };

    if (isEditMode && initialData?.id) {
      updateServiceMutation.mutate(
        { id: initialData.id, data: payload },
        {
          onSuccess: () => setOpen(false),
        }
      );
      return;
    }

    createServiceMutation.mutate(payload, {
      onSuccess: () => {
        setFormData(INITIAL_FORM);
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
          <Button disabled={disabled} className="rounded-lg w-38 text-sm  bg-rvlightblue cursor-pointer font-OutfitMedium px-16 py-6 text-slate-800 hover:bg-cyan-500">
            <BsFillPlusSquareFill />
            Add New Service
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="max-w-xl sm:max-w-2xl 2xl:max-w-4xl max-h-[90vh] overflow-y-auto scrollbar-hide rounded-3xl p-5 sm:p-7 2xl:p-10">
        <DialogHeader>
          <DialogTitle className="text-xl 2xl:text-2xl font-semibold text-rvblue">
            {/* Add New Service Job */}
            {dialogTitle}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-2 2xl:space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Branch */}
            <div className="space-y-2 w-full col-span-2">
              <Label htmlFor="branch" className="text-sm font-Outfit">
                Branch
              </Label>
              <Select
                value={formData.branch}
                disabled={isViewMode}
                onValueChange={(value) =>
                  setFormData({ ...formData, branch: value })
                }
              >
                <SelectTrigger className="w-full rounded-lg px-4 py-4 sm:py-5 2xl:h-14 bg-rv-white shadow-none">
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Rental */}
            <div className="space-y-2 w-full col-span-2">
              <Label
                htmlFor="rental"
                className="text-sm font-medium text-slate-700"
              >
                Rental
              </Label>
              <Select
                disabled={isViewMode}
                value={formData.rental}
                onValueChange={(value) =>
                  setFormData({ ...formData, rental: value })
                }
              >
                <SelectTrigger className="w-full rounded-lg px-4 py-4 sm:py-5 2xl:h-14 bg-rv-white shadow-none">
                  <SelectValue placeholder="Select Rental" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {rentals.map((rental) => {
                    // Find the matching RV name using the rvListingId from the rental
                    const matchingRV = rvListings.find((rv) => rv.id === rental.rvListingId);

                    return (
                      <SelectItem key={rental.id} value={rental.id}>
                        {rental.rentalId} {matchingRV ? `- ${matchingRV.rvModel}` : ""}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* RV Type */}
            <div className="space-y-2">
              <Label
                htmlFor="rvType"
                className="text-sm font-medium text-slate-700"
              >
                RV Type
              </Label>
              <Select
                disabled={isViewMode}
                value={formData.rvType}
                onValueChange={(value) =>
                  setFormData({ ...formData, rvType: value })
                }
              >
                <SelectTrigger className="w-full rounded-lg px-4 py-4 sm:py-5 2xl:h-14 bg-rv-white shadow-none">
                  <SelectValue placeholder="Select RV Type" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {rvListings.map((rv) => (
                    <SelectItem key={rv.id} value={rv.id}>
                      {rv.rvModel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Technician */}
            <div className="space-y-2">
              <Label
                htmlFor="technician"
                className="text-sm font-medium text-slate-700"
              >
                Technician Name
              </Label>
              <Select
                disabled={isViewMode}
                value={formData.technician}
                onValueChange={(value) =>
                  setFormData({ ...formData, technician: value })
                }
              >
                <SelectTrigger className="w-full rounded-lg px-4 py-4 sm:py-5 2xl:h-14 bg-rv-white shadow-none">
                  <SelectValue placeholder="e.g., John Doe" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {Array.isArray(technicians) &&
                    technicians.map((tech: any) => (
                      <SelectItem key={tech.id} value={tech.id}>
                        {tech.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Issue/Job Description */}
          <div className="md:col-span-2 space-y-2">
            <Label
              htmlFor="issueDescription"
              className="text-sm "
            >
              Issue / Job Description
            </Label>
            <Textarea
              id="issueDescription"
              disabled={isViewMode}
              placeholder="Describe the service issue or job requirements..."
              value={formData.issueDescription}
              onChange={(e) =>
                setFormData({ ...formData, issueDescription: e.target.value })
              }
              className="rounded-xl border-slate-200 bg-slate-50  "

              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 2xl:gap-8">
            {/* Status */}
            <div className="space-y-2">
              <Label htmlFor="status" className="text-sm">
                Status
              </Label>
              <Select
                disabled={isViewMode}
                value={formData.status}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    status: value as ServiceAndManagementStatus,
                  })
                }
              >
                <SelectTrigger className="w-full rounded-lg px-4 py-5 bg-rv-white shadow-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="waiting_parts">Waiting Parts</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Priority */}
            <div className="space-y-2">
              <Label htmlFor="priority" className="text-sm">
                Priority
              </Label>
              <Select
                value={formData.priority}
                disabled={isViewMode}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    priority: value as ServicePriority,
                  })
                }
              >
                <SelectTrigger className="w-full rounded-lg px-4 py-5 bg-rv-white shadow-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Estimated Time */}
            <div className="space-y-2">
              <Label htmlFor="estimatedTime" className="text-sm">
                Estimated Time
              </Label>
              <Input
                id="estimatedTime"
                type="number"
                step="0.5"
                min="0"
                disabled={isViewMode}
                placeholder="e.g., 4 in hours"
                value={formData.estimatedTime}
                onChange={(e) =>
                  setFormData({ ...formData, estimatedTime: e.target.value })
                }
                className="w-full rounded-lg px-4 py-4 sm:py-5 2xl:h-14 bg-rv-white shadow-none"
                required
              />
            </div>

            {/* Service Cost */}
            <div className="space-y-2">
              <Label htmlFor="cost" className="text-sm">
                Service Cost ($)
              </Label>
              <Input
                id="cost"
                type="number"
                step="0.01"
                min="0"
                disabled={isViewMode}
                placeholder="e.g., 250.00"
                value={formData.cost}
                onChange={(e) =>
                  setFormData({ ...formData, cost: e.target.value })
                }
                className="w-full rounded-lg px-4 py-4 sm:py-5 2xl:h-14 bg-rv-white shadow-none"
                required
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex w-full justify-end gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-[#F8F8F8]  border-[#d9d9d9] px-6 h-11"
            >
              {isViewMode ? "Close" : "Cancel"}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-[76%] rounded-lg bg-rv-toggle-bg px-8 font-OutfitMedium text-slate-800 hover:bg-cyan-500 h-11 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? isEditMode
                  ? "Updating..."
                  : "Creating..."
                : isEditMode
                  ? "Update Service"
                  : "Add Service Job"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
