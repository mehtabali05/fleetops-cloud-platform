import { type ColumnDef } from "@tanstack/react-table";
import { Sparkles } from "lucide-react";
import { useMemo } from "react";

import { TableProvider } from "@/providers/table.provider";
import {
  TableComponent,
  SortedHeader,
} from "@/components/common/tablecomponent";
import { cn } from "@/lib/utils";

interface DynamicReportTableProps {
  data: any[];
  config: {
    title: string;
    subtitle: string;
    dimensionKey: string;
    metricKeys: string[];
    metricLabels: Record<string, string>;
    totalKey?: string;
    priority?: boolean; // NEW: Enable priority styling
  };
  priority?: boolean; // Top-level priority prop
}

export function DynamicReportTable({
  data,
  config,
  priority = false,
}: DynamicReportTableProps) {
  const isPriority = config.priority || priority;

  const columns: ColumnDef<any>[] = useMemo(() => {
    const cols: ColumnDef<any>[] = [
      {
        accessorKey: config.dimensionKey,
        header: (info) => (
          <div className="flex justify-center">
            <SortedHeader
              header={info.header}
              label={config.dimensionKey === "month" ? "Month" : "Branch"}
            />
          </div>
        ),
        cell: ({ row }) => (
          <div
            className={cn(
              "font-semibold text-center",
              isPriority && "text-slate-900 px-2 py-1 rounded-lg",
            )}
          >
            {row.getValue(config.dimensionKey)}
          </div>
        ),
        size: 150,
      },
    ];

    // Dynamic metric columns
    config.metricKeys.forEach((key, index) => {
      const isPriorityMetric = index === 0 && isPriority;
      cols.push({
        accessorKey: key,
        header: (info) => (
          <div className="flex items-center justify-center gap-1">
            <SortedHeader
              header={info.header}
              label={config.metricLabels[key]}
            />
            {isPriorityMetric && <Sparkles className="h-3 w-3 text-blue-500" />}
          </div>
        ),
        cell: ({ row }) => (
          <div className="text-center font-medium text-slate-900">
            ${row.getValue(key)?.toLocaleString() || "0"}
          </div>
        ),
        size: 140,
      });
    });

    // Priority total column
    if (config.totalKey) {
      cols.push({
        id: "total",
        header: (info) => (
          <div className="flex justify-center">
            <SortedHeader header={info.header} label="Total Revenue" />
          </div>
        ),
        cell: ({ row }) => (
          <div className="text-center font-bold text-slate-900">
            ${row.original[config.totalKey!]?.toLocaleString() || "0"}
          </div>
        ),
        size: 160,
      });
    }

    return cols;
  }, [config, isPriority]);

  return (
    <div
      className={cn(
        "overflow-hidden w-full rounded-2xl shadow-sm ring-1",
        isPriority
          ? "bg-gradient-to-br from-slate-50 to-blue-50 ring-blue-100 shadow-lg"
          : "bg-white ring-slate-100",
      )}
    >
      {/* Header */}
      <div
        className={cn(
          "p-6 border-b",
          isPriority
            ? "border-blue-100 bg-white/80 backdrop-blur-sm"
            : "border-slate-100",
        )}
      >
        <div className="">
          <h2
            className={cn(
              "text-xl font-semibold",
              isPriority &&
              "text-slate-700 bg-gradient-to-r from-slate-800 via-blue-800 to-slate-700 bg-clip-text text-transparent",
            )}
          >
            {config.title}
          </h2>
          <div
            className={cn(
              "flex items-center gap-2 text-xs font-medium max-w-max",
            )}
          >
            {config.subtitle}
          </div>
        </div>
      </div>

      <TableProvider data={data} columns={columns}>
        {() => <TableComponent isLoading={false} />}
      </TableProvider>
    </div>
  );
}
