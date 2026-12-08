import { DynamicOverview } from "@/components/branch/fetchbranch/overview";
import { RentalManagementTable } from "@/components/rentals/fetchrentals/rentalstable";
import { Download } from "lucide-react";
import truckIcon from "/icon/truckIcon.png";
import { TbActivityHeartbeat } from "react-icons/tb";
import { MdInfo } from "react-icons/md";
import { BiDollar } from "react-icons/bi";
import { AddNewRentalModal } from "@/components/modals/createrentals.modal";
import { useRentals } from "@/hooks/useRentalQueries";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";
import { useSearchParams } from "react-router-dom";
import { useBranches } from "@/hooks/useBranchQueries";
import { authClient } from "@/lib/auth-client";
import React from "react";
import { exportToCSV, exportToPDF } from "@/utils/export.utils";

export const RentalManagementPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const status = searchParams.get("status") || "all";
  const branchId = searchParams.get("branch") || "all";

  const { data: sessionData } = authClient.useSession();
  const currentUser = sessionData?.user as any;
  const isManager = currentUser?.role === "manager";

  const { data: allBranches = [] } = useBranches();
  const { data: rentals = [], isLoading: loading } = useRentals({
    search,
    status,
    branchId: isManager ? currentUser?.branchId || "" : branchId,
  });

  // Dynamic Stat Calculations
  const totalRentals = rentals.length;
  const activeRentals = rentals.filter((r) => r.status === "active").length;
  const overdueRentals = rentals.filter((r) => {
    if (r.status !== "active") return false;
    const returnDate = new Date(r.returnDate);
    return returnDate < new Date();
  }).length;
  const totalRevenue = rentals.reduce((acc, curr) => acc + parseFloat(curr.amount || "0"), 0);

  const handleExport = (format?: "csv" | "pdf") => {
    if (format === "pdf") {
      exportToPDF(rentals, "Rental Management Report", ["Rental ID", "Customer", "Branch", "RV Type", "Status", "Start Date", "Return Date", "Amount"], ["rentalId", "customerName", "branchName", "rvType", "status", "startDate", "returnDate", "amount"], "rentals_report");
    } else if (format === "csv") {
      const csvData = rentals.map((r) => ({
        "Rental ID": r.rentalId,
        "Customer": r.customerName,
        "Branch": r.branchName,
        "RV Type": r.rvType,
        "Status": r.status,
        "Start Date": r.startDate,
        "Return Date": r.returnDate,
        "Amount": r.amount,
      }));
      exportToCSV(csvData, "rentals-report");
    }
  };

  return (
    <>
      <div>
        <DynamicOverview
          pageType="rentals"
          title="Overview"
          stats={[
            {
              label: "Total Rentals",
              value: totalRentals.toString(),
              icon: truckIcon,
              iconBg: "bg-cyan-400",
            },
            {
              label: "Active Rentals",
              value: activeRentals.toString(),
              icon: TbActivityHeartbeat,
              iconBg: "bg-orange-400",
            },
            {
              label: "Overdue Rentals",
              value: overdueRentals.toString(),
              icon: MdInfo,
              iconBg: "bg-orange-400",
            },
            {
              label: "Revenue",
              value: `$${totalRevenue.toLocaleString()}`,
              icon: BiDollar,
              iconBg: "bg-cyan-400",
            },
          ]}
          filters={{
            primaryLabel: "All Branches",
            primaryOptions: isManager
              ? []
              : [
                { value: "all", label: "All Branches" },
                ...allBranches.map((b: any) => ({
                  value: b.id,
                  label: b.name,
                })),
              ],
            secondaryLabel: "All Statuses",
            secondaryOptions: [
              { value: "all", label: "All Statuses" },
              { value: "active", label: "Active" },
              { value: "pending", label: "Pending" },
              { value: "confirmed", label: "Confirmed" },
              { value: "completed", label: "Completed" },
              { value: "canceled", label: "Canceled" },
            ],
          }}
          primaryCta={
            <PermissionWrapper section="rentals" action="create">
              <AddNewRentalModal />
            </PermissionWrapper>
          }
          secondaryCta={{
            label: "Export",
            icon: Download,
            onClick: handleExport,
          }}
        />

        <RentalManagementTable rentals={rentals} loading={loading} />
      </div>
    </>
  );
};
