import { axios } from "@/configs/axios.config";

export const invoiceService = {
    // ✅ Add status parameter and use axios 'params' for best practice
    getCustomerInvoices: (status?: string) =>
        axios.get("/invoices/customer", {
            params: { status: status === "all" ? undefined : status }
        }).then(res => res.data),

    getStats: () =>
        axios.get("/invoices/customer/stats").then(res => res.data),

    downloadInvoice: (id: string) =>
        axios.get(`/invoices/${id}/download`, {
            responseType: 'blob', // Crucial for PDF/Binary data
        }).then(res => res.data),
};