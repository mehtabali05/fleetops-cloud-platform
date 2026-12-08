import { type ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableProvider } from "@/providers/table.provider";
import {
  TableComponent,
  SortedHeader,
  checkBoxProps,
} from "@/components/common/tablecomponent";
import { Checkbox } from "@/components/ui/checkbox";
import { useCustomers, useDeleteCustomer } from "@/hooks/useCustomerQueries";
import type { Customer } from "@/services/customer.service";
import { AddCustomerModal } from "../modals/createcustomers.modal";
import { IoMdEye } from "react-icons/io";
import { RiEditBoxFill } from "react-icons/ri";
import { BiSolidTrash } from "react-icons/bi";

export function CustomerManagementTable({ 
  filters  
}: {
  filters: { status: string; customerType: string };
}) {
  const { data = [], isLoading } = useCustomers(filters);
  const {mutate: deleteCustomer}= useDeleteCustomer();

  const columns: ColumnDef<Customer>[] = useMemo(
    () => [
      {
        id: "select",
        header: (info) => <Checkbox {...checkBoxProps(info)} />,
        cell: (info) => <Checkbox {...checkBoxProps(info)} />,
        size: 50,
      },
      {
        accessorKey: "custId",
        header: (info) => <SortedHeader header={info.header} label="Cust ID" />,
        cell: ({ row }) => <div className="font-semibold">{row.getValue("custId")}</div>,
      },
      {
        accessorKey: "fullName",
        header: (info) => <SortedHeader header={info.header} label="Customer" />,
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-semibold text-[#1E293B]">{row.original.fullName}</span>
            <span className="text-xs text-slate-400">{row.original.email}</span>
          </div>
        ),
      },
      {
        accessorKey: "phoneNumber",
        header: (info) => <SortedHeader header={info.header} label="Phone Number" />,
        cell: ({ row }) => <div className="text-slate-600">{row.getValue("phoneNumber") || "-"}</div>,
      },
      {
        accessorKey: "totalRentals",
        header: (info) => <SortedHeader header={info.header} label="Total Rentals" />,
        cell: ({ row }) => <div className="text-slate-600 font-medium text-center md:text-left">{row.getValue("totalRentals")}</div>,
      },
      {
        accessorKey: "totalServices",
        header: (info) => <SortedHeader header={info.header} label="Total Services" />,
        cell: ({ row }) => <div className="text-slate-600 font-medium text-center md:text-left">{row.getValue("totalServices")}</div>,
      },
      {
        accessorKey: "status",
        header: (info) => <SortedHeader header={info.header} label="Status" />,
        cell: ({ row }) => {
          // const status = row.getValue("status") as string;
           const status = row.original.status;
          return (
            <Badge
              className={cn(
                "rounded-full px-4 py-1 font-medium border-none shadow-none text-[10px]",
                status === "active" && "bg-[#DCFCE7] text-[#166534] hover:bg-[#DCFCE7]",
                status === "inactive" && "bg-[#FEF3C7] text-[#92400E] hover:bg-[#FEF3C7]"
              )}
            >
              {status}
            </Badge>
          );
        },
      },
      {
        accessorKey: "lastVisitDate",
        header: (info) => <SortedHeader header={info.header} label="Last Visit Date" />,
        cell: ({ row }) => <div className="text-slate-600">{row.getValue("lastVisitDate") || "-"}</div>,
      },
            {
              id: "actions",
              header: "Actions",
              cell: ({row}) => {
                const customer = row.original;
      
                const handleDelete = () => {
                  if (window.confirm("Are you sure you want to delete this customer?")) {
                    deleteCustomer(customer.id);
                  }
                }
                 return (
                  <div className="flex items-center gap-1">
                    {/* ADD */}
                    <AddCustomerModal
                      mode="view"
                      initialData={customer}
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
                    {/* EDIT */}
                    <AddCustomerModal
                      mode="edit"
                      initialData={customer}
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
                    {/* DELETE */}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleDelete}
                      className="h-9 w-9 rounded-lg bg-red-100 hover:bg-red-200"
                    >
                      <BiSolidTrash className="h-6 w-6 text-red-600" />
                    </Button>
                  </div>
                );
              },
            },
    ],
    [deleteCustomer]
  );

  return (
    <div className="overflow-hidden rounded-xl bg-white border border-slate-50">
      <TableProvider data={data} columns={columns as ColumnDef<any, any>[]}>
        {() => <TableComponent isLoading={isLoading} />}
      </TableProvider>
    </div>
  );
}