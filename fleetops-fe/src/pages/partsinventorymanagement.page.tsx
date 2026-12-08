import { authClient } from "@/lib/auth-client";
import { useEffect, useMemo, useState } from "react";
import { Bell } from "lucide-react";
import { useManagerPartRequests } from "@/hooks/usePartRequestsQueries";
import { usePartsInventory, usePartsInventoryStats } from "@/hooks/usePartInventoryQueries";
import { useBranches } from "@/hooks/useBranchQueries";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";

import { DynamicOverview } from "@/components/branch/fetchbranch/overview";
import React from "react";
import { PartsInventoryTable } from "@/components/partsinventory/fetchpartsinventory/partsinventorytable";  // You'll create this next
import {
  Package,
  AlertTriangle,
  ShoppingBag,
  DollarSign
} from "lucide-react";
import { Download } from "lucide-react";
import { AddNewPartModal } from "@/components/modals/createparts.modal";
import { PartsRequestManagerTable } from "@/components/partsinventory/parts-request-manager-table";

import { PermissionWrapper } from "@/components/auth/PermissionWrapper";
import { exportToPDF } from "@/utils/export.utils";

export const PartsInventoryPage: React.FC = () => {
  const [role, setRole] = useState<string | null>(null);
  const [showRequests, setShowRequests] = useState(false);

  // query will be used only for manager notification count
  const { data: requests = [] } = useManagerPartRequests(role === "manager");

  useEffect(() => {
    const loadSession = async () => {
      const { data } = await authClient.getSession();
      setRole(data?.user?.role || null);
    };

    loadSession();
  }, []);

  const requestedCount = useMemo(() => {
    return requests.filter((item: any) => item.status === "requested").length;
  }, [requests]);

  const isManager = role === "manager";
  const [searchParams] = useSearchParams();
  const { data: statsData } = usePartsInventoryStats();
  const { data: branches = [] } = useBranches();
  const { data: parts = [] } = usePartsInventory({
    search: searchParams.get("search") || undefined,
    branchId: searchParams.get("branch") || undefined,
    category: searchParams.get("category") || undefined,
    status: searchParams.get("status") || undefined,
  });

  const exportData = (format?: 'csv' | 'pdf') => {
    if (format === 'csv') {
      const headers = ["Part ID,Part Name,Category,Branch,Stock,Cost,Sale Price,Status"];
      const rows = parts.map(p =>
        `"${p.partId}","${p.name}","${p.category}","${p.branch}","${p.quantity}","${p.costPrice}","${p.salePrice}","${p.status}"`
      );
      const csvContent = [headers, ...rows].join("\n");
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.setAttribute("download", `parts_inventory_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      exportToPDF(parts, "Parts Inventory Report", ["Part ID", "Part Name", "Category", "Branch", "Stock", "Cost", "Sale Price", "Status"], ["partId", "name", "category", "branch", "quantity", "costPrice", "salePrice", "status"], "parts_inventory_report");
    }
  };

  return (
    <>
      <DynamicOverview
        pageType="parts"
        title="Overview"
        stats={statsData || [
          {
            label: "Total Parts",
            value: "0",
            icon: Package,
            iconBg: "bg-cyan-400",
          },
          {
            label: "Low Stock",
            value: "0",
            icon: AlertTriangle,
            iconBg: "bg-orange-400",
          },
          {
            label: "Out of Stock",
            value: "0",
            icon: ShoppingBag,
            iconBg: "bg-cyan-400",
          },
          {
            label: "Potential Stock Value",
            value: "$0",
            icon: DollarSign,
            iconBg: "bg-orange-400",
          },
        ]}
        filters={{
          primaryLabel: "All Branches",
          primaryOptions: role === "admin" ? [
            { value: "all", label: "All Branches" },
            ...branches.map((b: any) => ({ value: b.id, label: b.name }))
          ] : [],
          secondaryLabel: "All Categories",
          secondaryOptions: [
            { value: "all", label: "All Categories" },
            { value: "plumbing", label: "Plumbing" },
            { value: "electric", label: "Electric" },
            { value: "appliances", label: "Appliances" },
            { value: "towing", label: "Towing" },
            { value: "brakes", label: "Brakes" },
            { value: "lighting", label: "Lighting" },
          ],
          extraFilters: {
            label: "All Status",
            options: [
              { value: "all", label: "All Status" },
              { value: "in stock", label: "In Stock" },
              { value: "low stock", label: "Low Stock" },
              { value: "out of stock", label: "Out of Stock" },
            ]
          }
        }}
        primaryCta={
          <PermissionWrapper section="parts" action="create">
            <AddNewPartModal />
          </PermissionWrapper>
        }
        secondaryCta={{
          label: "Export",
          icon: Download,
          onClick: (format) => exportData(format),
        }}
      />
      {/* Only manager can see this button */}
      {isManager && (
        <div className="mt-6 flex justify-end">
          <Button
            onClick={() => setShowRequests((prev) => !prev)}
            className="relative rounded-lg bg-[#F8FAFC] cursor-pointer text-slate-700 hover:bg-slate-100 border border-slate-200"
            variant="outline"
          >
            <Bell className="mr-2 h-4 w-4" />
            Part Requests

            {requestedCount > 0 && (
              <span className="ml-2 inline-flex min-w-6 items-center justify-center rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
                {requestedCount}
              </span>
            )}
          </Button>
        </div>
      )}

      {/* Only manager can toggle/open table */}
      {isManager && showRequests && <PartsRequestManagerTable />}

      <PartsInventoryTable />
    </>
  );
};
