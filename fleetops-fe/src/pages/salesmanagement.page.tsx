// RVSalesManagementPage.tsx
import { DynamicOverview } from "@/components/branch/fetchbranch/overview";
import React, { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { RVSalesManagementTable } from "@/components/sales/fetchsales/salestable";
import { useSession } from "@/hooks/usesession";
import { useBranches } from "@/hooks/useBranchQueries";
import {
  ShoppingCart,
  Package,
  Users,
  DollarSign
} from "lucide-react";
import { Download } from "lucide-react";
import { AddNewRVListingModal } from "@/components/modals/createlisting.modal";
import { PermissionWrapper } from "@/components/auth/PermissionWrapper";
import { useRvListings } from "@/hooks/useRvListingQueries";
import { exportToCSV, exportToPDF } from "@/utils/export.utils";

export const SalesManagementPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { data: session } = useSession();
  const user = session?.user as any;
  const isAdmin = user?.role === "admin";

  const filters = useMemo(() => ({
    search: searchParams.get("search") || "",
    status: searchParams.get("status") || "all",
    category: searchParams.get("category") || "all",
    branchId: isAdmin ? (searchParams.get("branch") || "all") : (user?.branchId || "all"),
  }), [searchParams, isAdmin, user]);

  const { data: listings = [], isLoading } = useRvListings(filters);
  const { data: branches = [] } = useBranches();

  const handleExport = (format: "csv" | "pdf") => {
    if (format === "csv") {
      const exportData = listings.map(rv => ({
        "RV ID": rv.rvListingId,
        "Branch": rv.branch || "N/A",
        "RV Model": rv.rvModel,
        "Category": rv.category,
        "Status": rv.status,
        "Price": `$${rv.price || "0.00"}`,
        "Listed Date": rv.listedDate || "N/A"
      }));
      exportToCSV(exportData, "rv-sales-report");
    } else {
      exportToPDF(listings, "RV Sales Report", ["RV ID", "Branch", "RV Model", "Category", "Status", "Price", "Listed Date"], ["rvListingId", "branch", "rvModel", "category", "status", "price", "listedDate"], "rv_sales_report");
    }
  };

  const overviewFilters = {
    primaryLabel: "All Branches",
    primaryOptions: !isAdmin ? [] : [
      { value: "all", label: "All Branches" },
      ...branches.map(b => ({ label: b.name, value: b.id }))
    ],
    secondaryLabel: "All Categories",
    secondaryOptions: [
      { value: "all", label: "All Categories" },
      { label: "Motor Home", value: "motor-home" },
      { label: "Trailer", value: "trailer" },
      { label: "Camper", value: "camper" },
      { label: "Class A", value: "class-a" },
      { label: "Class B", value: "class-b" },
      { label: "Class C", value: "class-c" },
      { label: "Fifth Wheel", value: "fifth-wheel" },
      { label: "Toy Hauler", value: "toy-hauler" },
      { label: "Pop-up", value: "pop-up" },
      { label: "Truck Camper", value: "truck-camper" },
    ],
    extraFilters: {
      label: "All Statuses",
      options: [
        { value: "all", label: "All Statuses" },
        { label: "Available", value: "available" },
        { label: "Reserved", value: "reserved" },
        { label: "Sold", value: "sold" },
      ]
    }
  };

  return (
    <>
      <DynamicOverview
        pageType="sales"
        title="Overview"
        stats={[
          {
            label: "Total RVs ",
            value: listings.length.toString(),
            icon: ShoppingCart,
            iconBg: "bg-cyan-400",
          },
          {
            label: "RV Sold",
            value: listings.filter(rv => rv.status === "sold").length.toString(),
            icon: Package,
            iconBg: "bg-orange-400",
          },
          {
            label: "Reserved Units",
            value: listings.filter(rv => rv.status === "reserved").length.toString(),
            icon: Users,
            iconBg: "bg-cyan-400",
          },
          {
            label: "Total Revenue",
            value: `$${listings.filter(rv => rv.status === "sold").reduce((sum, rv) => sum + parseFloat(rv.price || "0"), 0).toLocaleString()}`,
            icon: DollarSign,
            iconBg: "bg-orange-400",
          },
        ]}
        filters={overviewFilters}
        primaryCta={
          <PermissionWrapper section="rv_sales" action="create">
            <AddNewRVListingModal />
          </PermissionWrapper>
        }
        secondaryCta={{
          label: "Export",
          icon: Download,
          onClick: (format) => handleExport(format || "csv"),
        }}
      />
      <div id="rv-sales-table-container">
        <RVSalesManagementTable listings={listings} isLoading={isLoading} />
      </div>
    </>
  );
};

