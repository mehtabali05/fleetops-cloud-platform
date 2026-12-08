import { Statistics } from "@/components/dashboard/statistics";
import { TrendingUp, Bus, Box, Clock, Wrench, CheckCircle, Hexagon } from "lucide-react";
import { TbActivityHeartbeat } from "react-icons/tb";
import serviceIcon from "/icon/serviceIcon.png";
import { BiDollar } from "react-icons/bi";
import { UniversalDashboardOverview } from "@/components/branch/fetchbranch/universaloverview";
import { RecentAlerts } from "@/components/dashboard/recentalerts";
import { useBranchDashboard } from "@/hooks/useAnalyticsQueries";

const iconMap: Record<string, any> = {
  TrendingUp: TrendingUp,
  TbActivityHeartbeat: TbActivityHeartbeat,
  serviceIcon: serviceIcon,
  BiDollar: BiDollar,
  Bus: Bus,
  Box: Box,
  Clock: Clock,
  Wrench: Wrench,
  CheckCircle: CheckCircle,
  Hexagon: Hexagon,
};

function BranchDashboard() {
  const { data: dashboardData, isLoading } = useBranchDashboard();

  if (isLoading) {
    return <div className="p-8 text-center text-slate-500">Loading Dashboard...</div>;
  }

  if (dashboardData === undefined) {
    return (
      <div className="p-8 text-center bg-red-50 rounded-2xl border border-red-100 text-red-600 font-medium">
        Unable to load branch dashboard data.
      </div>
    );
  }

  const stats = dashboardData?.stats.map((s: any) => ({
    ...s,
    icon: iconMap[s.icon] || TrendingUp,
  })) || [];

  const rentalsData = dashboardData?.rentals || { stats: [], items: [] };
  const servicesData = dashboardData?.services || { stats: [], items: [] };
  
  // Map icons for nested stats
  const formattedRentalStats = rentalsData.stats.map((s: any) => ({
    ...s,
    icon: iconMap[s.icon] || Bus,
  }));

  const formattedServiceStats = servicesData.stats.map((s: any) => ({
    ...s,
    icon: iconMap[s.icon] || CheckCircle,
  }));

  return (
    <>
      <div className="flex justify-between gap-x-6 ">
        <Statistics
          title="Branch Overview"
          stats={stats}
        />
      </div>

      <div className="flex gap-x-6 mt-6">
        <UniversalDashboardOverview 
          variant="rentals" 
          stats={formattedRentalStats} 
          items={rentalsData.items} 
        />
        <UniversalDashboardOverview 
          variant="service" 
          stats={formattedServiceStats} 
          items={servicesData.items} 
        />
      </div>


      <div className="flex gap-x-6 mt-6 ">
        <UniversalDashboardOverview 
          variant="technician" 
          items={dashboardData?.technicians || []} 
        />
        <div className="w-full">
          <RecentAlerts data={dashboardData?.alerts || []} />
        </div>
      </div>
    </>
  );
}

export default BranchDashboard;
