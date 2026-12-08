import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserManagementTable } from "@/components/usermanagement/fetchuser/userstable";
import { AddUserModal } from "@/components/modals/createusers.modal";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";
import { useBranches } from "@/hooks/useBranchQueries";
import { useUsers } from "@/hooks/useUserQueries";

interface FilterOption {
  label: string;
  value: string;
}

export const UserManagementPage = () => {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    role: "all",
    branch: "all",
    status: "all",
    search: searchParams.get("search") || "",
  });

  useEffect(() => {
    const search = searchParams.get("search") || "";
    setFilters((prev) => ({ ...prev, search }));
  }, [searchParams]);

  const { data: branches = [] } = useBranches();
  const { data: users = [], isLoading } = useUsers(filters);
  // const {mutate: create, isPending} = useCreateUser();

  const roles: FilterOption[] = [
    { label: "Manager", value: "manager" },
    { label: "Technician", value: "technician" },
  ];

  const statuses: FilterOption[] = [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
  ];


  return (
    <div className="space-y-6">
      <div className="bg-white w-full rounded-3xl shadow-sm ring-1 ring-slate-100 p-4 border border-slate-50">
        <div className="w-full flex flex-wrap items-center justify-between gap-3">
          {/* Role Filter */}
          <Select
            value={filters.role}
            onValueChange={(value) => {
              setFilters((prev) => ({ ...prev, role: value }))
            }}
          >
            <SelectTrigger className="flex-1 rounded-lg px-4 py-5  bg-rv-white shadow-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-slate-200">
              <SelectItem value="all">All Roles</SelectItem>
              {roles.map((roleOption) => (
                <SelectItem key={roleOption.value} value={roleOption.value}>
                  {roleOption.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Branch Filter */}
          <Select
            value={filters.branch}
            onValueChange={(value) => {
              setFilters((prev) => ({ ...prev, branch: value }))
            }}
          >
            <SelectTrigger className="flex-1 rounded-lg px-4 py-5  bg-rv-white shadow-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-slate-200">
              <SelectItem value="all">All Branches</SelectItem>
              {branches.map((branch) => (
                <SelectItem key={branch.id} value={branch.id}>
                  {branch.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status Filter */}
          <Select
            value={filters.status}
            onValueChange={(value) => {
              setFilters((prev) => ({ ...prev, status: value }))
            }}
          >
            <SelectTrigger className="flex-1 rounded-lg px-4 py-5  bg-rv-white shadow-none">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-slate-200">
              <SelectItem value="all">All Status</SelectItem>
              {statuses.map((statusOption) => (
                <SelectItem key={statusOption.value} value={statusOption.value}>
                  {statusOption.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2">
            <PermissionWrapper section="users" action="create">
              <AddUserModal />
            </PermissionWrapper>
          </div>
          {/* <AddUserModal
            branches={branches}
            onSubmit={(userData) => create(userData)}
            isSubmitting={isPending}
          /> */}

        </div>
      </div> 

      {/* Table would go here */}

      <UserManagementTable data={users} isLoading={isLoading} />

    </div>
  );
};