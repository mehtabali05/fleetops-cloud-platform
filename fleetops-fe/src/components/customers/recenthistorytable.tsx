import { type ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { TableProvider } from "@/providers/table.provider";
import {
  TableComponent,
  SortedHeader,
  checkBoxProps,
} from "@/components/common/tablecomponent";
import type { CustomerDashboardRental } from "@/services/rental.service";

interface RecentRentalHistoryProps {
  data: CustomerDashboardRental[];
}

export function RentalHistoryTable({ data }: RecentRentalHistoryProps) {
  const columns: ColumnDef<CustomerDashboardRental>[] = useMemo(
    () => [
      {
        id: "select",
        header: (info) => <Checkbox {...checkBoxProps(info)} />,
        cell: (info) => <Checkbox {...checkBoxProps(info)} />,
        size: 50,
      },
      {
        accessorKey: "rentalId",
        header: (info) => <SortedHeader header={info.header} label="Rental ID" />,
        cell: ({ row }) => (
          <div className="font-bold text-slate-700">{row.getValue("rentalId")}</div>
        ),
      },
      {
        accessorKey: "rvType",
        header: (info) => <SortedHeader header={info.header} label="RV Type" />,
        cell: ({ row }) => (
          <div className="text-slate-400 font-medium">{row.getValue("rvType") || "-"}</div>
        ),
      },
      {
        accessorKey: "startDate",
        header: (info) => <SortedHeader header={info.header} label="Start Date" />,
        cell: ({ row }) => <div className="text-slate-500">{row.getValue("startDate")}</div>,
      },
      {
        accessorKey: "returnDate",
        header: (info) => <SortedHeader header={info.header} label="End Date" />,
        cell: ({ row }) => <div className="text-slate-500">{row.getValue("returnDate")}</div>,
      }, 
      {
        accessorKey: "amount",
        header: (info) => <SortedHeader header={info.header} label="Total Amount" />,
        cell: ({ row }) => <div className="font-bold text-slate-700">{row.getValue("amount")}</div>,
      },
      {
        accessorKey: "status",
        header: (info) => <SortedHeader header={info.header} label="Status" />,
        cell: ({ row }) => {
          const status = row.getValue("status") as string;
          const variants: Record<string, string> = {
            Completed: "bg-[#DBEAFE] text-[#1E40AF]",
          };
          return (
            <Badge className={cn("rounded-full px-4 py-1 font-bold border-none shadow-none text-[10px]", variants[status] || "bg-slate-100 text-slate-700")}>
              {status}
            </Badge>
          );
        },
      },
    ],
    []
  );

  return (
    <TableProvider data={data} columns={columns as ColumnDef<any, any>[]}>
      {() => <TableComponent isLoading={false} />}
    </TableProvider>
  );
}