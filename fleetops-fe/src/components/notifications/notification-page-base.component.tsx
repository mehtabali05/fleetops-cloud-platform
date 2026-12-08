import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Bell } from "lucide-react";
import { useNotifications } from "@/hooks/use-notifications";
import { NotificationCard } from "./notification-card.component";
import { toast } from "react-hot-toast";

interface NotificationPageBaseProps {
  role?: "admin" | "manager" | "technician" | "customer";
  title?: string;
  subtitle?: string;
}

const getTabsByRole = (role: string) => {
  const base = ["All", "Unread"];
  switch (role) {
    case 'admin':
      return [...base, "Rental", "Service", "System"]; // "Payment" commented out
    case 'manager':
      return [...base, "Rental", "Service"];
    case 'technician':
      return [...base, "Service"];
    case 'customer':
      return [...base, "Rental", "Service"];
    default:
      return base;
  }
};

export const NotificationPageBase = ({ 
  role = "admin", 
  title = "Notifications", 
  subtitle = "Stay updated with the latest activities" 
}: NotificationPageBaseProps) => {
  const tabs = getTabsByRole(role);
  const [activeTab, setActiveTab] = useState<string>("All");
  const { notifications, unreadCount, markAsRead, deleteNotification, isLoading } = useNotifications();

  const filteredData = useMemo(() => {
    let data = notifications;
    if (activeTab === "Unread") return data.filter(n => n.isUnread);
    if (activeTab !== "All") return data.filter((n) => n.type === activeTab);
    return data;
  }, [notifications, activeTab]);

  return (
    <div className="w-full min-h-screen space-y-6 p-2">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            <Bell className="size-7 text-[#22D3EE]" />
            {title}
            {unreadCount > 0 && (
              <span className="ml-2 px-3 py-1 rounded-full bg-red-100 text-red-600 text-xs font-bold">
                {unreadCount} New
              </span>
            )}
          </h1>
          <p className="text-slate-500 mt-1 font-medium italic text-sm">
            {subtitle}{role !== 'admin' && role !== 'customer' ? ' at your branch' : ''}
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-3xl p-4 flex items-center shadow-sm border border-slate-50">
        <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100 w-full md:w-fit overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-8 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 whitespace-nowrap cursor-pointer",
                activeTab === tab
                  ? "bg-[#2D3339] text-white shadow-lg"
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-4 bg-white p-8 rounded-[32px] shadow-sm border border-slate-50 min-h-[400px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#22D3EE] mb-4"></div>
            <p className="font-medium">Loading your notifications...</p>
          </div>
        ) : filteredData.length > 0 ? (
          filteredData.map((item) => (
            <NotificationCard 
              key={item.id} 
              item={item} 
              onMarkAsRead={(id) => {
                markAsRead(id);
                toast.success("Notification marked as read");
              }}
              onDelete={(id) => {
                deleteNotification(id);
                toast.success("Notification deleted");
              }}
            />
          ))
        ) : (
          <div className="w-full py-24 text-center">
             <Bell className="w-16 h-16 mx-auto mb-4 opacity-10 text-slate-400" />
            <p className="text-slate-400 font-bold italic text-lg">No notifications found in this category.</p>
            <p className="text-slate-300 text-sm mt-2 font-medium">We'll notify you when something important happens.</p>
          </div>
        )}
      </div>
    </div>
  );
};
