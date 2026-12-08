import { type ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";


import { TableProvider } from "@/providers/table.provider";
import {
  TableComponent,
  SortedHeader, 
  checkBoxProps,
} from "@/components/common/tablecomponent";
import { cn } from "@/lib/utils";
import { RiEditBoxFill } from "react-icons/ri";
import { BiSolidTrash } from "react-icons/bi";
import { IoMdEye } from "react-icons/io";
import { useDeleteRental } from "@/hooks/useRentalQueries";
import { AddNewRentalModal } from "@/components/modals/createrentals.modal";

type Rental = { 
  id: string;
  rentalId: string;
  customer: string;
  branchName: string;
  status: "Active" | "Pending" | "Confirmed" | "Completed" | "Canceled";
  startDate: string;
  returnDate: string;
  amount: string;
};


interface Props {
  rentals: any[];
  loading: boolean;
}

export function RentalManagementTable({ rentals, loading }: Props) {
  const { mutate: deleteRental } = useDeleteRental();

  const data = useMemo(() => {
    return rentals.map((rental) => ({
      ...rental,
      rentalId: rental.rentalId,
      customerName: rental.customerName || "-",
      branchName: rental.branchName || "-",
      status: rental.status === "active" ? "Active"
        : rental.status === "confirmed" ? "Confirmed"
          : rental.status === "completed" ? "Completed"
            : rental.status === "pending" ? "Pending"
              : "Canceled",
      amountDisplay: `$${rental.amount || "0.00"}`,
    }));
  }, [rentals]);

  const columns: ColumnDef<Rental>[] = [
    {
      id: "select",
      header: (info) => <Checkbox {...checkBoxProps(info)} />,
      cell: (info) => <Checkbox {...checkBoxProps(info)} />,
      enableSorting: false, 
      enableHiding: false,
    },
    {
      accessorKey: "rentalId", // Matches backend response
      header: (info) => <SortedHeader header={info.header} label="Rental ID" />,
    },
    {
      accessorKey: "customerName", // FIXED: Was "customer"
      header: (info) => <SortedHeader header={info.header} label="Customer Name" />,
    },
    {
      accessorKey: "branchName", // FIXED: Was "branch"
      header: (info) => <SortedHeader header={info.header} label="Branch" />,
    },
    {
      accessorKey: "status",
      header: (info) => <SortedHeader header={info.header} label="Status" />,
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        const statusColors = {
          Active: "bg-green-100 text-green-700 border-green-200",
          Canceled: "bg-red-100 text-red-700 border-red-200",
          Completed: "bg-blue-100 text-blue-700 border-blue-200",
          Pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
          Confirmed: "bg-purple-100 text-purple-700 border-purple-200",
        };
        return (
          <span
            className={cn(
              "inline-flex rounded-full px-3 py-1 text-xs",
              statusColors[status as keyof typeof statusColors],
            )}
          >
            {status}
          </span>
        );
      },
    },
    {
      accessorKey: "startDate",
      header: (info) => (
        <SortedHeader header={info.header} label="Start Date" />
      ),
      cell: ({ row }) => (
        <div className="text-slate-700">{row.getValue("startDate")}</div>
      ),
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
    {
      accessorKey: "amount",
      header: (info) => <SortedHeader header={info.header} label="Amount" />,
      cell: ({ row }) => (
        <div className="font-medium text-slate-700">
          {row.getValue("amount")}
        </div>
      ),
    },
    {
      id: "actions",
      header: (info) => <SortedHeader header={info.header} label="Actions" />,
      cell: ({ row }) => { 
        const rental = row.original; 
        const handleDelete = () => {
          if (window.confirm("Are you sure you want to delete this rental?")) {
            deleteRental(rental?.id);
          }
        };

        return (
          <div className="flex items-center gap-1">
            {/* VIEW MODE */}
            <PermissionWrapper section="rentals" action="view">
              <AddNewRentalModal 
                mode="view" 
                initialData={rental} 
                triggerButton={
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg bg-[#F0F0F0] hover:bg-slate-200">
                    <IoMdEye className="h-8 w-8 text-black" />
                  </Button>
                }
              />
            </PermissionWrapper>

            {/* EDIT MODE */}
            <PermissionWrapper section="rentals" action="edit">
              <AddNewRentalModal 
                mode="edit" 
                initialData={rental} 
                triggerButton={
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg bg-rv-bgEdit hover:bg-blue-200">
                    <RiEditBoxFill className="h-6 w-6 text-rv-edit " />
                  </Button>
                }
              />
            </PermissionWrapper>

            {/* DELETE */}
            <PermissionWrapper section="rentals" action="delete">
              <Button variant="ghost" size="icon" onClick={handleDelete}
               className="h-9 w-9 rounded-lg bg-red-100 hover:bg-red-200">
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
      <TableProvider data={data} columns={columns as any}>
        {() => <TableComponent isLoading={loading} />}
      </TableProvider>
    </div>
  );
}
