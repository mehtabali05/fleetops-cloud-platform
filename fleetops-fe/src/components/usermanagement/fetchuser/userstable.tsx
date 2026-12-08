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
import { useDeleteUser } from "@/hooks/useUserQueries";
import type { User } from "@/services/user.service";
import { BiSolidTrash } from "react-icons/bi";
import { RiEditBoxFill } from "react-icons/ri";
import { AddUserModal } from "@/components/modals/createusers.modal";
import { IoMdEye } from "react-icons/io";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";
// import toast from "react-hot-toast";

interface UserManagementTableProps {
  data?: User[];
  isLoading?: boolean;
}

const formatRoleLabel = (role: string) =>
  role.charAt(0).toUpperCase() + role.slice(1);

const formatStatusLabel = (status: string) =>
  status.charAt(0).toUpperCase() + status.slice(1);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
});

export function UserManagementTable({ 
    data = [],
    isLoading = false,
}: UserManagementTableProps) {
  const { mutate: deleteUser } = useDeleteUser();

  const columns: ColumnDef<User>[] = useMemo(() => [
    {
      id: "select",
      header: (info) => <Checkbox {...checkBoxProps(info)} />,
      cell: (info) => <Checkbox {...checkBoxProps(info)} />,
      enableSorting: false,
      enableHiding: false,
      size: 50,
    },
    {
      accessorKey: "userId",
      header: (info) => <SortedHeader header={info.header} label="User ID" />,
      cell: ({ row }) => (
        <div className="font-mono text-sm text-slate-900 font-semibold">
          {row.getValue("userId")}
        </div>
      ),
      size: 100,
    },
    {
      accessorKey: "fullName",
      header: (info) => <SortedHeader header={info.header} label="Full Name" />,
      cell: ({ row }) => (
        <div className="font-medium text-slate-900">
          {row.getValue("fullName")}
        </div>
      ),
      size: 180,
    },
    {
      accessorKey: "email",
      header: (info) => <SortedHeader header={info.header} label="Email" />,
      cell: ({ row }) => (
        <div className="text-sm text-slate-700 max-w-62.5 truncate">
          {row.getValue("email")}
        </div>
      ),
      size: 280,
    },
    {
      accessorKey: "role",
      header: (info) => <SortedHeader header={info.header} label="Role" />,
      cell: ({ row }) => {
        const role = row.getValue("role") as string;
        const roleColors: Record<string, string> = {
          admin: "bg-blue-100 text-blue-800 border-blue-200",
          manager: "bg-orange-100 text-orange-800 border-orange-200",
          technician: "bg-green-100 text-green-800 border-green-200",
          user: "bg-gray-100 text-gray-800 border-gray-200",
        };
        return (
          <Badge 
            variant="outline" 
            className={cn(
              "px-3 py-1 text-xs font-semibold",
              roleColors[role] || "bg-slate-100 text-slate-800 border-slate-200"
            )}
          >
            {formatRoleLabel(role)}
          </Badge>
        );
      },
      size: 120,
    },
      {
        accessorKey: "branchName",
        header: (info) => <SortedHeader header={info.header} label="Branch" />,
        cell: ({ row }) => (
          <div className="text-sm text-slate-700 font-medium">
            {row.original.branchName || "N/A"}
          </div>
        ),
        size: 160,
      },
    {
      accessorKey: "status",
      header: (info) => <SortedHeader header={info.header} label="Status" />,
      cell: ({ row }) => {
        // const status = row.getValue("status") as string;
        const status = row.original.status;
        return (
          <Badge 
            variant={status === "active" ? "default" : "outline"}
            className={cn(
              "px-3 py-1 text-xs font-semibold",
              status === "active" ? "bg-green-100 text-green-800 border-green-200" : "bg-slate-100 text-slate-800 border-slate-200"
            )}
          >
            {formatStatusLabel(status)}
          </Badge>
        );
      },
      size: 110,
    },
      {
        accessorKey: "createdAt",
        header: (info) => <SortedHeader header={info.header} label="Created Date" />,
        cell: ({ row }) => (
          <div className="text-sm text-slate-700">
            {formatDate(row.original.createdAt)}
          </div>
        ),
        size: 130,
      },
          {
      id: "actions", 
      header: (info) => <SortedHeader header={info.header} label="Actions" />,
      cell: ({row}) => {
        const user = row.original;
        const handleDelete = () => {
          if (window.confirm("Are you sure you want to delete this user?")) {
            deleteUser(user?.id);
          }
        };
        return (
          <div className="flex items-center gap-1">
            {/* VIEW MODE */}
            <PermissionWrapper section="users" action="view">
              <AddUserModal 
                mode="view" 
                initialData={user} 
                triggerButton={
                  <Button
                    variant="ghost" 
                    size="icon"
                    className="h-9 w-9 rounded-lg bg-slate-100 hover:bg-slate-200"
                  >
                    <IoMdEye className="h-8 w-8 text-black" />
                  </Button>
                }
              />
            </PermissionWrapper>

            {/* EDIT MODE */}
            <PermissionWrapper section="users" action="edit">
              <AddUserModal 
                mode="edit" 
                initialData={user} 
                triggerButton={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-lg bg-blue-100 hover:bg-blue-200"
                  >
                    <RiEditBoxFill className="h-6 w-6 text-rvblue " />
                  </Button>
                }
              />
            </PermissionWrapper>
            {/* DELETE */}
            <PermissionWrapper section="users" action="delete">
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-lg bg-red-100 hover:bg-red-200"
                onClick={handleDelete}
              >
                <BiSolidTrash className="h-6 w-6 text-red-600" />
              </Button>
            </PermissionWrapper>
          </div>
        );
    },
    },
  ], [deleteUser]); 

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
      <TableProvider data={data} columns={columns as ColumnDef<any, any>[]}>
        {() => <TableComponent isLoading={isLoading} />}
      </TableProvider>
    </div>
  );
}