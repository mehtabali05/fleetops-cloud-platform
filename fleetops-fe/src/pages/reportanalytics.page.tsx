import { Statistics } from "@/components/dashboard/statistics";
import { DollarSign, TrendingUp, Users, Calendar } from "lucide-react";
import { RevenueTrend } from "@/components/reportanalysis/reportanalysis/revenuechart";
import { RevenueBreakdown } from "@/components/reportanalysis/reportanalysis/revenuebreakdown";
import { TopPerformingBranches } from "@/components/dashboard/topperformaning";
import { DynamicReportTable } from "@/components/reportanalysis/reportanalysis/reportstable";
import { useEffect, useState, useMemo } from "react";
import { useReportsAnalytics, useTopPerformingBranches } from "@/hooks/useAnalyticsQueries";
import { useBranches } from "@/hooks/useBranchQueries";
import { exportToPDF, exportToCSV } from "@/utils/export.utils";
import { toast } from "react-hot-toast";

const iconMap: Record<string, any> = {
  DollarSign,
  TrendingUp,
  Users,
  Calendar,
};

export const ReportAnalyticsPage = () => {
  const [branchId, setBranchId] = useState<string>("all");
  const [topBranchesPeriod, setTopBranchesPeriod] = useState<string>("this-month");
  const [dateRange, setDateRange] = useState(() => {
    const end = new Date();
    const start = new Date();
    start.setFullYear(start.getFullYear() - 1);
    return {
      startDate: start.toISOString().split("T")[0],
      endDate: end.toISOString().split("T")[0],
    };
  });

  const { data: reportsData, error: reportsError } = useReportsAnalytics({
    branchId,
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
  });

  const { data: topBranchesData, error: topBranchesError } = useTopPerformingBranches(topBranchesPeriod);
  const { data: branchesData } = useBranches();

  useEffect(() => {
    const error = reportsError || topBranchesError;
    if (error) {
        const message = (error as any).response?.data?.message || "Failed to load analytics";
        toast.error(Array.isArray(message) ? message[0] : message);
    }
  }, [reportsError, topBranchesError]);

  const branchOptions = useMemo(() => {
    const options = ["All Branches"];
    if (branchesData) {
      branchesData.forEach((b: any) => options.push(b.name));
    }
    return options;
  }, [branchesData]);

  const topBranchData = useMemo(() => {
    if (!topBranchesData) return [];
    return topBranchesData;
  }, [topBranchesData]);

  const selectedBranchName = useMemo(() => {
    if (branchId === "all") return "All Branches";
    return branchesData?.find((b: any) => b.id === branchId)?.name || "All Branches";
  }, [branchId, branchesData]);

  const mappedStats = useMemo(() => {
    if (!reportsData) {
      return [
        { label: "Rentals Revenue", value: "$0", icon: DollarSign, iconBg: "bg-cyan-400" },
        { label: "RV Sales Revenue", value: "$0", icon: DollarSign, iconBg: "bg-orange-400" },
        { label: "Service Revenue", value: "$0", icon: DollarSign, iconBg: "bg-cyan-400" },
        { label: "Parts Revenue", value: "$0", icon: DollarSign, iconBg: "bg-orange-400" },
      ];
    }
    return (reportsData?.stats || []).map((s: any) => ({
      ...s,
      icon: iconMap[s.icon] || DollarSign,
    }));
  }, [reportsData]);

  const handleDateChange = (start: string, end: string) => {
    setDateRange({ startDate: start, endDate: end });
  };

  const handleBranchChange = (branchName: string) => {
    if (branchName === "All Branches") {
      setBranchId("all");
    } else {
      const branch = branchesData?.find((b: any) => b.name === branchName);
      if (branch) setBranchId(branch.id);
    }
  };

  const handleExport = (format: string) => {
    if (!reportsData) return;

    const filename = `report_${branchId === "all" ? "all_branches" : selectedBranchName}_${dateRange.startDate}_to_${dateRange.endDate}`;

    if (format === "CSV") {
      const exportData = [
        // Stats
        ...(reportsData?.stats || []).map((s: any) => ({ Section: "Statistics", Label: s.label, Value: s.value })),
        {}, // gap
        // Branch Performance
        ...(reportsData?.branchPerformance || []).map((b: any) => ({
          Section: "Branch Performance",
          Branch: b.branch,
          Rentals: `$${b.rentals.toLocaleString()}`,
          Services: `$${b.services.toLocaleString()}`,
          Parts: `$${b.parts.toLocaleString()}`,
          RV_Sales: `$${b.rvSales.toLocaleString()}`,
          Total: `$${b.total.toLocaleString()}`
        })),
        {}, // gap
        // Financial Summary
        ...(reportsData?.financialSummary || []).map((f: any) => ({
          Section: "Financial Summary",
          Month: f.month,
          Rentals: `$${f.rentals.toLocaleString()}`,
          Services: `$${f.services.toLocaleString()}`,
          Parts: `$${f.parts.toLocaleString()}`,
          RV_Sales: `$${f.rvSales.toLocaleString()}`,
          Total: `$${f.total.toLocaleString()}`
        }))
      ];
      exportToCSV(exportData, filename);
    } else if (format === "PDF") {
      // For PDF, we'll export the Branch Performance table as the main data
      const tableData = (reportsData?.branchPerformance || []).map((b: any) => ({
        branch: b.branch,
        rentals: `$${b.rentals.toLocaleString()}`,
        services: `$${b.services.toLocaleString()}`,
        parts: `$${b.parts.toLocaleString()}`,
        rvSales: `$${b.rvSales.toLocaleString()}`,
        total: `$${b.total.toLocaleString()}`
      }));

      exportToPDF(
        tableData,
        "Branch Performance Overview",
        ["Branch", "Rentals", "Services", "Parts", "RV Sales", "Total"],
        ["branch", "rentals", "services", "parts", "rvSales", "total"],
        filename
      );
    }
  };

  const categories = [
    { key: "parts", label: "Parts", color: "#fb923c" },
    { key: "rvSales", label: "RV Sales", color: "#a855f7" },
    { key: "rentals", label: "Rentals", color: "#ef4444" },
    { key: "services", label: "Services", color: "#10b981" },
  ];

  if (!reportsData) {
    return <div className="p-6 text-center">Loading analytics...</div>;
  }





  return (
    <div>
      <Statistics
        stats={mappedStats}
        filters={{
          dateRange: {
            startDate: dateRange.startDate,
            endDate: dateRange.endDate,
            onDateChange: handleDateChange,
          },
          dropdown: {
            label: "Branch",
            options: branchOptions,
            selectedValue: selectedBranchName,
            onChange: handleBranchChange,
          },
          export: {
            enabled: true,
            formats: ["PDF", "CSV"],
            onExport: handleExport,
          },
        }}
      />

      <RevenueTrend data={reportsData?.revenueTrend || []} categories={categories} />

      <div className="flex gap-x-4 mt-4">
        <RevenueBreakdown
          title="Revenue Breakdown"
          segments={reportsData.revenueBreakdown || []}
        />
        <TopPerformingBranches
          data={topBranchData}
          period={topBranchesPeriod}
          onPeriodChange={setTopBranchesPeriod}
        />
      </div>

      <div className="flex gap-x-4 mt-4 ">
        <DynamicReportTable
          data={reportsData?.branchPerformance || []}
          config={{
            title: "Branch Performance Overview",
            subtitle: "Compare revenue across branches",
            dimensionKey: "branch",
            metricKeys: ["rentals", "services", "parts", "rvSales"],
            metricLabels: {
              rentals: "Rentals Revenue",
              services: "Services Revenue",
              parts: "Parts Revenue",
              rvSales: "RV Revenue",
            },
            totalKey: "total",
          }}
        />
      </div>

      <div className="mt-4">
        <DynamicReportTable
          data={reportsData?.financialSummary || []}
          config={{
            title: "Financial Summary",
            subtitle: "Monthly revenue breakdown by category",
            dimensionKey: "month",
            metricKeys: ["rentals", "services", "parts", "rvSales"],
            metricLabels: {
              rentals: "Rentals Revenue",
              services: "Services Revenue",
              parts: "Parts Revenue",
              rvSales: "RV Revenue",
            },
            totalKey: "total",
            priority: true,
          }}
        />
      </div>
    </div>
  );
};
