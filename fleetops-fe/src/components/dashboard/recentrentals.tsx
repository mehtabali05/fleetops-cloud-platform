import { type ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { TableProvider } from "@/providers/table.provider";
import {
  TableComponent,
  SortedHeader,
} from "@/components/common/tablecomponent";
import { cn } from "@/lib/utils";

type Rental = {
  rentalId: string;
  customer: string;
  branch: string;
  rvType: string;
  status: "Active" | "Overdue";
  returnDate: string;
};

const emptyData: Rental[] = [];

export function ActiveRentals({ data: externalData }: { data?: Rental[] }) {
  const displayData = externalData || emptyData;
  const [statusFilter, _setStatusFilter] = useState<
    "all" | "Active" | "Overdue"
  >("all");
  const [branchFilter, _setBranchFilter] = useState<string>("all");

  // Filtering
  const filteredRentals = useMemo(() => {
    return displayData.filter((rental) => {
      const matchesStatus =
        statusFilter === "all" || rental.status === statusFilter;
      const matchesBranch =
        branchFilter === "all" || rental.branch === branchFilter;
      return matchesStatus && matchesBranch;
    });
  }, [displayData, statusFilter, branchFilter]);

  const columns: ColumnDef<Rental>[] = [
    {
      accessorKey: "rentalId",
      header: (info) => <SortedHeader header={info.header} label="Rental ID" />,
      cell: ({ row }) => (
        <div className="font-medium text-slate-700">
          {row.getValue("rentalId")}
        </div>
      ),
    },
    {
      accessorKey: "customer",
      header: (info) => <SortedHeader header={info.header} label="Customer" />,
      cell: ({ row }) => (
        <div className="text-slate-700">{row.getValue("customer")}</div>
      ),
    },
    {
      accessorKey: "branch",
      header: (info) => <SortedHeader header={info.header} label="Branch" />,
      cell: ({ row }) => (
        <div className="text-slate-700">{row.getValue("branch")}</div>
      ),
    },
    {
      accessorKey: "rvType",
      header: (info) => <SortedHeader header={info.header} label="RV Type" />,
      cell: ({ row }) => (
        <div className="text-slate-700">{row.getValue("rvType")}</div>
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
              "inline-flex rounded-full px-3 py-1 text-xs font-Outfit",
              status === "Active"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700",
            )}
          >
            {status}
          </span>
        );
      },
    },
    {
      accessorKey: "returnDate",
      header: (info) => (
        <SortedHeader header={info.header} label="Return Date" />
      ),
      cell: ({ row }) => (
        <div className="text-slate-700">{row.getValue("returnDate")}</div>
      ),
    },
  ];

  return (
    <div className="w-full rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div>
          <h2 className="text-xl font-semibold text-rvblue ">Active Rentals</h2>
          <p className="mt-1 text-sm text-slate-500">
            Current RV rentals across all branches
          </p>
        </div>
      </header>

      <div className="">
        <TableProvider
          data={filteredRentals}
          columns={columns as ColumnDef<any, any>[]}
        >
          {() => <TableComponent isLoading={false} />}
        </TableProvider>
      </div>
    </div>
  );
}
