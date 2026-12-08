import { DynamicOverview } from "@/components/branch/fetchbranch/overview";
import React from "react";
import { BranchManagementTable } from "@/components/branch/fetchbranch/managementtable";
import { Activity, Building2, DollarSign, TrendingUp } from "lucide-react";
import { useBranches } from "@/hooks/useBranchQueries";
import { BranchStatus, type Branch } from "@/services/branch.service";
import { useSearchParams } from "react-router-dom";
import { Download } from "lucide-react";
import { exportToCSV, exportToPDF } from "@/utils/export.utils";

export const BranchManagementPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const status = searchParams.get("status") || "all";
  const branchFilter = searchParams.get("branch") || "all";

  // Use a second query or filter locally for the dropdown if needed, 
  // but usually we want all branches for the dropdown regardless of current filters.
  // Actually, useBranches without params gives all branches.
  const { data: allBranches = [] } = useBranches();

  // The main data query should include the branch filter if we want the backend to handle it.
  // For now, let's just make the dropdown dynamic.
  const { data: branches = [], isLoading: loading, refetch } = useBranches({
    search: search || (branchFilter !== "all" ? branchFilter : ""),
    status
  });

  const totalBranches = branches.length;
  const activeBranches = branches.filter(
    (b: Branch) => b.status === BranchStatus.ACTIVE
  ).length;

  const totalRevenue = branches.reduce((acc, b) => acc + (parseFloat(b.revenue || "0")), 0);
  const totalRentals = branches.reduce((acc, b) => acc + (b.totalRentals || 0), 0);

  const handleExport = (format?: "csv" | "pdf") => {
    if (format === "csv") {
      const exportData = branches.map((b) => ({
        "Branch Name": b.name,
        "Code": b.code,
        "Address": `${b.streetAddress || ""}, ${b.city || ""}, ${b.state || ""} ${b.zipCode || ""}`,
        "Status": b.status,
        "Phone": b.phoneNumber || "N/A",
        "Email": b.emailAddress || "N/A",
        "Revenue": `$${parseFloat(b.revenue || "0").toLocaleString()}`,
        "Total Rentals": b.totalRentals || 0,
      }));
      exportToCSV(exportData, "branches-report");
    } else if (format === "pdf") {
      exportToPDF(branches, "Branch Management Report", ["Branch Name", "Code", "Address", "Status", "Phone", "Email", "Revenue", "Total Rentals"], ["name", "code", "address", "status", "phoneNumber", "emailAddress", "revenue", "totalRentals"], "branch_management_report");
    }
  };

  return (
    <>
      <div>
        <DynamicOverview
          pageType="branches"
          title="Overview"
          stats={[
            {
              label: "Total Branches",
              value: totalBranches.toString(),
              icon: Building2,
              iconBg: "bg-cyan-400",
            },
            {
              label: "Active Branches",
              value: activeBranches.toString(),
              icon: Activity,
              iconBg: "bg-orange-400",
            },
            {
              label: "Total Revenue",
              value: `$${totalRevenue.toLocaleString()}`,
              icon: DollarSign,
              iconBg: "bg-cyan-400",
            },
            {
              label: "Total Rentals",
              value: totalRentals.toString(),
              icon: TrendingUp,
              iconBg: "bg-orange-400",
            },
          ]}
          filters={{
            primaryLabel: "All Branches",
            primaryOptions: [
              { value: "all", label: "All Branches" },
              ...allBranches.map((b) => ({ value: b.name, label: b.name })),
            ],
            secondaryLabel: "All Statuses",
            secondaryOptions: [
              { value: "all", label: "All Statuses" },
              { value: "active", label: "Active" },
              { value: "closed", label: "Closed" },
            ],
          }}
          primaryCta={{
            label: "Add New Branch",
            path: "/create-branch",
          }}
          secondaryCta={{
            label: "Export",
            icon: Download,
            onClick: (format) => handleExport(format || "csv"),
          }}
        />
        <div id="branch-table-container">
          <BranchManagementTable
            branches={branches}
            loading={loading}
            refetch={refetch}
          />
        </div>
      </div>
    </>
  );
};
