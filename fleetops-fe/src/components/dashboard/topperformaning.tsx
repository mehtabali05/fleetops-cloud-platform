import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BranchPerformanceData {
  city: string;
  rentals: number;
}

interface TopPerformingBranchesProps {
  data?: BranchPerformanceData[];
  period: string;
  onPeriodChange: (period: string) => void;
}

export function TopPerformingBranches({ data: propData, period, onPeriodChange }: TopPerformingBranchesProps) {
  const chartData = propData || [];

  return (
    <div className="w-full rounded-2xl bg-white ring-1 ring-slate-100">
      <div className="mb-6 flex items-start justify-between p-6">
        <div>
          <h2 className="text-xl font-OutfitSemibold text-rvblue">
            Top Performing Branches
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Active rentals by location
          </p>
        </div>

        <Select value={period} onValueChange={onPeriodChange}>
          <SelectTrigger className="w-[140px] border-none border-nonerounded-lg  shadow-none bg-rv-white ">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="this-month">This Month</SelectItem>
            <SelectItem value="last-month">Last Month</SelectItem>
            <SelectItem value="this-year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ResponsiveContainer width="100%" height={300} className={"pr-6"}>
        <BarChart data={chartData}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#E2E8F0"
            vertical={false}
          />
          <XAxis
            dataKey="city"
            stroke="#64748B"
            fontSize={14}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#64748B"
            fontSize={14}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #E2E8F0",
              borderRadius: "12px",
              padding: "8px 12px",
            }}
            cursor={{ fill: "rgba(0,0,0,0.05)" }}
          />
          <Bar
            dataKey="rentals"
            fill="#C74036"
            radius={[8, 8, 0, 0]}
            maxBarSize={80}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
