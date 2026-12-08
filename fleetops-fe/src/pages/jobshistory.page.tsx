import { Briefcase, Clock, DollarSign } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { JobHistoryTable } from "@/components/technicians/jobs/historytable";
import { useMyJobs } from "@/hooks/useServiceAndManagementQueries";
import { useMemo, useEffect } from "react";
import toast from "react-hot-toast";

export const JobHistoryPage = () => {
  const { data: jobs = [], error } = useMyJobs();

  useEffect(() => {
    if (error) {
      toast.error("Failed to load job history");
    }
  }, [error]);

  const stats = useMemo(() => {
    const completedJobs = jobs.filter((j) => j.status === "completed");

    const totalHours = completedJobs.reduce(
      (sum, j) => sum + Number(j.estimatedHours || 0),
      0
    );

    const totalRevenue = completedJobs.reduce(
      (sum, j) => sum + Number(j.cost || 0),
      0
    );

    return [
      {
        label: "Total Jobs Completed",
        value: completedJobs.length.toString(),
        icon: Briefcase,
        iconBg: "bg-orange-500",
        cardBg: "bg-orange-50/30",
      },
      {
        label: "Total Hours Worked",
        value: `${totalHours} hrs`,
        icon: Clock,
        iconBg: "bg-sky-400",
        cardBg: "bg-sky-50/30",
      },
      {
        label: "Total Revenue Generated",
        value: `$${totalRevenue.toFixed(2)}`,
        icon: DollarSign,
        iconBg: "bg-amber-500",
        cardBg: "bg-amber-50/30",
      },
    ];
  }, [jobs]);

  return (
    <div className="space-y-6">
      {/* Overview Section */}
      <div className="bg-white w-full rounded-xl  p-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-[#1E3A5F]">Overview</h2>
          <Select defaultValue="this-month">
            <SelectTrigger className="w-35 bg-slate-50 border-none rounded-xl h-10 shadow-none font-medium">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-100">
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="last-month">Last Month</SelectItem>
              <SelectItem value="year">Full Year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className={`${stat.cardBg} rounded-[24px] p-8 flex items-center justify-between border border-white/50`}
            >
              <div className="space-y-1">
                <p className="text-sm text-slate-500 font-medium">
                  {stat.label}
                </p>
                <p className="text-3xl font-bold text-slate-800">
                  {stat.value}
                </p>
              </div>
              <div
                className={`${stat.iconBg} p-4 rounded-xl text-white shadow-lg shadow-black/5`}
              >
                <stat.icon className="size-6 stroke-[2.5px]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* History Table Section */}
      <JobHistoryTable />
    </div>
  );
};