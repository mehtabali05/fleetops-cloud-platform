import { useQuery } from "@tanstack/react-query";
import { invoiceService } from "@/services/invoice.service";

export const invoiceKeys = {
    all: ["invoices"],
    stats: ["invoice-stats"],
};

export const useInvoices = (status?: string) => {
    return useQuery({
        queryKey: ["invoices", status],
        queryFn: () => invoiceService.getCustomerInvoices(status),
    });
};

export const useInvoiceStats = () => {
    return useQuery({
        queryKey: invoiceKeys.stats,
        queryFn: invoiceService.getStats,
    });
};