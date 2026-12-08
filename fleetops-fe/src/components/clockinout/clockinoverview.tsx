import React from "react";
import { Clock, Coffee, Briefcase, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useClockIn,
  useClockOut,
  useCurrentShift,
  useEndBreak,
  useStartBreak,
} from "@/hooks/useTimeTracking";
import { Button } from "../ui/button";

interface ClockStatProps {
  label: string;
  value: string | number;
  icon: React.ElementType;
  iconBg: string;
}

const ClockStat = ({ label, value, icon: Icon, iconBg }: ClockStatProps) => (
  <div className="flex-1 bg-[#F8FAFC] rounded-2xl p-6 flex items-center justify-between border border-slate-50/50">
    <div className="space-y-1">
      <p className="text-xs text-slate-400 font-medium">{label}</p>
      <p className="text-xl font-bold text-slate-800">{value}</p>
    </div>
    <div className={cn("p-3 rounded-xl text-white shadow-sm", iconBg)}>
      <Icon className="size-5 stroke-[2.5px]" />
    </div>
  </div>
);

const formatTime = (value?: string | null) => {
  if (!value) return "--:--";
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatHours = (minutes?: number) => {
  const safeMinutes = minutes ?? 0;
  return `${(safeMinutes / 60).toFixed(1)} hrs`;
};

export const OverviewClockInOut = () => {
  const { data: currentShift, isLoading } = useCurrentShift();
  const clockInMutation = useClockIn();
  const startBreakMutation = useStartBreak();
  const endBreakMutation = useEndBreak();
  const clockOutMutation = useClockOut();

  const isClockedIn = !!currentShift;
  const isOnBreak = currentShift?.status === "on_break";

  const stats = [
    {
      label: "Time Clocked In",
      value: currentShift ? formatTime(currentShift.clockInAt) : "--:--",
      icon: Clock,
      iconBg: "bg-[#4DD0E1]", // Cyan from screenshot
    },
    {
      label: "Breaks Taken",
      value: currentShift?.breaks?.length ?? 0,
      icon: Coffee,
      iconBg: "bg-[#F5A623]", // Orange from screenshot
    },
    {
      label: "Total Hours Worked",
      value: formatHours(currentShift?.totalWorkedMinutes),
      icon: Briefcase,
      iconBg: "bg-[#4DD0E1]",
    },
    {
      label: "Status",
      value: !currentShift
        ? "Not Clocked In"
        : isOnBreak
          ? "On Break"
          : "Active",
      icon: Activity,
      iconBg: "bg-[#F5A623]",
    },
  ];

  return (
    <div className="bg-white rounded-xl p-6 w-full">
      <h3 className="text-xl font-bold text-[#1E3A5F] mb-8">
        Currently Clocked In
      </h3>

        <div className="flex flex-wrap gap-3 mb-3">
          {!isClockedIn ? (
            <Button
              onClick={() => clockInMutation.mutate()}
              disabled={clockInMutation.isPending || isLoading}
              className="bg-[#4DD0E1] hover:bg-[#38c5d8] text-white rounded-xl"
            >
              {clockInMutation.isPending ? "Clocking In..." : "Clock In"}
            </Button>
          ) : (
            <>
              {!isOnBreak ? (
                <Button
                  variant="outline"
                  onClick={() => startBreakMutation.mutate()}
                  disabled={startBreakMutation.isPending}
                  className="rounded-xl"
                >
                  {startBreakMutation.isPending ? "Starting..." : "Start Break"}
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => endBreakMutation.mutate()}
                  disabled={endBreakMutation.isPending}
                  className="rounded-xl"
                >
                  {endBreakMutation.isPending ? "Ending..." : "End Break"}
                </Button>
              )}

              <Button
                onClick={() => clockOutMutation.mutate()}
                disabled={clockOutMutation.isPending}
                className="bg-[#F5A623] hover:bg-[#e09715] text-white rounded-xl"
              >
                {clockOutMutation.isPending ? "Clocking Out..." : "Clock Out"}
              </Button>
            </>
          )}
        </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <ClockStat
            key={index}
            label={stat.label}
            value={isLoading ? "Loading..." : stat.value}
            icon={stat.icon}
            iconBg={stat.iconBg}
          />
        ))}
      </div>
    </div>
  );
};

export default OverviewClockInOut;