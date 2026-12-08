import { Bell, Calendar, Wrench, Bus, CheckCircle2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";

export type NotificationType = "Rental" | "Service" | "Payment" | "System";

export interface Notification {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  type: NotificationType;
  isUnread: boolean;
}

interface NotificationCardProps {
  item: Notification;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
}

export const NotificationCard = ({ item, onMarkAsRead, onDelete }: NotificationCardProps) => {
  const getIconConfig = () => {
    switch (item.type) {
      case "Payment":
        if (item.title.toLowerCase().includes("due")) return { icon: Calendar, bg: "bg-[#F59E0B]" };
        return { icon: CheckCircle2, bg: "bg-[#22D3EE]" };
      case "Service":
        return { icon: Wrench, bg: "bg-[#2563EB]" };
      case "Rental":
        return { icon: Bus, bg: "bg-[#22D3EE]" };
      case "System":
        return { icon: Bell, bg: "bg-slate-400" };
      default:
        return { icon: Bell, bg: "bg-slate-400" };
    }
  };

  const config = getIconConfig();
  const formattedDate = format(new Date(item.createdAt), "MMM d, yyyy h:mm a");

  return (
    <div className={cn(
      "bg-white rounded-[24px] p-6 border mb-4 flex justify-between group transition-all hover:border-slate-200",
      item.isUnread ? "border-[#22D3EE]/30 shadow-sm" : "border-[#EFEFEF]"
    )}>
      <div className="flex gap-5">
        <div className={cn("p-2.5 rounded-xl h-fit shadow-sm", config.bg)}>
          <config.icon className="size-5 text-white stroke-[2.5px]" />
        </div>

        <div className="space-y-1.5">
          <h3 className={cn("text-base font-bold", item.isUnread ? "text-slate-900" : "text-slate-700")}>
            {item.title}
          </h3>
          <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-2xl">
            {item.description}
          </p>
          <p className="text-[11px] text-slate-400 font-medium pt-1">
            {formattedDate}
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-between items-end min-w-[32px]">
        <Checkbox 
          checked={!item.isUnread}
          onCheckedChange={() => item.isUnread && onMarkAsRead(item.id)}
          className="size-5 border-slate-200 data-[state=checked]:bg-[#22D3EE] data-[state=checked]:border-[#22D3EE] cursor-pointer" 
          disabled={!item.isUnread}
        />
        
        <button 
          onClick={() => onDelete(item.id)}
          className="p-2 rounded-lg bg-[#FEE2E2] hover:bg-[#FECACA] transition-colors group/del cursor-pointer"
        >
          <Trash2 className="size-4 text-[#EF4444]" />
        </button>
      </div>
    </div>
  );
};
