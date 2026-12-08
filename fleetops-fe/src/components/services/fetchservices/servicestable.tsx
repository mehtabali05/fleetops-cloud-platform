import { type ColumnDef } from "@tanstack/react-table";
import { useDeleteService } from "@/hooks/useServiceAndManagementQueries";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import { TableProvider } from "@/providers/table.provider";
import {
  TableComponent,
  SortedHeader,
  checkBoxProps,
} from "@/components/common/tablecomponent";
import { cn } from "@/lib/utils";
import { IoMdEye } from "react-icons/io";
import { BiSolidTrash } from "react-icons/bi";
import { AddNewServiceJobModal } from "@/components/modals/createservice.modal";
import { RiEditBoxFill } from "react-icons/ri";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";

type Service = {
  id: string;
  serviceId: string;
  branch: string;
  rvType: string;
  technician: string;
  jobDescription: string;
  status: "Completed" | "In Progress" | "Pending" | "Cancelled";
  estimatedTime: string;
  cost: string;
};


interface ServicesManagementTableProps {
  data: any[];
  isLoading: boolean;
}

export function ServicesManagementTable({ data, isLoading }: ServicesManagementTableProps) {
  const { mutate: deleteService } = useDeleteService();

  const filteredServices = useMemo(() => {
    return data.map((service) => ({
      ...service,
      displayServiceId: service.serviceId,
      branchDisplay: service.branch?.name || "-",
      rvTypeDisplay: service.rvListing?.name || "-",
      technicianDisplay: service.technician?.name || "-",
      jobDescriptionDisplay: service.jobDescription || "-",
      statusLabel: service.status === "completed" ? "Completed"
        : service.status === "in_progress" ? "In Progress"
          : service.status === "assigned" ? "Assigned"
            : service.status === "waiting_parts" ? "Waiting Parts"
              : service.status === "cancelled" ? "Cancelled" : "Pending",
      estimatedTimeDisplay: service.estimatedHours
        ? `${service.estimatedHours} hrs`
        : "-",
      costDisplay: service.cost || "0",
    }));
  }, [data]);

  const columns: ColumnDef<Service>[] = [
    {
      id: "select",
      header: (info) => <Checkbox {...checkBoxProps(info)} />,
      cell: (info) => <Checkbox {...checkBoxProps(info)} />,
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "displayServiceId",
      header: (info) => (
        <SortedHeader header={info.header} label="Service ID" />
      ),
      cell: ({ row }) => (
        <div className="font-medium text-slate-800">
          {row.getValue("displayServiceId")}
        </div>
      ),
    },
    {
      accessorKey: "branchDisplay",
      header: (info) => <SortedHeader header={info.header} label="Branch" />,
      cell: ({ row }) => (
        <div className="text-slate-700">{row.getValue("branchDisplay")}</div>
      ),
    },
    {
      accessorKey: "rvTypeDisplay",
      header: (info) => <SortedHeader header={info.header} label="RV Type" />,
      cell: ({ row }) => (
        <div className="text-slate-700">{row.getValue("rvTypeDisplay")}</div>
      ),
    },
    {
      accessorKey: "technicianDisplay",
      header: (info) => (
        <SortedHeader header={info.header} label="Technician Name" />
      ),
      cell: ({ row }) => (
        <div className="text-slate-700">{row.getValue("technicianDisplay")}</div>
      ),
    },
    {
      accessorKey: "jobDescriptionDisplay",
      header: (info) => (
        <SortedHeader header={info.header} label="Issue / Job Description" />
      ),
      cell: ({ row }) => (
        <div className="text-slate-700 max-w-50 truncate">
          {row.getValue("jobDescriptionDisplay")}
        </div>
      ),
    },
    {
      accessorKey: "statusLabel",
      header: (info) => <SortedHeader header={info.header} label="Status" />,
      cell: ({ row }) => {
        const status = row.getValue("statusLabel") as string;
        const statusColors = {
          Completed: "bg-green-100 text-green-700",
          "In Progress": "bg-blue-100 text-blue-700",
          Assigned: "bg-purple-100 text-purple-700",
          "Waiting Parts": "bg-yellow-100 text-yellow-700",
          Pending: "bg-orange-100 text-orange-700",
          Cancelled: "bg-red-100 text-red-700"
        };
        return (
          <span
            className={cn(
              "inline-flex rounded-full px-3 py-1 text-xs ",
              statusColors[status as keyof typeof statusColors],
            )}
          >
            {status}
          </span>
        );
      },
    },
    {
      accessorKey: "estimatedTimeDisplay",
      header: (info) => (
        <SortedHeader header={info.header} label="Estimated Time" />
      ),
      cell: ({ row }) => (
        <div className="font-medium text-slate-700">
          {row.getValue("estimatedTimeDisplay")}
        </div>
      ),
    },
    {
      accessorKey: "costDisplay",
      header: (info) => (
        <SortedHeader header={info.header} label="Cost ($)" />
      ),
      cell: ({ row }) => (
        <div className="font-medium text-slate-700">
          ${parseFloat(row.getValue("costDisplay") || "0").toLocaleString()}
        </div>
      ),
    },
    {
      id: "actions",
      header: (info) => <SortedHeader header={info.header} label="Actions" />,
      cell: ({ row }) => {
        const service = row.original;
        const handleDelete = () => {
          if (window.confirm("Are you sure you want to delete this service?")) {
            deleteService(service?.id);
          }
        }
        return (
          <div className="flex items-center gap-1">
            {/* VIEW MODE */}
            <PermissionWrapper section="services" action="view">
              <AddNewServiceJobModal
                mode="view"
                initialData={service}
                triggerButton={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-lg bg-slate-100 hover:bg-slate-200"
                  >
                    <IoMdEye className="h-8 w-8 text-black" />
                  </Button>
                }
              />
            </PermissionWrapper>

            {/* EDIT MODE */}
            <PermissionWrapper section="services" action="edit">
              <AddNewServiceJobModal
                mode="edit"
                initialData={service}
                triggerButton={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-lg bg-blue-100 hover:bg-blue-200"
                  >
                    <RiEditBoxFill className="h-6 w-6 text-rvblue " />
                  </Button>
                }
              />
            </PermissionWrapper>
            
            {/* DELETE */}
            <PermissionWrapper section="services" action="delete">
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-lg bg-red-100 hover:bg-red-200"
                onClick={handleDelete}
              >
                <BiSolidTrash className="h-6 w-6 text-red-600" />
              </Button>
            </PermissionWrapper>
          </div>
        );
      },
    },
  ];

  return (
    <div className="overflow-hidden mt-6 rounded-2xl bg-white">
      <TableProvider
        data={filteredServices}
        columns={columns as ColumnDef<any, any>[]}
      >
        {() => <TableComponent isLoading={isLoading} />}
      </TableProvider>
    </div>
  );
} 
