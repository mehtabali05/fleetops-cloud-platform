import JobDetailsHeader from "@/components/technicians/jobs/detailsheader";
import JobDetailsOverview from "@/components/technicians/jobs/joboverview";
import { useMyJobById, useUpdateMyJobStatus } from "@/hooks/useServiceAndManagementQueries";
import type { ServiceAndManagementStatus } from "@/services/serviceandmanagement.service";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import toast from "react-hot-toast";


export const SpecificJobPage = () => {
    const navigate = useNavigate();
  const { jobId } = useParams<{ jobId: string }>();

  const { data: job, isLoading, error } = useMyJobById(jobId || "");
  const updateStatusMutation = useUpdateMyJobStatus();

  useEffect(() => {
    if (error) {
      toast.error("Failed to load job details");
    }
  }, [error]);

  if (isLoading) {
    return <div className="p-6 text-slate-500">Loading job details...</div>;
  }

  if (!job) {
    return <div className="p-6 text-red-500">Job not found.</div>;
  }
    return (
        <div > 
            <JobDetailsHeader 
                jobId={job.serviceId}
                currentStatus={job.status}
                onBack={() => navigate("/technician/dashboard")}
                onUpdateStatus={(status) => {
                if (!jobId) return;
                updateStatusMutation.mutate({
                    id: jobId,
                    status: status as ServiceAndManagementStatus,
                });
                }} 
            />
            {/* Job Details Overview */}

            <div className="mt-4"> 
                <JobDetailsOverview job={job} />
            </div>
        </div>
    );
}