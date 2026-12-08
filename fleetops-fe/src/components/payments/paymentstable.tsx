import { type ColumnDef } from "@tanstack/react-table";
import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableProvider } from "@/providers/table.provider";
import {
  TableComponent,
  SortedHeader,
} from "@/components/common/tablecomponent";
import { useInvoices } from "@/hooks/useInvoices";
import { invoiceService } from "@/services/invoice.service";

type Invoice = {
  id: string;
  rentalId: string;
  type: "Rental" | "Service";
  description: string;
  amount: string;
  status: "Paid" | "Pending";
  paidDate?: string;
  dueDate: string;
};

export function InvoiceHistoryTable() {
  const [status] = useState("all"); // ✅

  // const { data } = useInvoices(status);

  const { data: invoices = [], isLoading } = useInvoices(status);

  const formattedData = useMemo(() => {
    return invoices.map((inv: any) => ({
      id: inv.id,
      rentalId: inv.rentalId, // better for UI
      type: inv.type === "rental" ? "Rental" : "Service",
      description: inv.description || inv.rvName || "-",
      amount: `$${Number(inv.amount).toFixed(2)}`,
      status: inv.status === "paid" ? "Paid" : "Pending",
      paidDate: inv.paidDate
        ? new Date(inv.paidDate).toLocaleDateString()
        : undefined,
      dueDate: inv.dueDate
        ? new Date(inv.dueDate).toLocaleDateString()
        : "-",
    }));
  }, [invoices]);

  const columns: ColumnDef<Invoice>[] = useMemo(
    () => [
      {
        accessorKey: "rentalId",
        header: (info) => <SortedHeader header={info.header} label="Rental ID" />,
        cell: ({ row }) => (
          <div className="font-semibold text-slate-700">{row.getValue("rentalId")}</div>
        ),
      },
      {
        accessorKey: "type",
        header: (info) => <SortedHeader header={info.header} label="Type" />,
        cell: ({ row }) => {
          const type = row.getValue("type") as string;
          return (
            <Badge className={cn(
              "rounded-full px-4 py-0.5 text-[10px] font-bold border-none shadow-none",
              type === "Rental" ? "bg-blue-50 text-blue-500" : "bg-purple-50 text-purple-500"
            )}>
              {type}
            </Badge>
          );
        },
      },
      {
        accessorKey: "description",
        header: (info) => <SortedHeader header={info.header} label="Description" />,
        cell: ({ row }) => (
          <div className="text-slate-400 font-medium max-w-75 truncate">
            {row.getValue("description")}
          </div>
        ),
      },
      {
        accessorKey: "amount",
        header: (info) => <SortedHeader header={info.header} label="Amount" />,
        cell: ({ row }) => (
          <div className="font-bold text-slate-700">{row.getValue("amount")}</div>
        ),
      },
      {
        accessorKey: "status",
        header: (info) => <SortedHeader header={info.header} label="Status" />,
        cell: ({ row }) => {
          const status = row.original.status;
          const paidDate = row.original.paidDate;
          return (
            <div className="flex flex-col gap-0.5">
              <Badge className={cn(
                "rounded-full w-fit px-3 py-0.5 text-[10px] font-bold border-none shadow-none",
                status === "Paid" ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#FEF9C3] text-[#854D0E]"
              )}>
                {status}
              </Badge>
              {paidDate && (
                <span className="text-[9px] text-slate-400 font-medium px-1 uppercase tracking-tight">
                  Paid: {paidDate}
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "dueDate",
        header: (info) => <SortedHeader header={info.header} label="Due Date" />,
        cell: ({ row }) => (
          <div className="text-slate-700 font-semibold">{row.getValue("dueDate")}</div>
        ),
      },
      {
        id: "actions",
        header: (info) => <SortedHeader header={info.header} label="Actions" />,
        cell: ({ row }) => {
          const invoiceId = row.original.id;

          const handleDownload = async () => {
            try {
              // ✅ Use the service instead of manual fetch
              const data = await invoiceService.downloadInvoice(invoiceId);

              const url = window.URL.createObjectURL(new Blob([data]));
              const a = document.createElement("a");
              a.href = url;
              a.download = `invoice-${invoiceId}.pdf`;
              document.body.appendChild(a);
              a.click();
              window.URL.revokeObjectURL(url);
              a.remove();
            } catch (error) {
              console.error("Download failed", error);
            }
          };
          return (
            <div className="flex justify-center pr-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleDownload}
                className="bg-[#F1F5F9] hover:bg-slate-200 text-slate-600 rounded-xl h-10 w-10 border-none shadow-none"
              >
                <Download className="size-4" />
              </Button>
            </div>
          )
        }
      },
    ],
    []
  );

  return (
    <div className="overflow-hidden bg-white mt-4 rounded-2xl">
      <TableProvider data={formattedData} columns={columns as ColumnDef<any, any>[]}>
        {() => <TableComponent isLoading={isLoading} />}
      </TableProvider>
    </div>
  );
}