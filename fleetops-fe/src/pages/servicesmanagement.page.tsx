import { DynamicOverview } from "@/components/branch/fetchbranch/overview";
import React, { useMemo } from "react";
import { ServicesManagementTable } from "@/components/services/fetchservices/servicestable";
import {
  Wrench,
  Activity,
  Calendar,
  DollarSign
} from "lucide-react";
import { Download } from "lucide-react";
import { AddNewServiceJobModal } from "@/components/modals/createservice.modal";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";
import { useSearchParams } from "react-router-dom";
import { useServices } from "@/hooks/useServiceAndManagementQueries";
import { useBranches } from "@/hooks/useBranchQueries";
import { useSession } from "@/hooks/usesession";
import { exportToCSV, exportToPDF } from "@/utils/export.utils";

export const ServicesManagementPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { data: session } = useSession();
  const user = session?.user as any;
  const isAdmin = user?.role === "admin";

  const filters = useMemo(() => ({
    search: searchParams.get("search") || "",
    status: searchParams.get("status") || "all",
    branchId: isAdmin ? (searchParams.get("branch") || "all") : (user?.branchId || "all"),
  }), [searchParams, isAdmin, user]);

  const { data: services = [], isLoading } = useServices(filters);
  const { data: branches = [] } = useBranches();

  const stats = useMemo(() => {
    const totalJobs = services.length;
    const activeJobs = services.filter(s => s.status === "in_progress" || s.status === "assigned").length;

    const now = new Date();
    const completedThisMonth = services.filter(s => {
      if (s.status !== "completed" || !s.updatedAt) return false;
      const completedDate = new Date(s.updatedAt);
      return completedDate.getMonth() === now.getMonth() && completedDate.getFullYear() === now.getFullYear();
    }).length;

    const totalCost = services.reduce((sum, s) => sum + (Number(s.cost) || 0), 0);

    return [
      {
        label: "Total Jobs",
        value: totalJobs.toString(),
        icon: Wrench,
        iconBg: "bg-cyan-400",
      },
      {
        label: "Active Jobs",
        value: activeJobs.toString(),
        icon: Activity,
        iconBg: "bg-orange-400",
      },
      {
        label: "Completed This Month",
        value: completedThisMonth.toString(),
        icon: Calendar,
        iconBg: "bg-cyan-400",
      },
      {
        label: "Total Cost",
        value: `$${totalCost.toLocaleString()}`,
        icon: DollarSign,
        iconBg: "bg-orange-400",
      },
    ];
  }, [services]);

  const handleExport = (format: "csv" | "pdf") => {
    if (format === "csv") {
      const exportData = services.map(s => ({
        "Service ID": s.serviceId,
        "Branch": s.branch?.name || "N/A",
        "RV Type": s.rvListing?.name || "N/A",
        "Technician": s.technician?.name || "N/A",
        "Description": s.jobDescription || "N/A",
        "Status": s.status,
        "Priority": s.priority,
        "Cost": s.cost || "0",
        "Date": s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "N/A"
      }));
      exportToCSV(exportData, "services-report");
    } else {
      exportToPDF(services, "Services Management Report", ["Service ID", "Branch", "RV Type", "Technician", "Description", "Status", "Priority", "Cost", "Date"], ["serviceId", "branchName", "rvType", "technician", "jobDescription", "status", "priority", "cost", "createdAt"], "services_report");
    }
  };

  const overviewFilters = {
    primaryLabel: "All Branches",
    primaryOptions: !isAdmin ? [] : [
      { value: "all", label: "All Branches" },
      ...branches.map(b => ({ label: b.name, value: b.id }))
    ],
    secondaryLabel: "All Statuses",
    secondaryOptions: [
      { value: "all", label: "All Statuses" },
      { label: "Pending", value: "pending" },
      { label: "Assigned", value: "assigned" },
      { label: "In Progress", value: "in_progress" },
      { label: "Waiting Parts", value: "waiting_parts" },
      { label: "Completed", value: "completed" },
      { label: "Cancelled", value: "cancelled" },
    ]
  };

  return (
    <>
      <DynamicOverview
        pageType="services"
        title="Overview"
        stats={stats}
        filters={overviewFilters}
        primaryCta={
          <PermissionWrapper section="services" action="create">
            <AddNewServiceJobModal />
          </PermissionWrapper>
        }
        secondaryCta={{
          label: "Export",
          icon: Download,
          onClick: (format) => handleExport(format || "csv"),
        }}
      />
      <div id="services-table-container">
        <ServicesManagementTable data={services} isLoading={isLoading} />
      </div>
    </>
  );
};
