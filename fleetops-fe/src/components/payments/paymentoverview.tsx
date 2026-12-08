import React from "react";
import { CheckCircle2, Wallet } from "lucide-react";
// import { Clock, CheckCircle2, Wallet } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useInvoiceStats } from "@/hooks/useInvoices";

interface OverviewCardProps {
  label: string;
  value: string | number;
  icon: React.ElementType;
  iconBg: string;
}

const OverviewCard = ({ label, value, icon: Icon, iconBg }: OverviewCardProps) => (
  <div className="flex-1 bg-[#F8FAFC] rounded-2xl p-8 flex items-center justify-between border border-slate-50/50">
    <div className="space-y-1">
      <p className="text-sm text-slate-400 font-medium">{label}</p>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
    </div>
    <div className={cn("p-3 rounded-xl text-white shadow-sm", iconBg)}>
      <Icon className="size-6 stroke-[2.5px]" />
    </div>
  </div>
);

export const PaymentOverview = () => {
  const { data, isLoading } = useInvoiceStats();

  return (
    <div className="bg-white rounded-2xl p-6 w-full">
      {/* Header with Filters */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4">
        <h2 className="text-xl font-bold text-[#1E3A5F]">Overview</h2>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <Select defaultValue="all-statuses">
            <SelectTrigger className="w-full md:w-55 bg-[#F1F5F9] border-none rounded-xl h-12 px-5 font-medium text-slate-600 shadow-none focus:ring-0">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-100">
              <SelectItem value="all-statuses">All Statuses</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>

          <Select defaultValue="all-types">
            <SelectTrigger className="w-full md:w-55 bg-[#F1F5F9] border-none rounded-xl h-12 px-5 font-medium text-slate-600 shadow-none focus:ring-0">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-100">
              <SelectItem value="all-types">All Types</SelectItem>
              <SelectItem value="rental">Rental</SelectItem>
              <SelectItem value="service">Service Job</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* <OverviewCard
          label="Pending Payments"
          value={isLoading ? "..." : `$${data?.pending}`}
          icon={Clock}
          iconBg="bg-[#4DD0E1]" // Brand Cyan
        /> */}
        <OverviewCard
          label="Paid This Year"
          value={isLoading ? "..." : `$${data?.paidThisYear}`}
          icon={CheckCircle2}
          iconBg="bg-[#F5A623]" // Brand Orange
        />
        <OverviewCard
          label="Total Invoices"
          value={isLoading ? "..." : data?.totalInvoices}
          icon={Wallet}
          iconBg="bg-[#4FC3F7]" // Slightly deeper Cyan/Blue
        />
      </div>
    </div>
  );
};

export default PaymentOverview;