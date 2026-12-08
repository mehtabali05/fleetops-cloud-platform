import { type ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { TableProvider } from "@/providers/table.provider";
import {
  TableComponent,
  SortedHeader,
  checkBoxProps,
} from "@/components/common/tablecomponent";
import { Checkbox } from "@/components/ui/checkbox";
import { useDeleteTechnician, useTechnicians } from "@/hooks/useTechnicianQueries";
import type { Technician } from "@/services/technician.service";
import { BiSolidTrash } from "react-icons/bi";
import { RiEditBoxFill } from "react-icons/ri";
import { AddTechnicianModal } from "../modals/createtechnicians.modal";
import { IoMdEye } from "react-icons/io";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";

const skillLabelMap: Record<string, string> = {
  general_repair: "General Repair",
  electrical: "Electrical",
  plumbing: "Plumbing",
  inspection: "Inspection", 
};

export function TechnicianManagementTable({filters}:{filters: {status: string, role: string, search: string}}) {
    const { data: technicians = [], isLoading } = useTechnicians(filters);
    const { mutate: deleteTechnician } = useDeleteTechnician();

    const filteredData = useMemo(() => {
      // Logic handled by backend now
      return technicians;
    }, [technicians]);

  const columns: ColumnDef<Technician>[] = useMemo(
    () => [
      {
        id: "select",
        header: (info) => <Checkbox {...checkBoxProps(info)} />,
        cell: (info) => <Checkbox {...checkBoxProps(info)} />,
        size: 50,
      },
      {
        accessorKey: "technicianId",
        header: (info) => <SortedHeader header={info.header} label="Tec ID" />,
        cell: ({ row }) => <div>{row.getValue("technicianId")}</div>,
      },
      {
        accessorKey: "name",
        header: (info) => <SortedHeader header={info.header} label="Technician" />,
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className=" text-[#1E293B]">{row.original.name}</span>
            <span className="text-xs text-slate-400">{row.original.email}</span>
          </div>
        ),
      },
      {
        accessorKey: "skillCategory",
        header: (info) => <SortedHeader header={info.header} label="Category" />,
        cell: ({ row }) => {
          const skillCategory = row.original.skillCategory || "";
          return (
            <div className="text-slate-700">
              {skillLabelMap[skillCategory] || "-"}
            </div>
          );
        },
      },
      {
        accessorKey: "phoneNumber",
        header: (info) => <SortedHeader header={info.header} label="Phone Number" />,
        cell: ({ row }) => <div className="text-slate-600">{row.getValue("phoneNumber") || "-"}</div>,
      },
      {
        accessorKey: "assignedJobsToday",
        header: (info) => <SortedHeader header={info.header} label="Assigned Jobs Today" />,
        cell: ({ row }) => <div className="text-slate-600">{row.getValue("assignedJobsToday")}</div>,
      },
      {
        accessorKey: "serviceDuration",
        header: (info) => <SortedHeader header={info.header} label="Service Duration" />,
        cell: ({ row }) => <div className="text-slate-600">{row.getValue("serviceDuration")}</div>,
      },
      {
        accessorKey: "displayStatus",
        header: (info) => <SortedHeader header={info.header} label="Status" />,
        cell: ({ row }) => {
          const status = row.original.displayStatus;

          const statusColors = {
            Active: "bg-green-100 text-green-700",
            Working: "bg-blue-100 text-blue-700",
            Inactive: "bg-red-100 text-red-700",
          };

          return (
            <span
              className={cn(
                "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                statusColors[status]
              )}
            >
              {status}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({row}) => {
          const technician = row.original;

          const handleDelete = () => {
            if (window.confirm("Are you sure you want to delete this technician?")) {
              deleteTechnician(technician.id);
            }
          }
           return (
            <div className="flex items-center gap-1">
              {/* VIEW MODE */}
              <PermissionWrapper section="users" action="view">
                <AddTechnicianModal
                  mode="view"
                  initialData={technician}
                  triggerButton={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 rounded-lg bg-[#F0F0F0] hover:bg-slate-200"
                    >
                      <IoMdEye className="h-8 w-8 text-black" />
                    </Button>
                  }
                />
              </PermissionWrapper>
              
              {/* EDIT MODE */}
              <PermissionWrapper section="users" action="edit">
                <AddTechnicianModal
                  mode="edit"
                  initialData={technician}
                  triggerButton={
                    <Button
                      variant="ghost" 
                      size="icon"
                      className="h-9 w-9 rounded-lg bg-rv-bgEdit hover:bg-blue-200"
                    >
                      <RiEditBoxFill className="h-6 w-6 text-rv-edit" />
                    </Button>
                  }
                />
              </PermissionWrapper>

              {/* DELETE */}
              <PermissionWrapper section="users" action="delete">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleDelete}
                  className="h-9 w-9 rounded-lg bg-red-100 hover:bg-red-200"
                >
                  <BiSolidTrash className="h-6 w-6 text-red-600" />
                </Button>
              </PermissionWrapper>
            </div>
          );
        },
      },
    ],
    [deleteTechnician]);

  return (
    <div className="overflow-hidden rounded-3xl bg-white border border-slate-50">
      <TableProvider data={filteredData} columns={columns as ColumnDef<any, any>[]}>
        {() => <TableComponent isLoading={isLoading} />}
      </TableProvider>
    </div>
  );
}