import { type ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { TableProvider } from "@/providers/table.provider";
import {
    TableComponent,
    SortedHeader,
} from "@/components/common/tablecomponent";
import { useShiftHistory } from "@/hooks/useTimeTracking"; // update path as per your project

type ShiftHistoryRow = {
  id: string;
  date: string;
  clockIn: string;
  clockOut: string;
  totalHours: string;
  breaks: string;
};

const formatDate = (value?: string | null) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString();
};

const formatTime = (value?: string | null) => {
  if (!value) return "-";
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatHours = (minutes?: number) => `${((minutes ?? 0) / 60).toFixed(1)} hrs`;

export function ShiftHistoryTable() {
      const { data, isLoading } = useShiftHistory();

  const rows: ShiftHistoryRow[] = useMemo(() => {
    return (data ?? []).map((item) => ({
      id: item.id,
      date: formatDate(item.shiftDate),
      clockIn: formatTime(item.clockInAt),
      clockOut: formatTime(item.clockOutAt),
      totalHours: formatHours(item.totalWorkedMinutes),
      breaks: formatHours(item.totalBreakMinutes),
    }));
  }, [data]);

    const columns: ColumnDef<ShiftHistoryRow>[] = useMemo(
        () => [
            {
                accessorKey: "date",
                header: (info) => <SortedHeader header={info.header} label="Date" />,
                cell: ({ row }) => (
                    <div className="text-slate-500 font-medium">{row.getValue("date")}</div>
                ),
            },
            {
                accessorKey: "clockIn",
                header: (info) => <SortedHeader header={info.header} label="Clock In" />,
                cell: ({ row }) => (
                    <div className="text-slate-400 font-mono font-medium uppercase tracking-tighter">
                        {row.getValue("clockIn")}
                    </div>
                ),
            },
            {
                accessorKey: "clockOut",
                header: (info) => <SortedHeader header={info.header} label="Clock Out" />,
                cell: ({ row }) => (
                    <div className="text-slate-400 font-mono font-medium uppercase tracking-tighter">
                        {row.getValue("clockOut")}
                    </div>
                ),
            },
            {
                accessorKey: "totalHours",
                header: (info) => <SortedHeader header={info.header} label="Total Hours" />,
                cell: ({ row }) => (
                    <div className="font-bold text-slate-700">{row.getValue("totalHours")}</div>
                ),
            },
            {
                accessorKey: "breaks",
                header: (info) => <SortedHeader header={info.header} label="Breaks" />,
                cell: ({ row }) => (
                    <div className="text-slate-500 font-medium">{row.getValue("breaks")}</div>
                ),
            },
        ],
        []
    );

    return (
        <div className="space-y-4 bg-white rounded-xl w-full mt-4">
            <div className="p-6">
                <h2 className="text-xl font-bold text-[#1E3A5F]">Shift History</h2>
                <p className="text-sm text-slate-500 font-medium">Your recent work shifts</p>
            </div>

            <div className="overflow-hidden">
                <TableProvider
                    data={rows}
                    columns={columns as ColumnDef<any, any>[]}
                >
                    {() => <TableComponent isLoading={isLoading} />}
                </TableProvider>
            </div>
        </div>
    );
}