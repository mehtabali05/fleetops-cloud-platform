import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { database } from '@/configs/connection.config';
import { invoices, rentals, rvListings, customers } from '@/schemas/schema';
import { desc, eq, and } from 'drizzle-orm';
import { generateInvoiceNumber } from '@/utils/invoice-number.util';
import { auth } from "@/lib/auth";
import PDFDocument from "pdfkit";

@Injectable()
export class InvoicesService {

  // Helper to get user from Better Auth headers
  private async getCustomerIdFromHeaders(reqHeaders: any) {
    const headers = new Headers();
    Object.entries(reqHeaders || {}).forEach(([k, v]) => headers.set(k, String(v)));

    const session = await auth.api.getSession({ headers });
    if (!session?.user?.id) throw new UnauthorizedException("Session expired");

    const [customer] = await database
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.userId, session.user.id));

    if (!customer) throw new NotFoundException("Customer profile not found");
    return customer.id;
  }

  async createRentalInvoice(rental: any) {
    const existing = await database.select().from(invoices);
    const invoiceNumber = generateInvoiceNumber(existing.length);

    const [rv] = await database
      .select({ name: rvListings.name })
      .from(rvListings)
      .where(eq(rvListings.id, rental.rvListingId));

    await database.insert(invoices).values({
      invoiceNumber,
      customerId: rental.customerId,
      rentalId: rental.id,
      type: "rental",
      amount: rental.totalAmount,
      status: "paid",
      paidDate: new Date().toISOString().split("T")[0],
      dueDate: rental.startDate,
      description: `Rental for ${rv?.name || 'RV'}`,
    });
  }

  // ✅ CREATE SERVICE INVOICE
  async createServiceInvoice(service: any) {
    if (!service?.customerId) {
      throw new NotFoundException("Service must have customerId");
    }

    const existing = await database.select().from(invoices);
    const invoiceNumber = generateInvoiceNumber(existing.length);

    await database.insert(invoices).values({
      invoiceNumber,
      customerId: service.customerId,
      serviceId: service.id, // ✅ IMPORTANT FIX
      rentalId: service.rentalId ?? null,
      type: "service",
      amount: service.cost ? service.cost.toString() : "0",
      paidAmount: "0",
      status: "pending",
      dueDate: new Date().toISOString().split("T")[0],
      description: `Service: ${service.jobDescription || "-"}`,
    });
  }


  async getCustomerInvoices(reqHeaders: any, status?: string) {
    const customerId = await this.getCustomerIdFromHeaders(reqHeaders);

    const conditions = [eq(invoices.customerId, customerId)];

    if (status && status !== "all") {
      conditions.push(eq(invoices.status, status as "paid" | "pending")); // ✅ FIX TYPE
    }

    const result = await database
      .select({
        id: invoices.id,
        invoiceNumber: invoices.invoiceNumber,
        rentalId: rentals.id,
        displayRentalId: rentals.id,
        serviceId: invoices.serviceId,
        type: invoices.type,
        amount: invoices.amount,
        status: invoices.status,
        dueDate: invoices.dueDate,
        paidDate: invoices.paidDate,
        description: invoices.description,
        rvName: rvListings.name,
      })
      .from(invoices)
      .leftJoin(rentals, eq(invoices.rentalId, rentals.id))
      .leftJoin(rvListings, eq(rentals.rvListingId, rvListings.id))
      .where(and(...conditions)) // ✅ FIX
      .orderBy(desc(invoices.createdAt));

    return result.map((inv) => ({
      ...inv,
      rentalId: inv.rentalId
        ? `RNT-${inv.rentalId.slice(-6).toUpperCase()}`
        : null,
    }));
  }

  async getCustomerStats(reqHeaders: any) {
    const customerId = await this.getCustomerIdFromHeaders(reqHeaders);

    const all = await database
      .select()
      .from(invoices)
      .where(eq(invoices.customerId, customerId));

    const currentYear = new Date().getFullYear();

    const pending = all
      .filter(i => i.status === "pending")
      .reduce((sum, i) => sum + Number(i.amount), 0);

    const paidThisYear = all
      .filter(i =>
        i.status === "paid" &&
        i.paidDate && new Date(i.paidDate).getFullYear() === currentYear
      )
      .reduce((sum, i) => sum + Number(i.amount), 0);

    return {
      pending: pending.toFixed(2),
      paidThisYear: paidThisYear.toFixed(2),
      totalInvoices: all.length,
    };
  }

  async generateInvoicePdf(invoiceId: string, reqHeaders: any) {
    const customerId = await this.getCustomerIdFromHeaders(reqHeaders);

    const [invoice] = await database
      .select()
      .from(invoices)
      .where(eq(invoices.id, invoiceId));

    if (!invoice || invoice.customerId !== customerId) {
      throw new NotFoundException("Invoice not found");
    }

    // Create PDF
    const doc = new PDFDocument();

    // Collect buffer
    const buffers: any[] = [];
    doc.on("data", buffers.push.bind(buffers));

    return new Promise((resolve) => {
      doc.on("end", () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      // 🧾 PDF CONTENT
      doc.fontSize(20).text("Invoice", { align: "center" });
      doc.moveDown();

      doc.fontSize(12).text(`Invoice #: ${invoice.invoiceNumber}`);
      doc.text(`Type: ${invoice.type}`);
      doc.text(`Amount: $${invoice.amount}`);
      doc.text(`Status: ${invoice.status}`);
      doc.text(`Due Date: ${invoice.dueDate}`);
      doc.text(`Paid Date: ${invoice.paidDate || "N/A"}`);
      doc.text(`Description: ${invoice.description}`);

      doc.end();
    });
  }

  // ✅ PAY / PARTIAL PAYMENT
  async payInvoice(
    invoiceId: string,
    amount: number,
    reqHeaders: any
  ) {
    const customerId = await this.getCustomerIdFromHeaders(reqHeaders);

    const [invoice] = await database
      .select()
      .from(invoices)
      .where(eq(invoices.id, invoiceId));

    if (!invoice || invoice.customerId !== customerId) {
      throw new NotFoundException("Invoice not found");
    }

    const currentPaid = Number(invoice.paidAmount || 0);
    const total = Number(invoice.amount);

    const newPaid = currentPaid + amount;

    let status: "pending" | "paid" = "pending"; // ✅ FIX

    if (newPaid >= total) {
      status = "paid";
    }

    const [updated] = await database
      .update(invoices)
      .set({
        paidAmount: newPaid.toString(),
        status,
        paidDate:
          status === "paid"
            ? new Date().toISOString().split("T")[0] // ✅ FIX
            : null,
      })
      .where(eq(invoices.id, invoiceId))
      .returning();

    return updated;
  }

}