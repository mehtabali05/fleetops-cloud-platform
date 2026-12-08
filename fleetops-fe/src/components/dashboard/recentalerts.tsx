import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { IoIosInformationCircle } from "react-icons/io";
import { RiAlertFill } from "react-icons/ri";


import { Trash2, CheckCircle } from "lucide-react";
import { useMarkAlertAsRead, useDeleteAlert } from "@/hooks/useAnalyticsQueries";

type Alert = {
  id: string;
  type: "error" | "warning" | "info";
  title: string;
  description: string;
  timestamp: string;
};

const alertConfig = {
  error: {
    icon: RiAlertFill,
    bgColor: "bg-red-100",
    iconColor: "text-red-600",
  },
  warning: {
    icon: IoIosInformationCircle,
    bgColor: "bg-orange-100",
    iconColor: "text-orange-600",
  },
  info: {
    icon: IoIosInformationCircle,
    bgColor: "bg-blue-100",
    iconColor: "text-blue-600",
  },
};

export function RecentAlerts({ data: propAlerts }: { data?: Alert[] }) {
  const markAsRead = useMarkAlertAsRead();
  const deleteAlert = useDeleteAlert();
  
  const displayAlerts = propAlerts || [];

  return (
    <div className="h-full rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
      <div className="mb-0 p-4">
        <h2 className="text-xl font-semibold text-rvblue">Recent Alerts</h2>
        <p className="mt-1 text-sm text-slate-500">Important notifications</p>
      </div>

      <Separator />

      <div className="mt-0 space-y-4 p-4 ">
        {displayAlerts.length === 0 && (
          <p className="text-center text-sm text-slate-400 py-4">No recent alerts</p>
        )}
        {displayAlerts.map((alert) => {
          const config = alertConfig[alert.type] || alertConfig.info;
          const Icon = config.icon;

          return (
            <div
              key={alert.id}
              className="group flex gap-4 rounded-xl bg-slate-50 p-4 transition hover:bg-slate-100 relative"
            >
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  config.bgColor,
                )}
              >
                <Icon className={cn("h-5 w-5", config.iconColor)} />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm  text-slate-800">
                  {alert.title}
                </h3>
                <p className="mt-1 text-[10px] font-OutfitLight  text-rvgraytwo ">
                  {alert.description}
                </p>
                <p className="mt-2 text-[10px] text-slate-400">
                  {alert.timestamp}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity absolute right-4 top-4">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    markAsRead.mutate(alert.id);
                  }}
                  className="p-1 rounded-full hover:bg-green-100 text-green-600 transition-colors"
                  title="Mark as read"
                >
                  <CheckCircle size={16} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteAlert.mutate(alert.id);
                  }}
                  className="p-1 rounded-full hover:bg-red-100 text-red-600 transition-colors"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
