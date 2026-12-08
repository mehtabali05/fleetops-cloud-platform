import { useState, useMemo } from "react";
import { Wrench, Calendar, Clock, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useCustomerServiceTracking } from "@/hooks/useServiceAndManagementQueries";

/* --- Types --- */

type ServiceStatus = "In Progress" | "Scheduled" | "Completed";
type Priority = "High" | "Medium" | "Low";

interface ServiceJob {
  id: string;
  jobId: string;
  title: string;
  vehicle: string;
  status: ServiceStatus;
  priority: Priority;
  createdAt: string;
  estCompletion: string;
  technician: string;
  progress: number;
}
// ✅ helper function (ADD ABOVE mapApiToUI)
const formatDate = (date?: string) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",   // December
    day: "numeric",  // 5
  });
};

const mapApiToUI = (item: any): ServiceJob => {
  return {
    id: item.id,

    // CHANGED: using serviceId from backend
    jobId: item.serviceId,

    // CHANGED: jobDescription → title
    title: item.jobDescription || "Service Job",

    // CHANGED: rv name
    vehicle: item.rv?.name || "N/A",

    // CHANGED: normalize status
    status:
      item.status === "Completed"
        ? "Completed"
        : item.status === "In Progress"
          ? "In Progress"
          : "Scheduled", // default

    // CHANGED: priority mapping
    priority:
      item.priority === "high"
        ? "High"
        : item.priority === "medium"
          ? "Medium"
          : "Low",

    createdAt: formatDate(item.createdAt),
    estCompletion: formatDate(item.updatedAt),

    technician: item.technician?.name || "Unassigned",

    // CHANGED: direct backend progress
    progress: item.progress || 0,
  };
};

const ServiceCard = ({ job }: { job: ServiceJob }) => {
  // Mapping display styles
  const statusConfig = {
    "In Progress": { label: "In Progress", color: "bg-[#FEF9C3] text-[#854D0E]" },
    "Scheduled": { label: "Upcoming", color: "bg-[#DBEAFE] text-[#1E40AF]" },
    "Completed": { label: "Complete", color: "bg-[#DCFCE7] text-[#166534]" },
  };

  const priorityColors = {
    High: "text-red-500",
    Medium: "text-orange-400",
    Low: "text-blue-400",
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-[#EFEFEF] mb-4 transition-all hover:border-slate-200">
      <div className="flex justify-between items-start mb-6">
        <div className="flex gap-4">
          {/* Icon Box */}
          <div className="bg-[#F59E0B] p-2.5 rounded-xl h-fit">
            <Wrench className="size-5 text-white" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-bold text-slate-800">{job.title}</h3>
              <Badge className={cn("rounded-full px-3 py-0.5 text-[10px] font-bold border-none shadow-none", statusConfig[job.status].color)}>
                {statusConfig[job.status].label}
              </Badge>
              <div className="flex items-center gap-1.5 ml-1">
                <div className={cn("size-2 rounded-full bg-current", priorityColors[job.priority])} />
                <span className={cn("text-[11px] font-bold", priorityColors[job.priority])}> {job.priority}</span>
              </div>
            </div>
            <p className="text-sm text-slate-400 font-medium">{job.vehicle}</p>

            {/* Metadata */}
            <div className="flex items-center gap-6 pt-3 text-[12px] text-slate-400 font-medium">
              <div className="flex items-center gap-2">
                <Calendar className="size-4 text-slate-300" />
                <span>Created: {job.createdAt}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-slate-300" />
                <span>Est. Completion {job.estCompletion}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Technician Info */}
        <div className="text-right space-y-1">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Technician</p>
          <button className="flex items-center gap-1 text-slate-700 font-bold hover:text-blue-600 ml-auto">
            {job.technician}
            <ChevronRight className="size-4" />
          </button>
          <p className="text-[11px] text-slate-400 font-medium pt-2">ID: {job.jobId}</p>
        </div>
      </div>

      {/* Progress Bar Section (Only if not completed or custom logic) */}
      <div className="space-y-2">
        <div className="flex justify-between text-[11px] font-bold text-slate-700">
          <span>Progress</span>
          <span>{job.progress}%</span>
        </div>
        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-[#22D3EE] h-full transition-all duration-500 rounded-full"
            style={{ width: `${job.progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

/* --- Main Page Component --- */

export const ServiceTrackingPage = () => {
  const [activeTab, setActiveTab] = useState<"All" | ServiceStatus>("All");

  const { data, isLoading } = useCustomerServiceTracking();

  // ✅ NEW: map API → UI
  const jobs = useMemo(() => {
    return (data || []).map(mapApiToUI);
  }, [data]);

  // FILTER
  const filteredJobs = useMemo(() => {
    if (activeTab === "All") return jobs;
    return jobs.filter((j) => j.status === activeTab);
  }, [jobs, activeTab]);

  const tabs = ["All", "In Progress", "Scheduled", "Completed"];

  if (isLoading) return <p>Loading...</p>;

  return (
    <div className="w-full  min-h-screen space-y-8 ">
      {/* Tab Navigation */}
      <div className="bg-white rounded-xl p-4 flex items-center">
        <div className="flex bg-[#F1F5F9]/50 p-1.5 rounded-lg border border-slate-100">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={cn(
                "px-8 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200",
                activeTab === tab
                  ? "bg-[#2D3339] text-white shadow-lg"
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* List Container */}
      <div className="space-y-4 bg-white p-6  rounded-2xl">
        {filteredJobs.map((job: any) => (
          <ServiceCard key={job.id} job={job} />
        ))}
      </div>

      {/* Empty State */}
      {filteredJobs.length === 0 && (
        <div className="w-full py-20 text-center bg-white rounded-[32px]">
          <p className="text-slate-400 font-medium italic">No service records found for this category.</p>
        </div>
      )}
    </div>
  );
};

export default ServiceTrackingPage;