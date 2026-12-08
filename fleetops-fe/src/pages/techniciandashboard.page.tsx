import { Statistics } from "@/components/dashboard/statistics";
import { TrendingUp } from "lucide-react";
import { TbActivityHeartbeat } from "react-icons/tb";
import serviceIcon from "/icon/serviceIcon.png";
import { BiDollar } from "react-icons/bi";
import { FetchJobsTable } from "@/components/technicians/fetchjobstable"; 
import { useMyJobStats } from "@/hooks/useServiceAndManagementQueries";
import { useEffect } from "react";
import toast from "react-hot-toast";

function TechnicianDashboard() {
    const { data: stats, isLoading, error } = useMyJobStats();

    useEffect(() => {
        if (error) {
            toast.error("Failed to load dashboard statistics");
        }
    }, [error]);
    return (
        <>
            <div className="flex justify-between gap-x-6 ">
                <Statistics
                    title="Overview"
                    stats={[
                        {
                            label: "Today's Jobs",
                            value: isLoading ? "..." : String(stats?.todayJobs ?? 0),
                            isPositive: true,
                            icon: TrendingUp,
                            iconBg: "bg-[#44c6ee]",
                        },
                        {
                            label: "Jobs in Progress",
                            value: isLoading ? "..." : String(stats?.jobsInProgress ?? 0),
                            isPositive: true,
                            icon: TbActivityHeartbeat,
                            iconBg: "bg-[#F89B33]",
                        },

                        {
                            label: "Jobs Completed Today",
                            value: isLoading ? "..." : String(stats?.jobsCompletedToday ?? 0),
                            isPositive: true,
                            icon: serviceIcon,
                            iconBg: "bg-[#44C6EE]",
                        },

                        {
                            label: "Waiting Parts Jobs",
                            value:isLoading ? "..." : String(stats?.waitingParts ?? 0),
                            isPositive: true,
                            icon: BiDollar,
                            iconBg: "bg-[#F89B33]",

                        },
                    ]}
                />

            </div>

            <div className="mt-6"><FetchJobsTable /></div>

        </>
    );
}

export default TechnicianDashboard;
