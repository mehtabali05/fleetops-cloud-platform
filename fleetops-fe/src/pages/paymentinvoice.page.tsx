import PaymentOverview from "@/components/payments/paymentoverview"
import { InvoiceHistoryTable } from "@/components/payments/paymentstable"

export const PaymentInvoicePage = () => {
    return (
        <>
            <PaymentOverview />
            <InvoiceHistoryTable />
        </>
    )
}