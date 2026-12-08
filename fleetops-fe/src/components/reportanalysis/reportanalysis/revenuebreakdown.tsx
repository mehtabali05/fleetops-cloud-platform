import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface RevenueSegment {
  name: string;
  value: number;
  color: string;
  label?: string;
}

interface RevenueBreakdownProps {
  title?: string;
  segments: RevenueSegment[];
  height?: number;
}

export function RevenueBreakdown({
  title = "Revenue Breakdown",
  segments,
  height = 400,
}: RevenueBreakdownProps) {

  return (
    <div className="rounded-3xl bg-white p-6 w-full shadow-sm ring-1 ring-slate-200">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-slate-700 mb-4">{title}</h2>

        {/* Legend with values */}
        <div className="flex flex-wrap gap-4 mb-8">
          {segments.map((segment) => (
            <div
              key={segment.name}
              className="flex items-center gap-3 min-w-[100px]"
            >
              <div
                className="h-4 w-4 rounded-full flex-shrink-0"
                style={{ backgroundColor: segment.color }}
              />
              <div>
                <div
                  className="font-medium text-slate-800"
                  style={{ color: segment.color }}
                >
                  {segment.name}
                </div>
                <div className="text-sm text-slate-600">
                  ${segment.value.toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chart Container */}
      <div className="relative">
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Pie
              data={segments}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
              cornerRadius={8}
            >
              {segments.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                }}
              />
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center labels */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          {segments.slice(0, 2).map((segment) => (
            <div key={segment.name} className="text-center">
              <div
                className="text-lg font-bold mb-1"
                style={{ color: segment.color }}
              >
                ${segment.value.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 uppercase tracking-wide">
                {segment.name}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
