import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DataPoint {
  month: string;
  [key: string]: string | number;
}

interface CategoryConfig {
  key: string;
  label: string;
  color: string;
}

interface RevenueTrendProps {
  title?: string;
  data: DataPoint[];
  categories: CategoryConfig[];
  height?: number;
  showGrid?: boolean;
  yAxisLabel?: string;
}

export function RevenueTrend({
  title = "Revenue Trend (Last 12 Months)",
  data,
  categories,
  height = 400,
  showGrid = true,
  yAxisLabel,
}: RevenueTrendProps) {
  return (
    <div className="rounded-3xl bg-white mt-4 p-6 shadow-sm ring-1 ring-slate-200">
      {/* Header with title and legend */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold text-rvblue ">{title}</h2>

        {/* Custom Legend */}
        <div className="flex flex-wrap gap-4">
          {categories.map((category) => (
            <div key={category.key} className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              <span
                className="text-sm font-medium"
                style={{ color: category.color }}
              >
                {category.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart
          data={data}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />}
          <XAxis
            dataKey="month"
            stroke="#64748b"
            style={{ fontSize: "14px" }}
            tickLine={false}
          />
          <YAxis
            stroke="#64748b"
            style={{ fontSize: "14px" }}
            tickLine={false}
            label={
              yAxisLabel
                ? {
                  value: yAxisLabel,
                  angle: -90,
                  position: "insideLeft",
                  style: { fontSize: "14px", fill: "#64748b" },
                }
                : undefined
            }
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              fontSize: "14px",
            }}
            formatter={(value) => {
              const amount =
                typeof value === "number"
                  ? value
                  : typeof value === "string"
                    ? Number(value)
                    : 0;
              return `$${(Number.isFinite(amount) ? amount : 0).toLocaleString()}`;
            }}
          />

          {categories.map((category) => (
            <Line
              key={category.key}
              type="monotone"
              dataKey={category.key}
              stroke={category.color}
              strokeWidth={2}
              dot={{ r: 4, fill: category.color }}
              activeDot={{ r: 6 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
