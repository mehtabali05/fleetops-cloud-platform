import { type ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { TableProvider } from "@/providers/table.provider";
import {
  TableComponent,
  SortedHeader,
} from "@/components/common/tablecomponent";

import { cn } from "@/lib/utils";
import { BranchDetailsModal } from "@/components/modals/branchdetails.modal";
import { RiEditBoxFill } from "react-icons/ri";
import { BiSolidTrash } from "react-icons/bi";
import { useNavigate } from "react-router-dom";
import { useDeleteBranch } from "@/hooks/useBranchQueries";


type Branch = {
  id: string;
  branchName: string;
  location: string;
  status: "Active" | "Closed";
  totalRentals: number;
  revenue: string;
  activeServices: number;
  partsSales: string;
  permissions: string;
};

type Props = {
  branches: any[];
  loading: boolean;
  refetch: () => void;
};

export const BranchManagementTable = ({ branches, loading }: Props) => {
  const navigate = useNavigate();


  const data: Branch[] = useMemo(() => {
    return branches.map((b: any) => {

      const permissionsArr: string[] = [];
      if (b.accessRentals) permissionsArr.push("Rentals");
      if (b.accessSales) permissionsArr.push("Sales");
      if (b.accessServiceAndMaintenance) permissionsArr.push("Service");
      if (b.accessPartInventory) permissionsArr.push("Parts");

      const permissions = permissionsArr.length ? permissionsArr.join(" + ") : "None";

      return {
        id: b.id,
        branchName: b.name,
        location: `${b.city}, ${b.state}`,
        status: b.status === "active" ? "Active" : "Closed",
        totalRentals: b.totalRentals || 0,
        revenue: `$${parseFloat(b.revenue || "0").toLocaleString()}`,
        activeServices: b.activeServices || 0,
        partsSales: `$${parseFloat(b.partsSales || "0").toLocaleString()}`,

        // 🔹 Use dynamic permissions instead of hardcoded ones
        permissions,
      };
    });
  }, [branches]);

  // Remove internal filtering to rely on parent/backend filtering
  const filteredBranches = data;

  const { mutate: deleteBranch } = useDeleteBranch();
  const columns: ColumnDef<Branch>[] = [
    {
      accessorKey: "branchName",
      header: (info) => (
        <SortedHeader header={info.header} label="Branch Name" />
      ),
      cell: ({ row }) => (
        <div className="font-medium text-black">
          {row.getValue("branchName")}
        </div>
      ),
    },
    {
      accessorKey: "location",
      header: (info) => <SortedHeader header={info.header} label="Location" />,
      cell: ({ row }) => (
        <div className="text-[#837B7B] ">{row.getValue("location")}</div>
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
      accessorKey: "totalRentals",
      header: (info) => (
        <SortedHeader header={info.header} label="Total Rentals" />
      ),
      cell: ({ row }) => (
        <div className="text-black">{row.getValue("totalRentals")}</div>
      ),
    },
    {
      accessorKey: "revenue",
      header: (info) => <SortedHeader header={info.header} label="Revenue" />,
      cell: ({ row }) => (
        <div className="font-medium text-black">{row.getValue("revenue")}</div>
      ),
    },
    {
      accessorKey: "activeServices",
      header: (info) => (
        <SortedHeader header={info.header} label="Active Services" />
      ),
      cell: ({ row }) => (
        <div className="text-black">{row.getValue("activeServices")}</div>
      ),
    },
    {
      accessorKey: "partsSales",
      header: (info) => (
        <SortedHeader header={info.header} label="Parts Sales" />
      ),
      cell: ({ row }) => (
        <div className="text-black">{row.getValue("partsSales")}</div>
      ),
    },
    {
      accessorKey: "permissions",
      header: (info) => (
        <SortedHeader header={info.header} label="Permissions" />
      ),
      // cell: ({ row }) => (
      //   <Select defaultValue={row.getValue("permissions")}>
      //     <SelectTrigger className="w-45 rounded-lg shadow-none text-black border-none! bg-[#F0F0F0] text-sm">
      //       <SelectValue />
      //     </SelectTrigger>
      //     <SelectContent className="rounded-xl">
      //       <SelectItem value="Rentals Only">Rentals Only</SelectItem>
      //       <SelectItem value="Rentals + Sales">Rentals + Sales</SelectItem>
      //       <SelectItem value="Rentals + Sales + Service">Rentals + Sales + Service</SelectItem>
      //       <SelectItem value="Rentals + Sales + Service + Parts">Rentals + Sales + Service + Parts</SelectItem>
      //     </SelectContent>
      //   </Select>
      // ),
      cell: ({ row }) => {
        const currentPermissions = row.getValue("permissions") as string;

        // Split the permissions dynamically and show them as one option
        const permissionOptions = [
          "Rentals",
          "Sales",
          "Service",
          "Parts",
        ];

        // Generate combinations dynamically if needed
        const combinations: string[] = [];
        for (let i = 1; i <= permissionOptions.length; i++) {
          // Generate all combinations with i items
          const combine = (arr: string[], k: number): string[][] => {
            if (k === 0) return [[]];
            if (!arr.length) return [];
            const [first, ...rest] = arr;
            const withFirst = combine(rest, k - 1).map(c => [first, ...c]);
            const withoutFirst = combine(rest, k);
            return [...withFirst, ...withoutFirst];
          };
          combinations.push(...combine(permissionOptions, i).map(c => c.join(" + ")));
        }

        return (
          <Select defaultValue={currentPermissions}>
            <SelectTrigger className="w-45 rounded-lg shadow-none text-black border-none! bg-[#F0F0F0] text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {combinations.map((perm, idx) => (
                <SelectItem key={idx} value={perm}>
                  {perm}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      }
    },
    {
      id: "actions",
      header: (info) => <SortedHeader header={info.header} label="Actions" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <BranchDetailsModal branch={row.original} />
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-lg bg-rv-bgEdit hover:bg-blue-200 cursor-pointer"
            onClick={() => {
              console.log("ID table: ", row.original.id);
              navigate(`/branches/edit/${row.original.id}`)
            }}
          >
            <RiEditBoxFill className="h-4 w-4 text-rv-edit" />
          </Button>

          {/* DELETE BUTTON */}
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-lg bg-red-100 hover:bg-red-200n cursor-pointer"
            onClick={async () => {
              if (window.confirm("Delete this branch?")) {
                // Standard Method: Pass the ID and use callbacks for feedback
                deleteBranch(row.original.id);
              }
            }}
          >
            <BiSolidTrash className="h-6 w-6 text-red-600" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="overflow-hidden mt-6 rounded-2xl bg-white ">
      <div>
        <TableProvider
          data={filteredBranches}
          columns={columns as ColumnDef<any, any>[]}
        >
          {() => <TableComponent isLoading={loading} />}
        </TableProvider>
      </div>
    </div>
  );
};
