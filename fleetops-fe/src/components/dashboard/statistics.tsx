import { type LucideIcon, Download } from "lucide-react";
import { useState } from "react";
import statisticsImg from "/images/statistics_bg.png";

interface StatItem {
  label: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon: LucideIcon | React.FC<React.SVGProps<SVGSVGElement>> | string;
  iconBg: string;
  changeLabel?: string;
}

interface FilterConfig {
  dateRange?: {
    startDate: string;
    endDate: string;
    onDateChange?: (start: string, end: string) => void;
  };
  dropdown?: {
    label: string;
    options: string[];
    selectedValue: string;
    onChange?: (value: string) => void;
  };
  export?: {
    enabled: boolean;
    formats?: ("PDF" | "CSV" | "Excel")[];
    onExport?: (format: string) => void;
  };
}

interface StatisticsProps {
  title?: string;
  stats: StatItem[];
  backgroundGradient?: string;
  columns?: {
    default?: number;
    sm?: number;
    md?: number;
    lg?: number;
  };
  filters?: FilterConfig;
}

export function Statistics({
  title,
  stats,
  backgroundGradient = "from-blue-100 to-blue-200",
  columns = { default: 1, sm: 2, lg: 4 },
  filters,
}: StatisticsProps) {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [startDate, setStartDate] = useState(
    filters?.dateRange?.startDate || "",
  );
  const [endDate, setEndDate] = useState(filters?.dateRange?.endDate || "");
  const [selectedDropdown, setSelectedDropdown] = useState(
    filters?.dropdown?.selectedValue || "",
  );

  const handleExport = (format: string) => {
    filters?.export?.onExport?.(format);
    setShowExportMenu(false);
  };

  const handleDateChange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
    filters?.dateRange?.onDateChange?.(start, end);
  };

  const handleDropdownChange = (value: string) => {
    setSelectedDropdown(value);
    filters?.dropdown?.onChange?.(value);
  };

  const gridCols = `grid-cols-${columns.default} sm:grid-cols-${columns.sm || columns.default} md:grid-cols-${columns.md || columns.sm || columns.default} lg:grid-cols-${columns.lg || columns.md || columns.sm || columns.default}`;

  return (
    <div
      className={`rounded-3xl w-full bg-linear-to-br ${backgroundGradient} p-6 relative overflow-hidden`}
    >
      <img
        src={statisticsImg}
        className=" absolute top-0 left-0 object-center  w-full h-full "
      />

      {/* Diagonal stripes */}
      <div className="absolute inset-0 opacity-30">
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,0.4) 35px, rgba(255,255,255,0.4) 70px)",
          }}
        />
      </div>

      {/* Header with filters */}
      <div className="relative mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          {title && (
            <h2 className="text-2xl font-OutfitSemibold  text-rvblue ">
              {title}
            </h2>
          )}

          {/* Date Range Picker */}
          {filters?.dateRange && (
            <div className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 shadow-sm">
              <input
                type="date"
                value={startDate}
                onChange={(e) => handleDateChange(e.target.value, endDate)}
                className="text-sm text-slate-600 outline-none cursor-pointer"
              />
              <span className="text-slate-400">-</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => handleDateChange(startDate, e.target.value)}
                className="text-sm text-slate-600 outline-none cursor-pointer"
              />
            </div>
          )}

          {/* Dropdown Filter */}
          {filters?.dropdown && (
            <div className="relative">
              <select
                value={selectedDropdown}
                onChange={(e) => handleDropdownChange(e.target.value)}
                className="appearance-none rounded-lg bg-white px-4 py-2 pr-10 text-sm text-slate-600 shadow-sm outline-none cursor-pointer"
              >
                {filters.dropdown.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <svg
                className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          )}
        </div>

        {/* Export Button */}
        {filters?.export?.enabled && (
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-2 rounded-lg bg-slate-800 overflow-hidden pl-4  text-sm font-medium text-white shadow-md hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Export
              <div className="bg-[#4B4B4B] py-4 px-2.5">
                <svg
                  className={`h-4 w-4 transition-transform ${
                    showExportMenu ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </button>

            {/* Export Dropdown */}
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-40 rounded-lg bg-white shadow-lg ring-1 ring-slate-200 z-10">
                {(filters.export.formats || ["PDF", "CSV", "Excel"]).map(
                  (format) => (
                    <button
                      key={format}
                      onClick={() => handleExport(format)}
                      className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 first:rounded-t-lg last:rounded-b-lg transition-colors cursor-pointer"
                    >
                      Export as {format}
                    </button>
                  ),
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className={`relative grid gap-4 ${gridCols}`}>
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={`${stat.label}-${index}`}
              className="rounded-lg bg-white p-4 "
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm text-rv-title ">{stat.label}</p>
                  <p className="mt-2 text-3xl font-bold text-slate-800">
                    {stat.value}
                  </p>
                  {stat.change && (
                    <p
                      className={`mt-2 text-sm font-medium ${
                        stat.isPositive ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {stat.change}{" "}
                      {stat.changeLabel && (
                        <span className="text-slate-500">
                          {stat.changeLabel}
                        </span>
                      )}
                    </p>
                  )}
                </div>
                <div
                  className={`rounded-xl ${stat.iconBg} p-3 text-white shadow-md shrink-0 cursor-pointer`}
                >
                  {typeof Icon === "string" ? (
                    <img src={Icon} alt={stat.label} className="h-5 w-5" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
