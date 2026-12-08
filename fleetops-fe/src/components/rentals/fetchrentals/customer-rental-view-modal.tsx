import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Calendar, DollarSign, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRentalDetail } from "@/hooks/useRentalQueries";

interface CustomerRentalViewModalProps {
    rentalId: string;
    triggerButton: React.ReactNode;
}

export function CustomerRentalViewModal({
    rentalId,
    triggerButton,
}: CustomerRentalViewModalProps) {
    const { data, isLoading } = useRentalDetail(rentalId);

    const statusStyles: Record<string, string> = {
        active: "bg-[#DCFCE7] text-[#166534]",
        pending: "bg-[#DBEAFE] text-[#1E40AF]",
        confirmed: "bg-[#DBEAFE] text-[#1E40AF]",
        completed: "bg-[#F1F5F9] text-[#475569]",
        canceled: "bg-[#FEE2E2] text-[#991B1B]",
    };

    return (
        <Dialog>
            <DialogTrigger asChild>{triggerButton}</DialogTrigger>

            <DialogContent className="max-w-3xl rounded-[28px] p-0 overflow-hidden">
                {isLoading ? (
                    <div className="p-8">Loading rental details...</div>
                ) : (
                    <>
                        <div className="h-[260px] bg-slate-100">
                            <img
                                src={data?.rvImage || "https://placehold.co/1200x500?text=RV+Rental"}
                                alt={data?.rvType || "Rental"}
                                className="w-full h-full object-cover"
                            />
                        </div>

                        <div className="p-7 space-y-6">
                            <DialogHeader className="space-y-3">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <DialogTitle className="text-2xl font-bold text-[#1E293B]">
                                            {data?.rvType || "RV Rental"}
                                        </DialogTitle>
                                        <p className="text-sm text-slate-400 font-medium mt-1">
                                            Booking ID: {data?.rentalId}
                                        </p>
                                    </div>

                                    <Badge
                                        className={cn(
                                            "rounded-full px-4 py-1 text-[11px] font-bold border-none shadow-none",
                                            statusStyles[data?.status || ""] || "bg-slate-100 text-slate-700"
                                        )}
                                    >
                                        {data?.status}
                                    </Badge>
                                </div>
                            </DialogHeader>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="rounded-2xl bg-[#F8FAFC] p-4 flex items-center gap-3">
                                    <Calendar className="size-5 text-slate-400" />
                                    <div>
                                        <p className="text-xs text-slate-400">Rental Dates</p>
                                        <p className="text-sm font-semibold text-slate-700">
                                            {data?.startDate} - {data?.returnDate}
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-2xl bg-[#F8FAFC] p-4 flex items-center gap-3">
                                    <MapPin className="size-5 text-slate-400" />
                                    <div>
                                        <p className="text-xs text-slate-400">Branch</p>
                                        <p className="text-sm font-semibold text-slate-700">
                                            {data?.branchName || "N/A"}
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-2xl bg-[#F8FAFC] p-4 flex items-center gap-3">
                                    <DollarSign className="size-5 text-slate-400" />
                                    <div>
                                        <p className="text-xs text-slate-400">Total Amount</p>
                                        <p className="text-sm font-semibold text-slate-700">
                                            ${data?.amount}
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-2xl bg-[#F8FAFC] p-4 flex items-center gap-3">
                                    <MapPin className="size-5 text-slate-400" />
                                    <div>
                                        <p className="text-xs text-slate-400">Customer</p>
                                        <p className="text-sm font-semibold text-slate-700">
                                            {data?.customerName || "N/A"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}