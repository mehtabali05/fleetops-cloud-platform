import { Badge } from "@/components/ui/badge";
import { useCurrentShift } from "@/hooks/useTimeTracking";

// --- Sub-Components ---
const TimelineItem = ({ label, time }: { label: string; time: string }) => (
  <div className="flex items-center justify-between p-5 bg-[#F8FAFC] rounded-2xl border border-slate-50/50">
    <span className="text-sm font-semibold text-slate-700">{label}</span>
    <span className="text-xs font-medium text-slate-400 font-mono uppercase">{time}</span>
  </div>
);

const BreakItem = ({ label, range, duration }: { label: string; range: string; duration: string }) => (
  <div className="flex items-center justify-between p-5 bg-[#F8FAFC] rounded-2xl border border-slate-50/50">
    <div className="space-y-1">
      <p className="text-sm font-bold text-slate-800">{label}</p>
      <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{range}</p>
    </div>
    <Badge className="bg-[#DCFCE7] text-[#166534] hover:bg-[#DCFCE7] rounded-lg px-3 py-1 text-[10px] font-bold border-none shadow-none">
      {duration}
    </Badge>
  </div>
);

const formatTime = (value?: string | null) => {
  if (!value) return "--:--";
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatRange = (start?: string | null, end?: string | null) => {
  return `${formatTime(start)} - ${end ? formatTime(end) : "Ongoing"}`;
};

const formatMinutes = (minutes?: number) => {
  return `${minutes ?? 0} min`;
};

// --- Main Components ---
export const TimeTrackingDetails = () => {
    const { data: currentShift } = useCurrentShift();

  const timelineEvents =
    currentShift?.events
      ?.slice()
      .sort(
        (a, b) =>
          new Date(a.eventAt).getTime() - new Date(b.eventAt).getTime(),
      ) ?? [];

  const breakLogs =
    currentShift?.breaks
      ?.slice()
      .sort(
        (a, b) =>
          new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime(),
      ) ?? [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mt-4">
      
      {/* Today's Timeline Column */}
      <div className="bg-white rounded-xl p-8 ">
        <h3 className="text-xl font-bold text-[#1E3A5F] mb-8">Today's Timeline</h3>
        <div className="space-y-3">
          {timelineEvents.length > 0 ? (
            timelineEvents.map((event) => (
              <TimelineItem
                key={event.id}
                label={event.label}
                time={formatTime(event.eventAt)}
              />
            ))
          ) : (
            <div className="p-5 bg-[#F8FAFC] rounded-2xl text-sm text-slate-500">
              No timeline activity yet today.
            </div>
          )}
        </div>
      </div>

      {/* Break Summary Column */}
      <div className="bg-white rounded-xl p-8  flex flex-col">
        <h3 className="text-xl font-bold text-[#1E3A5F] mb-8">Break Summary</h3>
        
        <div className="space-y-3 grow">
          {breakLogs.length > 0 ? (
            breakLogs.map((log, idx) => (
              <BreakItem
                key={log.id}
                label={`Break ${idx + 1}`}
                range={formatRange(log.startedAt, log.endedAt)}
                duration={formatMinutes(log.durationMinutes)}
              />
            ))
          ) : (
            <div className="p-5 bg-[#F8FAFC] rounded-2xl text-sm text-slate-500">
              No breaks recorded for this shift.
            </div>
          )}
        </div>

        {/* Footer Summary */}
        <div className="mt-12 flex items-center justify-between px-2">
          <span className="font-bold text-slate-600">Total Break Time</span>
          <span className="text-xl font-bold text-slate-800">
            {formatMinutes(currentShift?.totalBreakMinutes)}
          </span>
        </div>
      </div>

    </div>
  );
};

export default TimeTrackingDetails;