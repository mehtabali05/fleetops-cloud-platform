import { type ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import { TableProvider } from "@/providers/table.provider";
import {
  TableComponent,
  SortedHeader,
  checkBoxProps,
} from "@/components/common/tablecomponent";
import { cn } from "@/lib/utils";
import { useDeleteRVListing } from "@/hooks/useRvListingQueries";
import { AddNewRVListingModal } from "@/components/modals/createlisting.modal";
import { IoMdEye } from "react-icons/io";
import { RiEditBoxFill } from "react-icons/ri";
import { BiSolidTrash } from "react-icons/bi";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";

type RVSale = {
  id: string;
  rvId: string;
  branch: string;
  rvModel: string;
  category: string;
  status: "Available" | "Sold" | "Reserved";
  listedDate: string;
  saleDate: string;
  price: string;
};


interface RVSalesManagementTableProps {
  search?: string;
  listings?: any[];
  isLoading?: boolean;
}

export function RVSalesManagementTable({ listings = [], isLoading = false }: RVSalesManagementTableProps) {
  const { mutate: deleteListing } = useDeleteRVListing();

  const [statusFilter, _setStatusFilter] = useState<
    "all" | "Available" | "Sold" | "Reserved"
  >("all");

  const filteredSales = useMemo(() => {
    return listings
      .map((item) => ({
        ...item,
        displayId: item.rvListingId,
        branch: item.branch || "-",
        status: item.status === "available" ? "Available"
          : item.status === "sold" ? "Sold"
            : "Reserved",
        displayPrice: `$${item.price || "0.00"}`,
      }))
      .filter((sale) => statusFilter === "all" || sale.status === statusFilter);
  }, [listings, statusFilter]);

  const columns: ColumnDef<RVSale>[] = [
    {
      id: "select",
      header: (info) => <Checkbox {...checkBoxProps(info)} />,
      cell: (info) => <Checkbox {...checkBoxProps(info)} />,
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "displayId",
      header: (info) => <SortedHeader header={info.header} label="RV ID" />,
      cell: ({ row }) => (
        <div className="font-medium text-slate-800">{row.getValue("displayId")}</div>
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
      accessorKey: "rvModel",
      header: (info) => <SortedHeader header={info.header} label="RV Model / Type" />,
      cell: ({ row }) => (
        <div className="text-slate-700 max-w-50 truncate">
          {row.getValue("rvModel")}
        </div>
      ),
    },
    {
      accessorKey: "category",
      header: (info) => <SortedHeader header={info.header} label="Category" />,
      cell: ({ row }) => (
        <div className="text-slate-700">{row.getValue("category")}</div>
      ),
    },
    {
      accessorKey: "status",
      header: (info) => <SortedHeader header={info.header} label="Status" />,
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        const statusColors = {
          Available: "bg-green-100 text-green-700",
          Sold: "bg-orange-100 text-orange-700",
          Reserved: "bg-blue-100 text-blue-700",
        };
        return (
          <span
            className={cn(
              "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
              statusColors[status as keyof typeof statusColors],
            )}
          >
            {status}
          </span>
        );
      },
    },
    {
      accessorKey: "listedDate",
      header: (info) => (
        <SortedHeader header={info.header} label="Listed Date" />
      ),
      cell: ({ row }) => (
        <div className="text-slate-700">{row.getValue("listedDate")}</div>
      ),
    },
    {
      accessorKey: "saleDate",
      header: (info) => <SortedHeader header={info.header} label="Sale Date" />,
      cell: ({ row }) => (
        <div className="text-slate-700">{row.getValue("saleDate")}</div>
      ),
    },
    {
      accessorKey: "price",
      header: (info) => <SortedHeader header={info.header} label="Price" />,
      cell: ({ row }) => (
        <div className="font-bold text-slate-800">{row.getValue("price")}</div>
      ),
    },
    {
      id: "actions",
      header: (info) => <SortedHeader header={info.header} label="Actions" />,
      cell: ({ row }) => {
        const rvSales = row.original;
        const handleDelete = () => {
          if (window.confirm("Are you sure you want to delete this RV?")) {
            deleteListing(rvSales?.id);
          }
        }

        return (<div className="flex items-center gap-1">
          {/* VIEW MODE */}
          <PermissionWrapper section="rv_sales" action="view">
            <AddNewRVListingModal
              mode="view"
              initialData={rvSales}
              triggerButton={
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg bg-[#F0F0F0] hover:bg-slate-200">
                  <IoMdEye className="h-8 w-8 text-black" />
                </Button>
              }
            />
          </PermissionWrapper>

          {/* EDIT MODE */}
          <PermissionWrapper section="rv_sales" action="edit">
            <AddNewRVListingModal
              mode="edit"
              initialData={rvSales}
              triggerButton={
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg bg-rv-bgEdit hover:bg-blue-200">
                  <RiEditBoxFill className="h-6 w-6 text-rv-edit " />
                </Button>
              }
            />
          </PermissionWrapper>

          {/* DELETE */}
          <PermissionWrapper section="rv_sales" action="delete">
            <Button variant="ghost" size="icon" onClick={handleDelete}
              className="h-9 w-9 rounded-lg bg-red-100 hover:bg-red-200">
              <BiSolidTrash className="h-6 w-6 text-red-600" />
            </Button>
          </PermissionWrapper>
        </div>)
      },
    },
  ];

  return (
    <div className="overflow-hidden mt-6 rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
      <TableProvider
        data={filteredSales}
        columns={columns as ColumnDef<any, any>[]}
      >
        {() => <TableComponent isLoading={isLoading} />}
      </TableProvider>
    </div>
  );
}
