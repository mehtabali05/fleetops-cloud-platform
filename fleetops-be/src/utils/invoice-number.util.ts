export const generateInvoiceNumber = (count: number) => {
    const year = new Date().getFullYear();
    return `INV-${year}-${String(count + 1).padStart(4, "0")}`;
};