import { useState } from "react";
import { useUpdateService } from "@/hooks/useServiceAndManagementQueries";
import { ServiceAndManagementStatus } from "@/services/serviceandmanagement.service";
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
import { RiEditBoxFill } from "react-icons/ri";

interface Props {
  service: any;
}

export function EditServiceModal({ service }: Props) {
  const [open, setOpen] = useState(false);
  const { mutate: updateService, isPending } = useUpdateService();

  const [formData, setFormData] = useState({
    jobDescription: service.jobDescription,
    cost: service.cost,
    status: service.status,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateService(
      { id: service.id, data: formData },
      { onSuccess: () => setOpen(false) }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-lg bg-blue-100 hover:bg-blue-200"
        >
          <RiEditBoxFill className="h-6 w-6 text-rvblue" />
        </Button>
      </DialogTrigger>

      <DialogContent className="w-[90vw]! max-w-lg 2xl:max-w-2xl rounded-3xl p-6 sm:p-8 2xl:p-10">
        <DialogHeader>
          <DialogTitle className="text-xl 2xl:text-2xl font-semibold text-rvblue">
            Edit Service
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 2xl:space-y-6 mt-2">
          <div className="space-y-2">
            <Label className="text-sm 2xl:text-base font-medium text-slate-700">
              Job Description
            </Label>
            <Input
              value={formData.jobDescription}
              onChange={(e) => setFormData({ ...formData, jobDescription: e.target.value })}
              className="h-11 sm:h-12 2xl:h-14 rounded-xl bg-[#F8FAFC] border-none placeholder:text-slate-400"
              placeholder="Describe the job"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm 2xl:text-base font-medium text-slate-700">
              Service Cost ($)
            </Label>
            <Input
              type="number"
              min={0}
              step="0.01"
              value={formData.cost}
              onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
              className="h-11 sm:h-12 2xl:h-14 rounded-xl bg-[#F8FAFC] border-none placeholder:text-slate-400"
              placeholder="e.g., 250.00"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm 2xl:text-base font-medium text-slate-700">
              Status
            </Label>
            <Select
              value={formData.status}
              onValueChange={(value) =>
                setFormData({ ...formData, status: value as ServiceAndManagementStatus })
              }
            >
              <SelectTrigger className="h-11 sm:h-12 2xl:h-14 w-full rounded-xl bg-[#F8FAFC] border-none shadow-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl 2xl:text-base">
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="assigned">Assigned</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="waiting_parts">Waiting Parts</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1 h-11 sm:h-12 2xl:h-14 rounded-xl border-slate-200 text-slate-700 font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="flex-2 h-11 sm:h-12 2xl:h-14 bg-rvlightblue hover:bg-[#52AEBE] text-slate-800 font-semibold rounded-xl border-none shadow-none disabled:opacity-50"
            >
              {isPending ? "Updating..." : "Update Service"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
