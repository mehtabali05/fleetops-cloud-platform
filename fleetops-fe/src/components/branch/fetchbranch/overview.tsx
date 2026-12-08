import React from "react";
import {
  ChevronDown,
  Download,
  Package,
  AlertTriangle,
  ShoppingBag,
  DollarSign
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BsFillPlusSquareFill } from "react-icons/bs";

// Map icon names to components
const iconMap: Record<string, any> = {
  Package,
  AlertTriangle,
  ShoppingBag,
  DollarSign,
};

interface Stat {
  label: string;
  value: string;
  icon: any;
  iconBg: string;
}

interface DynamicOverviewProps {
  pageType: "branches" | "rentals" | "services" | "sales" | "parts";
  title: string;
  stats: Stat[];
  filters?: {
    primaryLabel: string;
    primaryOptions: Array<{ value: string; label: string }>;
    secondaryLabel: string;
    secondaryOptions: Array<{ value: string; label: string }>;
    extraFilters?: {
      label: string;
      options: Array<{ value: string; label: string }>;
    };
  };
  primaryCta:
  | {
    label: string;
    path: string;
  }
  | React.ReactNode;
  secondaryCta?: {
    label: string;
    icon: any;
    onClick: (format?: 'csv' | 'pdf') => void;
  };
}

export function DynamicOverview({
  pageType,
  title,
  stats,
  filters,
  primaryCta,
  secondaryCta,
}: DynamicOverviewProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const branchFilter = searchParams.get("branch") || "all";
  const statusFilter = searchParams.get("status") || "all";
  const categoryFilter = searchParams.get("category") || "all";

  const handleFilterChange = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === "all") {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    setSearchParams(newParams);
  };

  const renderPrimaryCta = () => {
    if (React.isValidElement(primaryCta)) {
      return primaryCta;
    }

    const cta = primaryCta as { label: string; path?: string };
    return (
      <Button
        onClick={() => cta.path && navigate(cta.path)}
        className="rounded-lg w-fit text-sm bg-rvlightblue cursor-pointer font-OutfitMedium px-6 py-2 text-slate-800 hover:bg-cyan-500 flex items-center gap-2"
      >
        <BsFillPlusSquareFill className="h-4 w-4" />
        {cta.label}
      </Button>
    );
  };

  return (
    <div className="space-y-6 bg-white rounded-2xl p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-OutfitSemibold text-rvblue ">{title}</h1>

        <div className="flex items-center gap-3">
          {/* Branch Filter (Primary) */}
          {filters?.primaryOptions && filters.primaryOptions.length > 0 && (
            <Select value={branchFilter} onValueChange={(v) => handleFilterChange("branch", v)}>
              <SelectTrigger className="w-[180px] py-6 rounded-lg border-none bg-rv-white ">
                <SelectValue placeholder={filters.primaryLabel} />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {filters.primaryOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Category Filter (Secondary) */}
          {filters?.secondaryOptions && filters.secondaryOptions.length > 0 && (
            <Select
              value={pageType === "parts" ? categoryFilter : (pageType === "sales" ? categoryFilter : statusFilter)}
              onValueChange={(v) => handleFilterChange(pageType === "parts" ? "category" : (pageType === "sales" ? "category" : "status"), v)}
            >
              <SelectTrigger className="w-[180px] py-6 rounded-lg border-none bg-rv-white ">
                <SelectValue placeholder={filters.secondaryLabel} />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {filters.secondaryOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Status Filter (Extra) */}
          {filters?.extraFilters && filters.extraFilters.options.length > 0 && (
            <Select value={statusFilter} onValueChange={(v) => handleFilterChange("status", v)}>
              <SelectTrigger className="w-[180px] py-6 rounded-lg border-none bg-rv-white ">
                <SelectValue placeholder={filters.extraFilters.label} />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {filters.extraFilters.options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Secondary CTA (Export) */}
          {secondaryCta && (
            <div className="inline-flex items-center rounded-lg bg-rv-exportbtn text-white shadow-sm overflow-hidden border border-slate-700/50">
              {/* Main Action Area - Defaults to standard export */}
              <button
                onClick={() => secondaryCta.onClick()}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium hover:bg-white/10 transition-colors"
              >
                <Download className="h-4 w-4" />
                {secondaryCta.label || "Export"}
              </button>

              {/* Vertical Divider */}
              <div className="h-11 w-[1px] bg-white/20" />

              {/* Dropdown for specific formats */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="flex items-center h-full bg-[#4B4B4B] px-3 py-3.5 hover:bg-white/10 transition-colors outline-none"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="rounded-xl min-w-[120px]">
                  <DropdownMenuItem
                    onClick={() => secondaryCta.onClick('pdf')}
                    className="cursor-pointer py-2"
                  >
                    Export as PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => secondaryCta.onClick('csv')}
                    className="cursor-pointer py-2"
                  >
                    Export as CSV
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          {/* Primary CTA */}
          {renderPrimaryCta()}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => {
          let Icon = stat.icon;
          if (typeof Icon === 'string' && iconMap[Icon]) {
            Icon = iconMap[Icon];
          }
          return (
            <div
              key={stat.label}
              className="flex items-center justify-between rounded-2xl bg-rv-tableheader p-5 "
            >
              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold text-slate-800">
                  {stat.value}
                </p>
              </div>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${index % 2 === 0 ? "bg-cyan-400" : "bg-orange-400"
                  } text-white shadow-md`}
              >
                {
                  (typeof Icon === 'function' || (typeof Icon === 'object' && Icon !== null)) ? <Icon className="h-6 w-6" /> : <img src={stat.icon} alt={stat.label} className="w-full p-3.5" />
                }
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
} 
