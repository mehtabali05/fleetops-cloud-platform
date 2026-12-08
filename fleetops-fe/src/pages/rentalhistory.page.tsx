import { useState, useMemo } from "react";
import { Calendar, MapPin, DollarSign, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useCustomerRentalHistory } from "@/hooks/useRentalQueries";
import type { CustomerRentalHistoryItem } from "@/services/rental.service";
import { CustomerRentalViewModal } from "@/components/rentals/fetchrentals/customer-rental-view-modal";

/* --- Types --- */
type Status = "Active" | "Upcoming" | "Completed";

const formatDateRange = (startDate: string, endDate: string) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  const formattedStart = start.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const formattedEnd = end.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return `${formattedStart} - ${formattedEnd}`;
};

const formatPrice = (value: string) => {
  return `$${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const RentalCard = ({ item }: { item: CustomerRentalHistoryItem }) => {
  const statusStyles = {
    Active: "bg-[#DCFCE7] text-[#166534]",
    Upcoming: "bg-[#DBEAFE] text-[#1E40AF]",
    Completed: "bg-[#F1F5F9] text-[#475569]",
  };

  return (
    <div className="bg-white rounded-[24px] overflow-hidden border border-[#EFEFEF] transition-all hover:shadow-md">
      {/* Image Header */}
      <div className="h-48 overflow-hidden">
        <img
          src={item.image || "https://placehold.co/800x500?text=RV+Rental"}
          alt={item.model}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Content */}
      <div className="p-5 space-y-4">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <h3 className="font-bold text-slate-800 text-lg leading-tight">
              {item.model}
            </h3>
            <p className="text-sm text-slate-400 font-medium">{item.type}</p>
          </div>
          <Badge
            className={cn(
              "rounded-full px-4 py-1 text-[11px] font-bold border-none shadow-none",
              statusStyles[item.status]
            )}
          >
            {item.status}
          </Badge>
        </div>

        {/* Details List */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-3 text-slate-500 font-medium text-sm">
            <Calendar className="size-4 text-slate-300" />
            <span>{formatDateRange(item.startDate, item.returnDate)}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-500 font-medium text-sm">
            <MapPin className="size-4 text-slate-300" />
            <span>{item.location || item.branchName || "N/A"}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-500 font-medium text-sm">
            <DollarSign className="size-4 text-slate-300" />
            <span>{formatPrice(item.price)}</span>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-slate-50 w-full pt-2" />

        {/* Footer */}
        <div className="flex justify-between items-center pt-1">
          <p className="text-xs text-slate-400 font-medium">
            Booking ID: <span className="text-slate-500">{item.bookingId}</span>
          </p>
          <CustomerRentalViewModal
            rentalId={item.id}
            triggerButton={
              <button
                type="button"
                className="text-[#3B82F6] text-xs font-bold flex items-center gap-1 hover:underline"
              >
                View Details
                <ChevronRight className="size-3" />
              </button>
            }
          />
        </div>
      </div>
    </div>
  );
};

/* --- Main Page Component --- */

export const RentalHistoryPage = () => {
  const [activeTab, setActiveTab] = useState<"All" | Status>("All");
  const { data = [], isLoading } = useCustomerRentalHistory();

  const filteredData = useMemo(() => {
    if (activeTab === "All") return data;
    return data.filter((item) => item.status === activeTab);
  }, [activeTab, data]);

  const tabs = ["All", "Active", "Upcoming", "Completed"] as const;

  return (
    <div className="w-full  min-h-screen space-y-8">
      {/* Header Tabs Navigation */}
      <div className="bg-white rounded-2xl p-4 flex justify-between items-center">
        <div className="flex bg-[#F1F5F9]/50 p-1.5 rounded-lg border border-slate-100">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={cn(
                "px-8 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200",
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

      {isLoading ? (
        <div className="bg-white p-8 rounded-xl">Loading rental history...</div>
      ) : filteredData.length > 0 ? (
        <div className="bg-white p-6 rounded-xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredData.map((item) => (
            <RentalCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl w-full py-20 text-center">
          <p className="text-slate-400 font-medium">
            No rentals found for this category.
          </p>
        </div>
      )}
    </div>
  );
};

export default RentalHistoryPage;