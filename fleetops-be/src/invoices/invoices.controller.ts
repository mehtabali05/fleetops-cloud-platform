import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { AuthGuard } from '@/guards/auth.guard';
import { Request } from 'express';
import { Res, Param } from "@nestjs/common";
import { Response } from "express";

class PayInvoiceDto {
    amount: number;
}

@UseGuards(AuthGuard)
@Controller("api/invoices")
export class InvoicesController {
    constructor(private readonly service: InvoicesService) { }

    @Get("customer")
    async getCustomerInvoices(@Req() req: Request) {
        const status = req.query.status as string; // ✅ NEW
        return await this.service.getCustomerInvoices(req.headers, status);
    }

    @Get("customer/stats")
    async getStats(@Req() req: Request) {
        return await this.service.getCustomerStats(req.headers);
    }

    // ✅ NEW: Download PDF
    @Get(":id/download")
    async downloadInvoice(
        @Param("id") id: string,
        @Req() req: Request,
        @Res() res: Response // Ensure Response is imported from 'express'
    ) {
        const pdfBuffer = await this.service.generateInvoicePdf(id, req.headers);

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename=invoice-${id}.pdf`,
            "Content-Length": (pdfBuffer as Buffer).length,
        });

        // ✅ Use .end() to send the raw buffer
        res.end(pdfBuffer);
    }

    @Post(":id/pay")
    async payInvoice(
        @Param("id") id: string,
        @Body() body: PayInvoiceDto,
        @Req() req: Request
    ) {
        return this.service.payInvoice(id, body.amount, req.headers);
    }
}
