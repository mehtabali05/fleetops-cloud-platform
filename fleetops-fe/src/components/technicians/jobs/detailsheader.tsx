import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
import type { ServiceAndManagementStatus } from "@/services/serviceandmanagement.service";
import { useCurrentShift } from "@/hooks/useTimeTracking";
// import { useEffect, useMemo, useState } from "react";

interface JobDetailsHeaderProps {
  jobId: string;
  currentStatus: ServiceAndManagementStatus;
  onBack?: () => void;
  onUpdateStatus?: (status: ServiceAndManagementStatus) => void;
}

export const JobDetailsHeader = ({
  jobId,
  currentStatus,
  onBack,
  onUpdateStatus,
}: JobDetailsHeaderProps) => {
  // const [selectedStatus, setSelectedStatus] =
  //   useState<ServiceAndManagementStatus>(currentStatus);
 const { data: currentShift } = useCurrentShift();

  const isClockedIn = !!currentShift;

  // 🔥 Determine button label
  const getActionConfig = () => {
    if (!isClockedIn) {
      return {
        label: "Clock in to start job",
        disabled: true,
      };
    }

    if (currentStatus === "pending" || currentStatus === "assigned") {
      return {
        label: "Start Job",
        action: () => onUpdateStatus?.("in_progress"),
      };
    }

    if (currentStatus === "waiting_parts") {
      return {
        label: "Resume Job",
        action: () => onUpdateStatus?.("in_progress"),
      };
    }

    if (currentStatus === "in_progress") {
      return {
        label: "Mark as Completed",
        action: () => onUpdateStatus?.("completed"),
      };
    }

    return {
      label: "No Action Available",
      disabled: true,
    };
  };

  const action = getActionConfig();

  return (
    <div className="w-full bg-white rounded-xl p-8  border border-slate-50 flex flex-col gap-6">
      {/* Top Action Row */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={onBack}
          className="bg-[#F1F5F9] hover:bg-slate-200 text-slate-700 font-semibold px-6 py-5 rounded-xl flex items-center gap-2 border-none shadow-none"
        >
          <ArrowLeft className="size-4" />
          Back
        </Button>

        {/* <div className="flex items-center gap-3">
          <Select             
            value={selectedStatus}
            onValueChange={(value) =>
            setSelectedStatus(value as ServiceAndManagementStatus)
          }>
            <SelectTrigger className="w-45 bg-[#F1F5F9] border-none rounded-md h-12 py-6 px-4 font-medium text-slate-700 shadow-none focus:ring-0">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-100">
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="assigned">Assigned</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="waiting_parts">Waiting Parts</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          <Button 
            disabled={!isStatusChanged}
            onClick={() => onUpdateStatus?.(selectedStatus)}
            className="bg-[#AEE4F2] hover:bg-[#92d3e4] text-[#1E3A5F] font-bold h-12 px-8 rounded-md border-none shadow-none transition-all"
          >
            Update Status
          </Button>
        </div> */}
                {/* 🔥 ACTION BUTTON */}
        <Button
          disabled={action.disabled}
          onClick={action.action}
          className="bg-[#4DD0E1] hover:bg-[#38c5d8] text-white px-6 py-5 rounded-xl"
        >
          {action.label}
        </Button>

      </div>

      {/* Title Section */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          Job Details - {jobId}
        </h1>
        <p className="text-slate-500 font-medium">
          Complete service information and checklist
        </p>
      </div>
    </div>
  );
};

export default JobDetailsHeader;