import { useMemo } from "react";
import {
  Area,
  AreaChart,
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

const data = [
  { month: "Jan", revenue: 300 },
  { month: "Feb", revenue: 350 },
  { month: "Mar", revenue: 480 },
  { month: "Apr", revenue: 520 },
  { month: "May", revenue: 470 },
  { month: "Jun", revenue: 360 },
  { month: "Jul", revenue: 100 },
];

export function RevenueTrends({ data: externalData, year = "2025", onYearChange }: { data?: any[], year?: string, onYearChange?: (year: string) => void }) {
  const currentYear = new Date().getFullYear();
  const years = useMemo(() => {
    const arr = [];
    for (let y = currentYear + 1; y >= 2023; y--) {
      arr.push(y.toString());
    }
    return arr;
  }, [currentYear]);

  const displayData = externalData || data;

  return (
    <div className="w-full rounded-2xl bg-white ring-1 ring-slate-100">
      <div className="mb-6 flex items-start justify-between p-6">
        <div>
          <h2 className="text-xl font-OutfitSemibold text-rvblue ">
            Revenue Trends
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Last 7 months performance
          </p>
        </div>

        <Select value={year} onValueChange={onYearChange}>
          <SelectTrigger className="w-35 border-none border-nonerounded-lg  shadow-none bg-rv-white ">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map(y => (
              <SelectItem key={y} value={y}>{y} Year</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <ResponsiveContainer width="100%" height={300} className={"pr-6"}>
        <AreaChart data={displayData}>
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#F5B27D" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#F5B27D" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis
            dataKey="month"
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
            domain={[0, 600]}
            ticks={[0, 150, 300, 450, 600]}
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
            dataKey={externalData ? "totalRevenue" : "revenue"}
            stroke="#F5B27D"
            strokeWidth={3}
            fill="url(#colorRevenue)"
            dot={{ fill: "#F5B27D", strokeWidth: 2, r: 5 }}
            activeDot={{ r: 7 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
