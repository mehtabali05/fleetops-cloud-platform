import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CustomerManagementTable } from "@/components/customers/customerstable";
import { AddCustomerModal } from "@/components/modals/createcustomers.modal";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";
import { useSearchParams } from "react-router-dom";

export const CustomerManagementPage = () => {
  const [searchParams] = useSearchParams();
  const [customerType, setCustomerType] = useState("all");
  const [status, setStatus] = useState("all");

  const filters = {
    customerType,
    status,
    search: searchParams.get("search") || "",
  };

  return (
    <div className="space-y-6 ">
      {/* Filter Bar */}
      <div className="bg-white w-full rounded-xl  p-4 border border-slate-100">
        <div className="w-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-2xl">
            {/* Role Filter (Replicated from image) */}
            <Select
              value={customerType}
              onValueChange={(value) => {
                setCustomerType(value);
              }}
            >
              <SelectTrigger className="w-60 rounded-xl px-4 py-6 bg-[#F8FAFC] border-none shadow-none text-slate-600 font-medium cursor-pointer">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-slate-200">
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="vip">VIP</SelectItem>
                <SelectItem value="regular">Regular</SelectItem>
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value);
              }}
            >
              <SelectTrigger className="w-60 rounded-xl px-4 py-6 bg-[#F8FAFC] border-none shadow-none text-slate-600 font-medium cursor-pointer">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-slate-200">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <PermissionWrapper section="users" action="create">
            <AddCustomerModal />
          </PermissionWrapper>
        </div>
      </div>

      {/* Table Section */}
      <CustomerManagementTable filters={filters} /> 
    </div>
  );
};