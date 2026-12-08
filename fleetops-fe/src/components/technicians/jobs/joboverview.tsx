import React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ServiceAndManagementStatus, type ServiceAndManagement } from "@/services/serviceandmanagement.service";

// --- Helper Components ---

const DetailCard = ({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) => (
    <div className={cn("bg-white rounded-xl border border-slate-50", className)}>
        <h3 className="text-xl px-6 pt-6 font-bold text-[#1E3A5F] mb-6">{title}</h3>
        <Separator className="my-1" />
        <div className="p-6">
            {children}
        </div>
    </div>
);

const DataField = ({ label, value }: { label: string; value: string | React.ReactNode }) => (
    <div className="space-y-1">
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-slate-800 font-semibold">{value}</p>
    </div>
);

const statusColorMap: Record<string, string> = {
    [ServiceAndManagementStatus.PENDING]: "bg-slate-100 text-slate-700",
    [ServiceAndManagementStatus.ASSIGNED]: "bg-green-100 text-green-700",
    [ServiceAndManagementStatus.IN_PROGRESS]: "bg-blue-100 text-blue-700",
    [ServiceAndManagementStatus.WAITING_PARTS]: "bg-yellow-100 text-yellow-700",
    [ServiceAndManagementStatus.COMPLETED]: "bg-emerald-100 text-emerald-700",
    [ServiceAndManagementStatus.CANCELLED]: "bg-red-100 text-red-700",
};

const statusLabelMap: Record<string, string> = {
    [ServiceAndManagementStatus.PENDING]: "Pending",
    [ServiceAndManagementStatus.ASSIGNED]: "Assigned",
    [ServiceAndManagementStatus.IN_PROGRESS]: "In Progress",
    [ServiceAndManagementStatus.WAITING_PARTS]: "Waiting Parts",
    [ServiceAndManagementStatus.COMPLETED]: "Completed",
    [ServiceAndManagementStatus.CANCELLED]: "Cancelled",
};

interface JobDetailsOverviewProps {
    job: ServiceAndManagement;
}

// CHANGED:
// dedicated colors for part request status badges
const partRequestStatusColorMap: Record<string, string> = {
    requested: "bg-yellow-100 text-yellow-700",
    approved: "bg-blue-100 text-blue-700",
    rejected: "bg-red-100 text-red-700",
    ready_for_pickup: "bg-green-100 text-green-700",
};

export const JobDetailsOverview = ({ job }: JobDetailsOverviewProps) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">

            {/* LEFT COLUMN (2/3 width) */}
            <div className="lg:col-span-2 space-y-6">

                {/* RV Information */}
                <DetailCard title="RV Information">
                    <div className="grid grid-cols-2 gap-y-8">
                        <DataField label="Type" value={job.rvListing?.name ?? "N/A"} />
                        <DataField label="Category" value={job.rvListing?.category ?? "N/A"} />
                        <DataField label="Year" value={job.rvListing?.year ?? "N/A"} />
                        <DataField label="Branch" value={job.branch?.name ?? "N/A"} />
                    </div>
                </DetailCard>

                {/* Job Description */}
                <DetailCard title="Job Description">
                    {job.jobDescription || "No job description available."}
                </DetailCard>

            </div>

            {/* RIGHT COLUMN (1/3 width) */}
            <div className="space-y-6">

                {/* Job Overview */}
                <DetailCard title="Job Overview">
                    <div className="space-y-6">
                        <DataField label="Estimated Time" value={job.timeEstimate ?? "N/A"} />
                        <div className="space-y-2">
                            <p className="text-sm text-slate-500 font-medium">Job Priority</p>
                            <Badge
                                className={cn(
                                    "rounded-full px-4 py-1 text-[10px] font-bold border-none shadow-none",
                                    job.priority === "high"
                                        ? "bg-red-100 text-red-500"
                                        : job.priority === "medium"
                                            ? "bg-yellow-100 text-yellow-700"
                                            : "bg-green-100 text-green-700"
                                )}
                            >
                                {job.priority?.toUpperCase() ?? "N/A"}
                            </Badge>
                        </div>
                        <div className="space-y-2">
                            <p className="text-sm text-slate-500 font-medium">Job Status</p>
                            <Badge
                                className={cn(
                                    "rounded-full px-4 py-1 text-[10px] font-bold border-none shadow-none",
                                    statusColorMap[job.status] || "bg-slate-100 text-slate-700"
                                )}
                            >
                                {statusLabelMap[job.status] || job.status}
                            </Badge>
                        </div>
                    </div>
                </DetailCard>

                {/* Parts Required */}
                {/* Parts Required */}
                <DetailCard title="Parts Required">
                    {job.partsRequests && job.partsRequests.length > 0 ? (
                        <div className="space-y-3">
                            {job.partsRequests.map((part) => (
                                <div
                                    key={part.id}
                                    className="flex items-start justify-between gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100"
                                >
                                    <div className="space-y-1">
                                        <p className="text-sm font-semibold text-slate-800">
                                            {part.requestedPartName}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            Quantity: {part.quantity}
                                        </p>

                                        {/* CHANGED:
                                    show technician note / manager note if available */}
                                        {part.notes ? (
                                            <p className="text-xs text-slate-500">
                                                Technician Note: {part.notes}
                                            </p>
                                        ) : null}

                                        {part.managerNote ? (
                                            <p className="text-xs text-slate-500">
                                                Manager Note: {part.managerNote}
                                            </p>
                                        ) : null}
                                    </div>

                                    <Badge
                                        className={cn(
                                            "rounded-full px-3 py-1 text-[10px] font-bold border-none shadow-none uppercase",
                                            partRequestStatusColorMap[part.status] || "bg-slate-100 text-slate-700"
                                        )}
                                    >
                                        {part.status.replaceAll("_", " ")}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500 font-medium">
                            No parts requested yet.
                        </p>
                    )}
                </DetailCard>
            </div>

        </div>
    );
};

export default JobDetailsOverview;