import { ShiftHistoryTable } from "@/components/clockinout/clockinouthistory"
import { OverviewClockInOut } from "@/components/clockinout/clockinoverview"
import TimeTrackingDetails from "@/components/clockinout/timedetails"
import { useCurrentShift, useShiftHistory } from "@/hooks/useTimeTracking";
import { useEffect } from "react";
import toast from "react-hot-toast";

export const ClockInOutPage = () => {
    const { error: currentShiftError } = useCurrentShift();
    const { error: historyError } = useShiftHistory();

    useEffect(() => {
        if (currentShiftError) toast.error("Failed to load current shift info");
        if (historyError) toast.error("Failed to load shift history");
    }, [currentShiftError, historyError]);

    return (
        <>
            <OverviewClockInOut />  
            <TimeTrackingDetails /> 
            <ShiftHistoryTable />
        </>
    )
}