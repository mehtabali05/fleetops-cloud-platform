import { CustomerProfileHeader } from "@/components/customers/customeroverview" 
import { RecentRentalHistory } from "@/components/customers/recentrentalhistory";
import { Statistics } from "@/components/dashboard/statistics"
import { useCustomerDashboard } from "@/hooks/useRentalQueries";
import { TrendingUp } from "lucide-react"
import { BiDollar } from "react-icons/bi"
import { TbActivityHeartbeat } from "react-icons/tb"
// import { useNotifications } from "@/hooks/use-notifications";
// import { NotificationCard } from "@/components/notifications/notification-card.component";

export const CustomerDashboardPage = () => {
    const { data, isLoading } = useCustomerDashboard();
    // const { markAsRead, deleteNotification } = useNotifications();

    if (isLoading) {
        return <div className="p-4">Loading dashboard...</div>;
    }
    return (
        <>
            <CustomerProfileHeader
                name={data?.customer?.name}
                email={data?.customer?.email}
                phone={data?.customer?.phone}
                status={data?.customer?.status}
            />

            <div className="mt-4">
                <Statistics
                    title="Overview"
                    stats={[
                        {
                            label: "Total Rentals",
                            value: data?.stats?.totalCompletedRentals ?? 0,
                            isPositive: true,
                            icon: TrendingUp,
                            iconBg: "bg-[#44c6ee]",
                        },
                        {
                            label: "Active Branches",
                            value: data?.stats?.activeBranches ?? 0,
                            isPositive: true,
                            icon: TbActivityHeartbeat,
                            iconBg: "bg-[#F89B33]",
                        },

                        {
                            label: "Ongoing Services",
                            value: data?.stats?.ongoingServices ?? 0,
                            isPositive: false,
                            icon: TbActivityHeartbeat,
                            iconBg: "bg-[#44C6EE]",
                            // changeLabel: "vs last month",
                        },

                        {
                            label: "Notifications",
                            value: data?.stats?.notifications ?? 0,
                            isPositive: true,
                            icon: BiDollar,
                            iconBg: "bg-[#F89B33]",
                        },
                    ]}
                />

            </div>

            <div className="mt-6 flex flex-col md:flex-row gap-6">
                <div className="flex-1">
                    <RecentRentalHistory data={data?.recentCompletedRentals ?? []} />
                </div>
                {/* {(data?.recentNotifications?.length ?? 0) > 0 && (
                    <div className="w-full md:w-[400px] bg-white p-6 rounded-3xl border border-[#EFEFEF] h-fit">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-[#1E3A5F]">Recent Notifications</h2>
                        </div>
                        <div className="space-y-4">
                            {data?.recentNotifications?.map((n: any) => (
                                <NotificationCard
                                    key={n.id}
                                    item={n}
                                    onMarkAsRead={markAsRead}
                                    onDelete={deleteNotification}
                                />
                            ))}
                        </div>
                    </div>
                )} */}
            </div>
        </>
    )
} 