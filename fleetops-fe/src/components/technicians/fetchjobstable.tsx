import { type ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { TableProvider } from "@/providers/table.provider";
import { 
  TableComponent,
  SortedHeader,
  checkBoxProps,
} from "@/components/common/tablecomponent";
import { cn } from "@/lib/utils"; 
import {
  type ServiceAndManagement,
  ServiceAndManagementStatus,
} from "@/services/serviceandmanagement.service";
import { useMyJobs } from "@/hooks/useServiceAndManagementQueries";
import { useNavigate } from "react-router-dom";

const statusLabelMap: Record<string, string> = {
  [ServiceAndManagementStatus.PENDING]: "Pending",
  [ServiceAndManagementStatus.ASSIGNED]: "Assigned",
  [ServiceAndManagementStatus.IN_PROGRESS]: "In Progress",
  [ServiceAndManagementStatus.WAITING_PARTS]: "Waiting Parts",
  [ServiceAndManagementStatus.COMPLETED]: "Completed",
  [ServiceAndManagementStatus.CANCELLED]: "Cancelled",
};

const statusColorMap: Record<string, string> = {
  [ServiceAndManagementStatus.PENDING]: "bg-slate-100 text-slate-700",
  [ServiceAndManagementStatus.ASSIGNED]: "bg-green-100 text-green-700",
  [ServiceAndManagementStatus.IN_PROGRESS]: "bg-blue-100 text-blue-700",
  [ServiceAndManagementStatus.WAITING_PARTS]: "bg-yellow-100 text-yellow-700",
  [ServiceAndManagementStatus.COMPLETED]: "bg-emerald-100 text-emerald-700",
  [ServiceAndManagementStatus.CANCELLED]: "bg-red-100 text-red-700",
};


export function FetchJobsTable() {
  const navigate = useNavigate();
  const { data = [], isLoading } = useMyJobs();
  const columns: ColumnDef<ServiceAndManagement>[] = [
    {
      id: "select",
      header: (info) => <Checkbox {...checkBoxProps(info)} />,
      cell: (info) => <Checkbox {...checkBoxProps(info)} />,
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "serviceId",
      header: (info) => <SortedHeader header={info.header} label="Service ID" />,
      cell: ({ row }) => (
        <div className="font-semibold text-slate-800">{row.getValue("serviceId")}</div>
      ),
    },
    {
      accessorKey: "rvType",
      header: (info) => <SortedHeader header={info.header} label="RV Type" />,
      cell: ({ row }) => (
        <div className="text-slate-500">{row.original.rvListing?.name ?? "N/A"}</div>
      ),
    },
    {
      accessorKey: "jobDescription",
      header: (info) => <SortedHeader header={info.header} label="Issue Description" />,
      cell: ({ row }) => (
        <div className="text-slate-500 truncate max-w-62.5">
           {row.getValue("jobDescription") || "N/A"}
        </div>
      ),
    },
    {
      accessorKey: "timeEstimate",
      header: (info) => <SortedHeader header={info.header} label="Time Estimate" />,
      cell: ({ row }) => (
        <div className="text-slate-700 font-medium">{row.getValue("timeEstimate") || "N/A"}</div>
      ),
    },
    {
      accessorKey: "status",
      header: (info) => <SortedHeader header={info.header} label="Status" />,
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        return (
          <span
            className={cn(
              "inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider",
              statusColorMap[status] || "bg-slate-100 text-slate-700"
            )}
          >
            {statusLabelMap[status] || status}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: (info) => <SortedHeader header={info.header} label="Actions" />,
      cell: ({row}) => (
        <div className="flex justify-end pr-4">
          <Button
            variant="ghost"
            onClick={() => navigate(`/technician/job/${row.original.id}`)}
            className="h-10 px-4 bg-[#AEE4F2] hover:bg-[#92d3e4] text-[#1E3A5F] font-bold rounded-md flex items-center gap-2 border-none shadow-none transition-all"
          >
            View Details
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4 bg-white rounded-lg ">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-[#1E3A5F]">My Jobs</h2>
        <p className="text-sm text-slate-500">All active jobs assigned to you</p>
      </div>
      
      <div className="overflow-hidden">
        <TableProvider
          data={data}
          columns={columns as ColumnDef<any, any>[]}
        >
          {() => <TableComponent isLoading={isLoading} />}
        </TableProvider>
      </div>
    </div>
  );
}