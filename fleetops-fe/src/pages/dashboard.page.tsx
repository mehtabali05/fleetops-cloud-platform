import { RecentAlerts } from "@/components/dashboard/recentalerts";
import { ActiveRentals } from "@/components/dashboard/recentrentals";
import { Statistics } from "@/components/dashboard/statistics";
// import { TopPerformingBranches } from "@/components/dashboard/topperformaning";
// import { RevenueTrends } from "@/components/dashboard/trendschart";
import { TrendingUp, Activity, Wrench, DollarSign } from "lucide-react";
import { TbActivityHeartbeat } from "react-icons/tb";
import serviceIcon from "/icon/serviceIcon.png";
import { BiDollar } from "react-icons/bi";
import { useDashboardAnalytics } from "@/hooks/useAnalyticsQueries";

const iconMap: Record<string, any> = {
  TrendingUp: TrendingUp,
  Activity: Activity,
  Wrench: Wrench,
  DollarSign: DollarSign,
  TbActivityHeartbeat: TbActivityHeartbeat,
  serviceIcon: serviceIcon,
  BiDollar: BiDollar,
};

function Dashboard() {
  const { data: dashboardData, isError } = useDashboardAnalytics();

  if (isError) {
    return (
      <div className="p-8 text-center bg-red-50 rounded-2xl border border-red-100 text-red-600 font-medium">
        Failed to load dashboard data. Please try again later.
      </div>
    );
  }

  const stats = dashboardData?.stats.map((s: any) => ({
    ...s,
    icon: iconMap[s.icon] || DollarSign,
  })) || [
      {
        label: "Total Rentals",
        value: "...",
        change: "...",
        isPositive: true,
        icon: TrendingUp,
        iconBg: "bg-[#44c6ee]",
        changeLabel: "vs last month",
      },
      {
        label: "Active Branches",
        value: "...",
        change: "...",
        isPositive: true,
        icon: Activity,
        iconBg: "bg-[#F89B33]",
        changeLabel: "vs last month",
      },
      {
        label: "Service Requests",
        value: "...",
        change: "...",
        isPositive: false,
        icon: Wrench,
        iconBg: "bg-[#44C6EE]",
        changeLabel: "vs last month",
      },
      {
        label: "Monthly Revenue",
        value: "...",
        change: "...",
        isPositive: true,
        icon: DollarSign,
        iconBg: "bg-[#F89B33]",
        changeLabel: "vs last month",
      },
    ];

  return (
    <>
      {/* Statistics */}
      <div className="flex justify-between gap-x-6 ">
        <Statistics title="Statistics" stats={stats} />
      </div>

      <div className="w-[100%]">
        <RecentAlerts data={dashboardData?.recentAlerts || []} />
      </div>

      <div className="flex justify-between mt-4 gap-x-6">
        <ActiveRentals data={dashboardData?.activeRentals || []} />
      </div>
    </>
  );
}

export default Dashboard;
