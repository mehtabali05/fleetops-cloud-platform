import { useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PartsRequestTable } from "@/components/technicians/parts/partstable";
import { PartRequestModal } from "@/components/technicians/parts/part-request-modal";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";
import { useMyPartRequests } from "@/hooks/usePartRequestsQueries";
import toast from "react-hot-toast";

export const PartsRequestPage = () => {
  const [status, setStatus] = useState("all");
  const { error } = useMyPartRequests();

  useEffect(() => {
    if (error) {
      toast.error("Failed to load part requests");
    }
  }, [error]);

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="bg-white w-full rounded-xl p-4 border border-slate-50">
        <div className="flex items-center justify-between">
          {/* Parts Request Modal */}
          <PermissionWrapper section="parts_requests" action="create">
            <PartRequestModal />
          </PermissionWrapper>

          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-45 rounded-xl px-4 py-6 bg-[#F8FAFC] border-none shadow-none text-slate-600 font-medium">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-slate-200">
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="ready_for_pickup">Ready for Pickup</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="requested">Requested</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table Section */}
      <PartsRequestTable filterStatus={status} />
    </div>
  );
};