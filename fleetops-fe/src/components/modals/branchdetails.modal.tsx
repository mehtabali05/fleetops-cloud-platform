import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { Button } from "@/components/ui/button";
import { IoMdEye } from "react-icons/io";

// Fixed: Aligned property names with the Table data
type Branch = {
  branchName: string; // Changed from 'name'
  location: string;
  status: "Active" | "Closed";
  totalRentals: number;
  revenue: string;
  activeServices: number;
  partsSales: string; // Changed from 'partSales'
};

const revenueData = [
  { month: "Jan", revenue: 40000 },
  { month: "Feb", revenue: 65000 },
  { month: "Mar", revenue: 72000 },
  { month: "Apr", revenue: 75000 },
  { month: "May", revenue: 74000 },
  { month: "Jun", revenue: 60000 },
  { month: "Jul", revenue: 55000 },
];

interface BranchDetailsModalProps {
  branch: Branch;
}

export function BranchDetailsModal({ branch }: BranchDetailsModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog modal open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild className="cursor-pointer">
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-lg bg-[#F0F0F0] hover:bg-slate-200"
        >
          <IoMdEye className="h-6 w-6  text-black" />
        </Button>
      </DialogTrigger>

      <DialogContent className=" rounded-3xl p-8">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-slate-700">
            {/* Fixed: Use branchName */}
            Branch Details - {branch.branchName}
          </DialogTitle>
        </DialogHeader>

        {/* Location & Status */}
        <div className="mt-4 flex items-center gap-8">
          <div>
            <p className="text-sm text-slate-500">Location</p>
            <p className="mt-1 font-semibold text-slate-800">
              {branch.location}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Status</p>
            <span
              className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${branch.status === "Active"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
                }`}
            >
              {branch.status}
            </span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mt-6 grid grid-cols-4 gap-4">
          <div className="rounded-2xl bg-pink-50 p-4 flex flex-col justify-between h-[120px]">
            <p className="text-xs text-slate-500">Total Rentals</p>
            <p className="mt-2 text-sm font-bold text-slate-800">
              ${branch.totalRentals}
            </p>
          </div>

          <div className="rounded-2xl bg-blue-50 p-4 flex flex-col justify-between h-[120px]">
            <p className="text-xs text-slate-500">Revenue</p>
            <p className="mt-2 text-sm font-bold text-slate-800">
              ${branch.revenue}
            </p>
          </div>

          <div className="rounded-2xl bg-green-50 p-4 flex flex-col justify-between h-[120px]">
            <p className="text-xs text-slate-500">Active Services</p>
            <p className="mt-2 text-sm font-bold text-slate-800">
              ${branch.activeServices}
            </p>
          </div>

          <div className="rounded-2xl bg-orange-50 p-4 flex flex-col justify-between h-[120px]">
            <p className="text-xs text-slate-500">Part Sales</p>
            <p className="mt-2 text-sm font-bold text-slate-800">
              {/* Fixed: Use partsSales */}
              ${branch.partsSales}
            </p>
          </div>
        </div>

        {/* Chart (unchanged) */}
        <div className="mt-6">
          <h3 className="mb-4 font-semibold text-slate-700">
            Monthly Revenue Trend
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient
                  id="colorRevenueBranch"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#F5B27D" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#F5B27D" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey="month"
                stroke="#94A3B8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#94A3B8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                domain={[0, 80000]}
                ticks={[0, 20000, 40000, 60000, 80000]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #E2E8F0",
                  borderRadius: "12px",
                  padding: "8px 12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#F5B27D"
                strokeWidth={2}
                fill="url(#colorRevenueBranch)"
                dot={{ fill: "#F5B27D", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </DialogContent>
    </Dialog>
  );
}