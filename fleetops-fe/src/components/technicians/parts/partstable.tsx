import { type ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableProvider } from "@/providers/table.provider";
import {
  TableComponent,
  SortedHeader,
} from "@/components/common/tablecomponent";
import {
  useDeleteMyPartRequest,
  useMyPartRequests,
} from "@/hooks/usePartRequestsQueries";
import { PartRequestModal } from "./part-request-modal";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";

interface TechnicianPartRequestRow {
  id: string;
  partName: string;
  quantity: number;
  jobId: string;
  dateRequested: string;
  status: "Ready for Pickup" | "Approved" | "Requested" | "Rejected";
  rawStatus: string;
  original: any;
}

export function PartsRequestTable({ filterStatus }: { filterStatus: string }) {
  const { data = [], isLoading } = useMyPartRequests();
  const { mutate: deleteRequest } = useDeleteMyPartRequest();

  const filteredData = useMemo<TechnicianPartRequestRow[]>(() => {
    const rows: TechnicianPartRequestRow[] = data.map((item: any) => ({
      id: item.id,
      partName: item.requestedPartName,
      quantity: item.quantity,
      jobId: item.service?.serviceId || "-",
      dateRequested: item.createdAt
        ? new Date(item.createdAt).toLocaleDateString()
        : "-",
      rawStatus: item.status,
      status: (item.status === "ready_for_pickup"
        ? "Ready for Pickup"
        : item.status === "approved"
          ? "Approved"
          : item.status === "rejected"
            ? "Rejected"
            : "Requested") as TechnicianPartRequestRow["status"],
      original: item,
    }));

    return rows.filter(
      (item) => filterStatus === "all" || item.rawStatus === filterStatus
    );
  }, [data, filterStatus]);

  const columns: ColumnDef<TechnicianPartRequestRow>[] = useMemo(
    () => [
      {
        accessorKey: "partName",
        header: (info) => <SortedHeader header={info.header} label="Part Name" />,
        cell: ({ row }) => (
          <div className="font-medium text-slate-600">{row.getValue("partName")}</div>
        ),
      },
      {
        accessorKey: "quantity",
        header: (info) => <SortedHeader header={info.header} label="Quantity" />,
        cell: ({ row }) => <div className="text-slate-500">{row.getValue("quantity")}</div>,
      },
      {
        accessorKey: "jobId",
        header: (info) => <SortedHeader header={info.header} label="Job ID" />,
        cell: ({ row }) => <div className="text-slate-500">{row.getValue("jobId")}</div>,
      },
      {
        accessorKey: "dateRequested",
        header: (info) => <SortedHeader header={info.header} label="Date Requested" />,
        cell: ({ row }) => <div className="text-slate-500">{row.getValue("dateRequested")}</div>,
      },
      {
        accessorKey: "status",
        header: (info) => <SortedHeader header={info.header} label="Status" />,
        cell: ({ row }) => {
          const status = row.getValue("status") as string;
          const variants: Record<string, string> = {
            "Ready for Pickup": "bg-[#DCFCE7] text-[#166534]",
            Approved: "bg-[#DBEAFE] text-[#1E40AF]",
            Requested: "bg-[#FEF3C7] text-[#92400E]",
            Rejected: "bg-[#FEE2E2] text-[#991B1B]",
          };
          return (
            <Badge className={cn("rounded-full px-4 py-1 font-medium border-none shadow-none text-[10px]", variants[status])}>
              {status}
            </Badge>
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const item = row.original.original;
          // const canEditOrDelete = item.status === "requested";

          return (
            <div className="flex gap-2">
              <PermissionWrapper section="parts_requests" action="view">
                <PartRequestModal
                  mode="view"
                  initialData={item}
                  triggerButton={
                    <Button variant="ghost" size="icon" className="h-8 w-8 bg-[#F1F5F9] rounded-lg">
                      <Eye className="size-4 text-slate-600" />
                    </Button>
                  }
                />
              </PermissionWrapper>

              <PermissionWrapper section="parts_requests" action="edit">
                <PartRequestModal
                  mode="edit"
                  initialData={item}
                  triggerButton={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 bg-[#DBEAFE] rounded-lg disabled:opacity-50"
                    >
                      <Pencil className="size-4 text-[#2563EB]" />
                    </Button>
                  }
                />
              </PermissionWrapper>

              <PermissionWrapper section="parts_requests" action="delete">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 bg-[#FEE2E2] rounded-lg disabled:opacity-50"
                  onClick={() => {
                    if (window.confirm("Delete this part request?")) {
                      deleteRequest(item.id);
                    }
                  }}
                >
                  <Trash2 className="size-4 text-[#DC2626]" />
                </Button>
              </PermissionWrapper>
            </div>
          );
        },
      },
    ],
    [deleteRequest]
  );

  return (
    <div className="overflow-hidden rounded-xl bg-white">
      <TableProvider data={filteredData} columns={columns as ColumnDef<any, any>[]}>
        {() => <TableComponent isLoading={isLoading} />}
      </TableProvider>
    </div>
  );
}