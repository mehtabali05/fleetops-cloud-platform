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
import { PartDetailsModal } from "@/components/modals/partsdetails.modal";
import { IoMdEye } from "react-icons/io";
import { RiEditBoxFill } from "react-icons/ri";
import { BiSolidTrash } from "react-icons/bi";
import { useDeletePartInventory, usePartsInventory } from "@/hooks/usePartInventoryQueries";
import { AddNewPartModal } from "@/components/modals/createparts.modal";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";
import { useSearchParams } from "react-router-dom";
type Part = {
  id: string;
  partId: string;
  partName: string;
  category: string;
  branch: string;
  stockQuantity: number;
  cost: string;
  salePrice: string;
  status: "In Stock" | "Low Stock" | "Out of Stock";
  description: string;
};


export function PartsInventoryTable() {
  const [searchParams] = useSearchParams();
  const filters = {
    search: searchParams.get("search") || undefined,
    branchId: searchParams.get("branch") || undefined,
    category: searchParams.get("category") || undefined,
    status: searchParams.get("status") || undefined,
  };

  const { data: parts = [], isLoading } = usePartsInventory(filters);
  const { mutate: deletePart } = useDeletePartInventory();

  const filteredParts = useMemo(() => {
    return parts
      .map((part) => ({
        ...part,
        partId: part.partId,
        partName: part.name || "-",
        branch: part.branch,
        category: part.category,
        status: part.status === "in stock" ? "In Stock"
          : part.status === "low stock" ? "Low Stock" : "Out of Stock",
        cost: `$${part.costPrice || "0.00"}`,
        salePrice: `$${part.salePrice || "0.00"}`,
        stockQuantity: part.quantity || "0",
        description: part.description || "-",
      }));
  }, [parts]);

  const [selectedPart, setSelectedPart] = useState<any>(null);
  const [showDetails, setShowDetails] = useState(false);

  const columns: ColumnDef<Part>[] = [
    {
      id: "select",
      header: (info) => <Checkbox {...checkBoxProps(info)} />,
      cell: (info) => <Checkbox {...checkBoxProps(info)} />,
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "partId",
      header: (info) => <SortedHeader header={info.header} label="Part ID" />,
      cell: ({ row }) => (
        <div className="font-medium text-slate-800">
          {row.getValue("partId")}
        </div>
      ),
    },
    {
      accessorKey: "partName",
      header: (info) => <SortedHeader header={info.header} label="Part Name" />,
      cell: ({ row }) => (
        <div className="text-slate-700 max-w-50 truncate">
          {row.getValue("partName")}
        </div>
      ),
    },
    {
      accessorKey: "category",
      header: (info) => <SortedHeader header={info.header} label="Category" />,
      cell: ({ row }) => {
        return <div className="text-slate-700">{row.getValue("category")}</div>;
      },
    },

    {
      accessorKey: "branch",
      header: (info) => <SortedHeader header={info.header} label="Branch" />,
      cell: ({ row }) => {
        return <div className="text-slate-700">{row.getValue("branch")}</div>;
      },
    },
    {
      accessorKey: "stockQuantity",
      header: (info) => (
        <SortedHeader header={info.header} label="Stock Quantity" />
      ),
      cell: ({ row }) => (
        <div className="text-slate-700 font-medium">
          {row.getValue("stockQuantity")}
        </div>
      ),
    },
    {
      accessorKey: "cost",
      header: (info) => <SortedHeader header={info.header} label="Cost" />,
      cell: ({ row }) => (
        <div className="text-slate-700">{row.getValue("cost")}</div>
      ),
    },
    {
      accessorKey: "salePrice",
      header: (info) => (
        <SortedHeader header={info.header} label="Sale Price" />
      ),
      cell: ({ row }) => (
        <div className="font-bold text-slate-800">
          {row.getValue("salePrice")}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: (info) => <SortedHeader header={info.header} label="Status" />,
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        const statusColors = {
          "In Stock": "bg-green-100 text-green-700",
          "Low Stock": "bg-orange-100 text-orange-700",
          "Out of Stock": "bg-red-100 text-red-700",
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
      id: "actions",
      header: () => <span className="text-slate-700">Actions</span>,
      cell: ({ row }) => {
        const part = row.original;
        const handleDelete = () => {
          if (window.confirm("Are you sure you want to delete this part?")) {
            deletePart(part.id);
          }
        };

        return (
          <div className="flex items-center gap-1">
            {/* VIEW */}
            <PermissionWrapper section="parts" action="view">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg hover:bg-slate-100"
                onClick={() => {
                  setSelectedPart(part);
                  console.log("Onclick: ", part);
                  setShowDetails(true);
                }}
              >
                <IoMdEye className="h-8 w-8 text-black" />
              </Button>
            </PermissionWrapper>

            {/* EDIT MODE */}
            <PermissionWrapper section="parts" action="edit">
              <AddNewPartModal
                mode="edit"
                initialData={part}
                triggerButton={
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg bg-rv-bgEdit hover:bg-blue-200">
                    <RiEditBoxFill className="h-6 w-6 text-rv-edit " />
                  </Button>
                }
              />
            </PermissionWrapper>

            {/* DELETE */}
            <PermissionWrapper section="parts" action="delete">
              <Button variant="ghost" size="icon" onClick={handleDelete}
                className="h-9 w-9 rounded-lg bg-red-100 hover:bg-red-200">
                <BiSolidTrash className="h-6 w-6 text-red-600" />
              </Button>
            </PermissionWrapper>
          </div>
        );
      },
      enableSorting: false,
    },
  ];

  return (
    <div className="overflow-hidden mt-6 rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
      <TableProvider
        data={filteredParts}
        columns={columns as ColumnDef<any, any>[]}
      >
        {() => <TableComponent isLoading={isLoading} />}
      </TableProvider>

      <PartDetailsModal
        part={selectedPart}
        isOpen={showDetails}
        onClose={() => {
          setShowDetails(false);
          setSelectedPart(null);
        }}
      />
    </div>
  );
}
