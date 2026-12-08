import { type ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableProvider } from "@/providers/table.provider";
import {
    TableComponent,
    SortedHeader,
} from "@/components/common/tablecomponent";
import { useManagerPartRequests } from "@/hooks/usePartRequestsQueries";
import { ReviewPartRequestModal } from "./review-part-request-modal";
import { cn } from "@/lib/utils";

export function PartsRequestManagerTable() {
    const { data = [], isLoading } = useManagerPartRequests();
    console.log("data", data);

    const rows = useMemo(() => {
        return data.map((item: any) => ({
            id: item.id,
            partName: item.requestedPartName,
            quantity: item.quantity,
            jobId: item.service?.serviceId || "-",
            technician: item.technician?.name || "-",
            branch: item.branch?.name || "-",
            status:
                item.status === "ready_for_pickup"
                    ? "Ready for Pickup"
                    : item.status === "approved"
                        ? "Approved"
                        : item.status === "rejected"
                            ? "Rejected"
                            : "Requested",
            original: item,
        }));
    }, [data]);

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "partName",
            header: (info) => <SortedHeader header={info.header} label="Part Name" />,
        },
        {
            accessorKey: "quantity",
            header: (info) => <SortedHeader header={info.header} label="Qty" />,
        },
        {
            accessorKey: "jobId",
            header: (info) => <SortedHeader header={info.header} label="Job ID" />,
        },
        {
            accessorKey: "technician",
            header: (info) => <SortedHeader header={info.header} label="Technician" />,
        },
        {
            accessorKey: "branch",
            header: (info) => <SortedHeader header={info.header} label="Branch" />,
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
            cell: ({ row }) => (
                <ReviewPartRequestModal
                    initialData={row.original.original}
                    triggerButton={
                        <Button size="sm">
                            {row.original.original.status === "requested" ? "Review" : "View"}
                        </Button>
                    }
                />
            ),
        },
    ];

    return (
        <div className="overflow-hidden mt-6 rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
            <div className="p-6 border-b">
                <h2 className="text-xl font-semibold text-rvblue">Part Requests</h2>
                <p className="text-sm text-slate-500">Review technician requests before inventory pickup</p>
            </div>

            <TableProvider data={rows} columns={columns as ColumnDef<any, any>[]}>
                {() => <TableComponent isLoading={isLoading} />}
            </TableProvider>
        </div>
    );
}