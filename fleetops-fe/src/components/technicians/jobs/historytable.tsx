import { type ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { TableProvider } from "@/providers/table.provider";
import {
  TableComponent,
  SortedHeader,
  checkBoxProps,
} from "@/components/common/tablecomponent";
import { useMyJobs } from "@/hooks/useServiceAndManagementQueries";

interface JobHistory {
  id: string;
  serviceId: string;
  rvType: string;
  issueDescription: string;
  completionDate: string;
  jobDuration: string;
  status: "Completed";
}

export function JobHistoryTable() {
  const { data: jobs = [], isLoading } = useMyJobs();

  const historyData = useMemo(() => {
    return jobs
      .filter((job) => job.status === "completed") // ✅ only completed jobs
      .map((job) => ({
        id: job.id,
        serviceId: job.serviceId,
        rvType: job.rvListing?.name || "-",
        issueDescription: job.jobDescription || "-",

        // ✅ use updatedAt as completion date
        completionDate: job.updatedAt
          ? new Date(job.updatedAt).toLocaleDateString()
          : "-",

        // ✅ already formatted from backend
        jobDuration: job.timeEstimate || "-",

        status: "Completed",
      }));
  }, [jobs]);
  const columns: ColumnDef<JobHistory>[] = useMemo(
    () => [
      {
        id: "select",
        header: (info) => <Checkbox {...checkBoxProps(info)} />,
        cell: (info) => <Checkbox {...checkBoxProps(info)} />,
        size: 50,
      },
      {
        accessorKey: "serviceId",
        header: (info) => <SortedHeader header={info.header} label="Service ID" />,
        cell: ({ row }) => (
          <div className="font-semibold text-slate-700">{row.getValue("serviceId")}</div>
        ),
      },
      {
        accessorKey: "rvType",
        header: (info) => <SortedHeader header={info.header} label="RV Type" />,
        cell: ({ row }) => <div className="text-slate-500">{row.getValue("rvType")}</div>,
      },
      {
        accessorKey: "issueDescription",
        header: (info) => <SortedHeader header={info.header} label="Issue Description" />,
        cell: ({ row }) => (
          <div className="text-slate-500 max-w-60 truncate">{row.getValue("issueDescription")}</div>
        ),
      },
      {
        accessorKey: "completionDate",
        header: (info) => <SortedHeader header={info.header} label="Completion Date" />,
        cell: ({ row }) => <div className="text-slate-500">{row.getValue("completionDate")}</div>,
      },
      {
        accessorKey: "jobDuration",
        header: (info) => <SortedHeader header={info.header} label="Job Duration" />,
        cell: ({ row }) => <div className="text-slate-700 font-medium">{row.getValue("jobDuration")}</div>,
      },
      {
        accessorKey: "status",
        header: (info) => <SortedHeader header={info.header} label="Status" />,
        cell: ({ row }) => (
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100 rounded-full px-4 py-1 text-[10px] font-bold border-none shadow-none uppercase tracking-wide">
            {row.getValue("status")}
          </Badge>
        ),
      },
    ],
    []
  );

  return (
    <div className="overflow-hidden rounded-xl bg-white ">
      <TableProvider data={historyData} columns={columns as ColumnDef<any, any>[]}>
        {() => <TableComponent isLoading={isLoading} />}
      </TableProvider>
    </div>
  );
}