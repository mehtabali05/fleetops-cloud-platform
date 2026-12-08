import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TechnicianManagementTable } from "@/components/technicians/technicianstable";
import { AddTechnicianModal } from "@/components/modals/createtechnicians.modal";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";
import { useSearchParams } from "react-router-dom";

export const TechnicianManagementPage = () => {
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");

  const filters = {
    role,
    status,
    search: searchParams.get("search") || "",
  };

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="bg-white w-full rounded-3xl p-4 border border-slate-100">
        <div className="w-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-2xl">
            {/* Role Filter */}
            <Select
              value={role}
              onValueChange={(value) => {
                setRole(value);
              }}
            >
              <SelectTrigger className="w-60 rounded-xl px-4 py-6 bg-[#F8FAFC] border-none shadow-none text-slate-600 font-medium">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-slate-200">
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="general_repair">General Repair</SelectItem>
                <SelectItem value="electrical">Electrical</SelectItem>
                <SelectItem value="plumbing">Plumbing</SelectItem>
                <SelectItem value="inspection">Inspection</SelectItem>
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value);
              }}
            >
              <SelectTrigger className="w-60 rounded-xl px-4 py-6 bg-[#F8FAFC] border-none shadow-none text-slate-600 font-medium">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-slate-200">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">In Active</SelectItem>
              </SelectContent>
            </Select>
          </div>


          <PermissionWrapper section="users" action="create">
            <AddTechnicianModal />
          </PermissionWrapper>

          {/* <Button className="bg-[#AEE4F2]  hover:bg-[#92d3e4] text-[#1E293B] font-bold py-6 px-8 rounded-lg border-none shadow-none flex gap-2">
            <BsFillPlusSquareFill className="w-3 h-3 size-10 " />
            Add Technician
          </Button> */}
        </div>
      </div>

      {/* Table Section */}
      <TechnicianManagementTable filters={filters} />
    </div>
  );
};