import { ArrowRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// --- Types ---
export type StatColor = "blue" | "orange" | "cyan" | "yellow";

export interface StatItemProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: StatColor;
}

// 1. Rental Data Type
export interface RentalItemProps {
  id: string;
  category: string;
  user: string;
  status: "Active" | "Overdue";
  startDate: string;
  endDate: string;
}

// 2. Service Job Data Type
export interface ServiceJobProps {
  id: string;
  vehicle: string;
  issue: string;
  technician: string;
  status: "In Progress" | "Waiting parts" | "Completed";
  priority: "High" | "Medium" | "Low";
}

// 3. Technician Data Type (NEW)
export interface TechnicianItemProps {
  id: string | number;
  name: string;
  task: string;
  clockedIn: string;
  status: "On Break" | "Working" | "Available";
}

// 4. Discriminated Union Prop Type
// We use the 'variant' prop to tell TypeScript which data shape to expect.
type DashboardOverviewProps =
  | {
    variant: "rentals";
    title?: string;
    subTitle?: string;
    stats: StatItemProps[];
    items: RentalItemProps[]
  }
  | {
    variant: "service";
    title?: string;
    subTitle?: string;
    stats: StatItemProps[];
    items: ServiceJobProps[]
  }
  | {
    variant: "technician";
    title?: string;
    subTitle?: string;
    stats?: never; // Technician view has no stats in the screenshot
    items: TechnicianItemProps[]
  };

// --- Sub-Component: Stat Card ---

const StatCard = ({ label, value, icon: Icon, color }: StatItemProps) => {
  const colorStyles = {
    cyan: { bg: "bg-cyan-50", iconBg: "bg-cyan-400" },
    orange: { bg: "bg-orange-50", iconBg: "bg-orange-400" },
    blue: { bg: "bg-sky-50", iconBg: "bg-sky-400" },
    yellow: { bg: "bg-amber-50", iconBg: "bg-amber-400" },
  };

  const theme = colorStyles[color];

  return (
    <div className={cn("flex flex-col justify-between rounded-xl px-3 py-4 h-40", theme.bg)}>
      <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg text-white", theme.iconBg)}>
        <Icon size={20} />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground/80">{label}</p>
        <p className="text-lg font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
};

// --- Sub-Component: Rental Row ---

const RentalRow = (props: RentalItemProps) => {
  const isOverdue = props.status === "Overdue";

  return (
    <div className="flex h-32 w-full items-start justify-between rounded-xl bg-slate-50/80 p-6 transition-colors hover:bg-slate-100 border border-transparent hover:border-slate-200">
      <div className="flex flex-col gap-1">
        <span className="text-lg font-bold text-slate-800">{props.id}</span>
        <span className="text-xs text-muted-foreground">{props.category}</span>
        <span className="pt-2 text-sm font-medium text-slate-600">{props.user}</span>
      </div>
      <div className="flex flex-col items-end justify-between gap-6 h-full">
        <Badge
          variant="outline"
          className={cn(
            "rounded-full px-3 font-normal border-0",
            isOverdue
              ? "bg-red-100 text-red-600 hover:bg-red-100"
              : "bg-green-100 text-green-600 hover:bg-green-100"
          )}
        >
          {props.status}
        </Badge>
        <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
          <span>{props.startDate}</span>
          <ArrowRight size={12} />
          <span>{props.endDate}</span>
        </div>
      </div>
    </div>
  );
};

// --- Sub-Component: Service Job Row ---

const ServiceJobRow = (props: ServiceJobProps) => {
  const getStatusColor = (s: string) => {
    switch (s) {
      case "In Progress": return "bg-blue-100 text-blue-600 hover:bg-blue-100";
      case "Waiting parts": return "bg-red-100 text-red-500 hover:bg-red-100";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case "High": return "bg-red-100 text-red-500 hover:bg-red-100";
      case "Medium": return "bg-yellow-100 text-yellow-600 hover:bg-yellow-100";
      default: return "bg-green-100 text-green-600 hover:bg-green-100";
    }
  };

  return (
    <div className="flex h-32 w-full items-start justify-between rounded-xl bg-slate-50/80 p-6 transition-colors hover:bg-slate-100 border border-transparent hover:border-slate-200">
      <div className="flex flex-col gap-1">
        <span className="text-lg font-bold text-slate-800">{props.id}</span>
        <span className="text-xs font-medium text-slate-500">{props.vehicle}</span>
        <span className="text-xs text-slate-400">{props.issue}</span>
        <span className="pt-2 text-xs font-medium text-slate-700">{props.technician}</span>
      </div>
      <div className="flex flex-col items-end gap-3">
        <Badge className={cn("rounded-full px-3 font-medium border-0 shadow-none", getStatusColor(props.status))}>
          {props.status}
        </Badge>
        <Badge className={cn("rounded-full px-4 font-medium border-0 shadow-none", getPriorityColor(props.priority))}>
          {props.priority}
        </Badge>
      </div>
    </div>
  );
};

// --- Sub-Component: Technician Row (NEW) ---

const TechnicianRow = (props: TechnicianItemProps) => {
  const getStatusStyles = (s: string) => {
    switch (s) {
      case "On Break": return "bg-amber-100 text-amber-700 hover:bg-amber-100";
      case "Working": return "bg-blue-100 text-blue-600 hover:bg-blue-100";
      case "Available": return "bg-green-100 text-green-600 hover:bg-green-100";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="flex w-full items-center justify-between rounded-xl bg-slate-50/80 p-6 transition-colors hover:bg-slate-100 border border-transparent hover:border-slate-200">
      <div className="flex flex-col gap-1">
        <span className="text-lg font-bold text-slate-800">{props.name}</span>
        <span className="text-sm font-medium text-slate-500">{props.task}</span>
        <span className="text-xs text-slate-400 mt-1 font-medium">Clocked in: {props.clockedIn}</span>
      </div>
      <div>
        <Badge className={cn("rounded-full px-4 py-1 text-sm font-medium border-0 shadow-none", getStatusStyles(props.status))}>
          {props.status}
        </Badge>
      </div>
    </div>
  );
};

// --- Main Component ---

export const UniversalDashboardOverview = (props: DashboardOverviewProps) => {
  const { variant, items, title, subTitle } = props;

  // Helper to handle optional stats safely
  const stats = 'stats' in props ? props.stats : undefined;

  // Defaults based on variant
  const getDefaults = () => {
    if (variant === "rentals") return { title: "Rentals Overview", subTitle: "Recent Rentals" };
    if (variant === "service") return { title: "Service Jobs Overview", subTitle: "Active Service Jobs" };
    return { title: "Technician Activity", subTitle: "" };
  };

  const { title: defaultTitle, subTitle: defaultSubTitle } = getDefaults();

  return (
    <Card className="w-full rounded-3xl border-none shadow-sm bg-white">
      <CardHeader className="">
        <CardTitle className="text-xl font-bold text-slate-800">
          {title || defaultTitle}
        </CardTitle>
      </CardHeader>

      <div className="space-y-10 pb-10">

        {/* Render Stats only if they exist (Rentals & Service) */}
        {stats && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 px-4 ">
            {stats.map((stat, idx) => (
              <StatCard key={idx} {...stat} />
            ))}
          </div>
        )}

        <div className=" border border-gray-200 " />

        {/* Dynamic List Section */}
        <div className="space-y-4 px-4">
          {/* Only show subtitle if it exists (Technician view might not need it) */}
          {(subTitle || defaultSubTitle) && (
            <h3 className="text-lg font-medium text-muted-foreground">
              {subTitle || defaultSubTitle}
            </h3>
          )}

          <div className="flex flex-col gap-3">
            {variant === "rentals" && (
              (items as RentalItemProps[]).map((item, idx) => <RentalRow key={idx} {...item} />)
            )}

            {variant === "service" && (
              (items as ServiceJobProps[]).map((item, idx) => <ServiceJobRow key={idx} {...item} />)
            )}

            {variant === "technician" && (
              (items as TechnicianItemProps[]).map((item, idx) => <TechnicianRow key={idx} {...item} />)
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};