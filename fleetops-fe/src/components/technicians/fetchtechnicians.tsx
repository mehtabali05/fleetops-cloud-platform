import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { TechnicianManagementTable } from "./technicianstable";

export const TechnicianManagementPage = () => {
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");

  const [filters, setFilters] = useState({
    role: "all",
    status: "all",
    search: "",
  });

  const handleApplyFilters = (newRole: string, newStatus: string) => {
    setFilters({ ...filters, role: newRole, status: newStatus });
  };

  return (
    <div className="space-y-6 p-4">
      {/* Filter Bar */}
      <div className="bg-white w-full rounded-3xl shadow-sm p-4 border border-slate-100">
        <div className="w-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-2xl">
            {/* Role Filter */}
            <Select
              value={role}
              onValueChange={(value) => {
                setRole(value);
                handleApplyFilters(value, status);
              }}
            >
              <SelectTrigger className="w-60 rounded-xl px-4 py-6 bg-[#F8FAFC] border-none shadow-none text-slate-600 font-medium">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-slate-200">
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="General Repair">General Repair</SelectItem>
                <SelectItem value="Electrical">Electrical</SelectItem>
                <SelectItem value="Plumbing">Plumbing</SelectItem>
                <SelectItem value="Inspection">Inspection</SelectItem>
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value);
                handleApplyFilters(role, value);
              }}
            >
              <SelectTrigger className="w-60 rounded-xl px-4 py-6 bg-[#F8FAFC] border-none shadow-none text-slate-600 font-medium">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-slate-200">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Working">Working</SelectItem>
                <SelectItem value="On Break">On Break</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button className="bg-[#AEE4F2] hover:bg-[#92d3e4] text-[#1E293B] font-bold py-6 px-6 rounded-2xl border-none shadow-none flex gap-2">
            <Plus className="size-5" />
            Add Technician
          </Button>
        </div>
      </div>

      {/* Table Section */}
      <TechnicianManagementTable filters={filters} />
    </div>
  );
};