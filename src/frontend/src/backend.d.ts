import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Invoice {
    id: bigint;
    customerName: string;
    paymentStatus: string;
    discountValue: number;
    paymentMethod: string;
    taxableAmount: number;
    customerPhone: string;
    cgst: number;
    discountAmount: number;
    igst: number;
    createdAt: string;
    discountType: string;
    sgst: number;
    isInterState: boolean;
    grandTotal: number;
    invoiceNumber: string;
    paymentId: string;
    gstRate: number;
    items: Array<Item>;
    customerEmail: string;
    subtotal: number;
}
export interface Item {
    name: string;
    pricePerUnit: number;
    quantity: bigint;
}
export interface backendInterface {
    createInvoice(invoice: Invoice): Promise<Invoice>;
    deleteInvoice(id: bigint): Promise<void>;
    getInvoice(id: bigint): Promise<Invoice>;
    getInvoices(): Promise<Array<Invoice>>;
    getNextInvoiceNumber(): Promise<string>;
    getStats(): Promise<{
        total: bigint;
        revenue: number;
        pending: bigint;
        paid: bigint;
    }>;
    updateInvoice(id: bigint, invoice: Invoice): Promise<void>;
}
