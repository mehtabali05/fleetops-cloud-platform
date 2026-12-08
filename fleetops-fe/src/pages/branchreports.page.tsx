import { Statistics } from "@/components/dashboard/statistics";
import { DollarSign, TrendingUp, Users, Calendar } from "lucide-react";
import { RevenueTrend } from "@/components/reportanalysis/reportanalysis/revenuechart";
import { RevenueBreakdown } from "@/components/reportanalysis/reportanalysis/revenuebreakdown";
import { DynamicReportTable } from "@/components/reportanalysis/reportanalysis/reportstable";
import { useEffect, useState, useMemo } from "react";
import { useReportsAnalytics } from "@/hooks/useAnalyticsQueries";
import { exportToPDF, exportToCSV } from "@/utils/export.utils";
import { toast } from "react-hot-toast";

const iconMap: Record<string, any> = {
  DollarSign,
  TrendingUp,
  Users,
  Calendar,
};


export const BranchReportsPage = () => {
    const [dateRange, setDateRange] = useState(() => {
        const end = new Date();
        const start = new Date();
        start.setFullYear(start.getFullYear() - 1);
        return {
            startDate: start.toISOString().split("T")[0],
            endDate: end.toISOString().split("T")[0],
        };
    });

    const { data: reportsData, error } = useReportsAnalytics({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
    });

    useEffect(() => {
        if (error) {
            const message = (error as any).response?.data?.message || "Failed to load reports";
            toast.error(Array.isArray(message) ? message[0] : message);
        }
    }, [error]);

    const handleDateChange = (start: string, end: string) => {
        setDateRange({ startDate: start, endDate: end });
    };

    const handleExport = (format: string) => {
        if (!reportsData) return;

        const filename = `branch_report_${dateRange.startDate}_to_${dateRange.endDate}`;

        if (format === "CSV") {
            const exportData = [
                // Statistics
                ...(reportsData?.stats || []).map((s: any) => ({ 
                    Section: "Statistics",
                    Label: s.label, 
                    Value: s.value,
                    Change: s.change || "N/A"
                })),
                {}, // empty row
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
            const financialSummaryData = (reportsData?.financialSummary || []).map((f: any) => ({
                month: f.month,
                rentals: `$${f.rentals.toLocaleString()}`,
                services: `$${f.services.toLocaleString()}`,
                parts: `$${f.parts.toLocaleString()}`,
                rvSales: `$${f.rvSales.toLocaleString()}`,
                total: `$${f.total.toLocaleString()}`
            }));

            exportToPDF(
                financialSummaryData,
                "Branch Financial Summary",
                ["Month", "Rentals", "Services", "Parts", "RV Sales", "Total"],
                ["month", "rentals", "services", "parts", "rvSales", "total"],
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

    const mappedStats = useMemo(() => {
        if (!reportsData) {
            return [
                { label: "Rentals Revenue", value: "$0", icon: DollarSign, iconBg: "bg-cyan-400" },
                { label: "RV Sales Revenue", value: "$0", icon: DollarSign, iconBg: "bg-orange-400" },
                { label: "Service Revenue", value: "$0", icon: DollarSign, iconBg: "bg-cyan-400" },
                { label: "Parts Revenue", value: "$0", icon: DollarSign, iconBg: "bg-orange-400" },
            ];
        }
        return reportsData.stats.map((s: any) => ({
            ...s,
            icon: iconMap[s.icon] || DollarSign,
        })) || [];
    }, [reportsData]);

    if (!reportsData) {
        return <div className="p-6 text-center">Loading reports...</div>;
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
                    export: {
                        enabled: true,
                        formats: ["PDF", "CSV"],
                        onExport: handleExport,
                    },
                }}
            />

            <RevenueTrend data={reportsData?.revenueTrend || []} categories={categories} />

            <div className="flex gap-x-4 mt-4">
                <RevenueBreakdown title="Revenue Breakdown" segments={reportsData?.revenueBreakdown || []} />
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
                        priority: true, // Enable priority styling
                    }}
                />
            </div>
        </div>
    );
};
