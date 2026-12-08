export class InvoiceResponseDto {
    id: string;
    invoiceNumber: string;
    type: 'rental' | 'service';
    amount: string;
    status: 'paid' | 'pending';
    dueDate: string | null;
    paidDate: string | null;
    description: string | null;
    rvName?: string;
}