import { useEffect, useMemo, useState } from "react";
import {
  useCreatePartRequest,
  useUpdateMyPartRequest,
} from "@/hooks/usePartRequestsQueries";
import { useMyJobs } from "@/hooks/useServiceAndManagementQueries";
import { usePartsInventory } from "@/hooks/usePartInventoryQueries";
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
import { Textarea } from "@/components/ui/textarea";
import { BsFillPlusSquareFill } from "react-icons/bs";

interface PartRequestModalProps {
  triggerButton?: React.ReactNode;
  initialData?: any;
  mode?: "create" | "edit" | "view";
  disabled?: boolean;
}

const INITIAL_FORM: PartRequestFormData = {
  serviceId: "",
  requestedPartName: "",
  partInventoryId: "", // CHANGED
  quantity: "1",
  notes: "",
};

// CHANGED: proper local typing for form + inventory dropdown
interface PartRequestFormData {
  serviceId: string;
  requestedPartName: string;
  partInventoryId: string;
  quantity: string;
  notes: string;
}

interface InventoryPartOption {
  id: string;
  name: string;
  partId?: string | null;
  branchId?: string | null; // CHANGED: needed for branch filtering
}

export function PartRequestModal({
  triggerButton,
  initialData,
  mode = "create",
  disabled = false,
}: PartRequestModalProps) {
  const [open, setOpen] = useState(false);
  const isViewMode = mode === "view";
  const isEditMode = mode === "edit";

  const { data: jobs = [] } = useMyJobs();
  const createMutation = useCreatePartRequest();
  const updateMutation = useUpdateMyPartRequest();
  const { data: partsInventoryData = [] } = usePartsInventory();
  const [formData, setFormData] = useState<PartRequestFormData>(INITIAL_FORM);


  // CHANGED:
  // find selected job so we can only show parts from that job's branch
  const selectedJob = useMemo(() => {
    return jobs.find((job) => job.id === formData.serviceId);
  }, [jobs, formData.serviceId]);

  // CHANGED:
  // technician should only see inventory parts of selected job branch
  const filteredPartsInventory = useMemo(() => {
    const selectedBranchId = selectedJob?.branch?.id;

    if (!selectedBranchId) return [];

    return (partsInventoryData as InventoryPartOption[]).filter(
      (part: InventoryPartOption) => part.branchId === selectedBranchId
    );
  }, [partsInventoryData, selectedJob]);


  useEffect(() => {
    if (open && initialData) {
      setFormData({
        serviceId: initialData?.service?.id || "",
        requestedPartName: initialData?.requestedPartName || "",
        partInventoryId: initialData?.partInventory?.id || "", // CHANGED
        quantity: String(initialData?.quantity || 1),
        notes: initialData?.notes || "",
      });
    } else if (open && !initialData) {
      setFormData(INITIAL_FORM);
    }
  }, [open, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;

    const payload = {
      serviceId: formData.serviceId,
      requestedPartName: formData.requestedPartName, // CHANGED: keep for type compatibility
      partInventoryId: formData.partInventoryId,     // CHANGED
      quantity: Number(formData.quantity),
      notes: formData.notes,
    };

    if (isEditMode && initialData?.id) {
      updateMutation.mutate(
        { id: initialData.id, payload },
        { onSuccess: () => setOpen(false) }
      );
      return;
    }

    createMutation.mutate(payload, {
      onSuccess: () => {
        setFormData(INITIAL_FORM);
        setOpen(false);
      },
    });
  };

  const title =
    mode === "view"
      ? "View Part Request"
      : mode === "edit"
        ? "Edit Part Request"
        : "Create Part Request";
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {triggerButton ? (
        <DialogTrigger asChild disabled={disabled}>{triggerButton}</DialogTrigger>
      ) : (
        <DialogTrigger asChild disabled={disabled}>
          <Button disabled={disabled} className="rounded-lg bg-rvlightblue text-slate-800 hover:bg-cyan-500">
            <BsFillPlusSquareFill />
            Request Part
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="max-w-2xl rounded-3xl p-8">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-rvblue">
            {title}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label>Job</Label>
            <Select
              value={formData.serviceId}
              disabled={isViewMode}
              onValueChange={(value) =>
                setFormData({ ...formData, serviceId: value })
              }
            >
              <SelectTrigger className="rounded-lg px-4 py-5 bg-rv-white shadow-none">
                <SelectValue placeholder="Select Job" />
              </SelectTrigger>
              <SelectContent>
                {jobs.map((job) => (
                  <SelectItem key={job.id} value={job.id}>
                    {job.serviceId} - {job.rvListing?.name || "RV"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Part Name</Label>
            <Select
              value={formData.partInventoryId}
              disabled={isViewMode}
              onValueChange={(value) => {
                const selectedPart = (partsInventoryData as InventoryPartOption[]).find(
                  (part: InventoryPartOption) => part.id === value
                );

                setFormData((prev) => ({
                  ...prev,
                  partInventoryId: value,
                  // CHANGED: keep requestedPartName synced for old typings / fallback
                  requestedPartName: selectedPart?.name || "",
                }));
              }}
            >
              <SelectTrigger className="rounded-lg px-4 py-5 bg-rv-white shadow-none">
                <SelectValue placeholder="Select part" />
              </SelectTrigger>

              <SelectContent>
                {filteredPartsInventory.map((part: InventoryPartOption) => (
                  <SelectItem key={part.id} value={part.id}>
                    {part.name} {part.partId ? `(${part.partId})` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Quantity</Label>
            <Input
              type="number"
              min={1}
              value={formData.quantity}
              disabled={isViewMode}
              onChange={(e) =>
                setFormData({ ...formData, quantity: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea
              value={formData.notes}
              disabled={isViewMode}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              placeholder="Optional notes for manager"
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {isViewMode ? "Close" : "Cancel"}
            </Button>

            {!isViewMode && (
              <Button type="submit" className="bg-rv-toggle-bg text-slate-800 hover:bg-cyan-500">
                {isEditMode ? "Update Request" : "Submit Request"}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}