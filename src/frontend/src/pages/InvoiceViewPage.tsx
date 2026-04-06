import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Copy, Mail, Printer, Receipt } from "lucide-react";
import { useState } from "react";
import { useInvoice } from "../hooks/useQueries";

function decodePaymentId(raw: string): {
  paymentId: string;
  billTo: string;
  shipTo: string;
  invoiceDate: string;
  orderId: string;
  gstRate: number;
  currency: string;
} {
  try {
    const parsed = JSON.parse(raw);
    if (parsed.__addr === 1) {
      return {
        paymentId: parsed.payId || "",
        billTo: parsed.billTo || "",
        shipTo: parsed.shipTo || "",
        invoiceDate: parsed.date || "",
        orderId: parsed.orderId || "",
        gstRate: typeof parsed.gst === "number" ? parsed.gst : 0,
        currency: typeof parsed.curr === "string" ? parsed.curr : "INR",
      };
    }
  } catch {
    // not encoded
  }
  return {
    paymentId: raw,
    billTo: "",
    shipTo: "",
    invoiceDate: "",
    orderId: "",
    gstRate: 0,
    currency: "INR",
  };
}

function decodeItemName(raw: string): {
  name: string;
  variant: string;
  edition: string;
} {
  try {
    const p = JSON.parse(raw);
    if (p && typeof p.n === "string")
      return { name: p.n, variant: p.v || "", edition: p.e || "" };
  } catch {}
  return { name: raw, variant: "", edition: "" };
}

export default function InvoiceViewPage() {
  const navigate = useNavigate();
  const { id } = useParams({ from: "/invoices/$id" });
  const { data: invoice, isLoading } = useInvoice(BigInt(id));
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      });
    } catch {
      return dateStr;
    }
  };

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "oklch(0.108 0.031 247)" }}
      >
        <div className="space-y-4 w-full max-w-3xl px-8">
          <Skeleton
            className="h-8 w-48"
            style={{ background: "oklch(0.179 0.052 242)" }}
          />
          <Skeleton
            className="h-96 w-full"
            style={{ background: "oklch(0.179 0.052 242)" }}
          />
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "oklch(0.108 0.031 247)" }}
      >
        <div className="text-center">
          <p style={{ color: "oklch(0.671 0.038 233)" }}>Invoice not found.</p>
          <Button onClick={() => navigate({ to: "/" })} className="mt-4">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const shippingAmount = invoice.cgst || 0;
  const decoded = decodePaymentId(invoice.paymentId);
  const currency = decoded.currency || "INR";
  const formatCurrency = (n: number) =>
    currency === "USD"
      ? `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const billToAddress = decoded.billTo;
  const shipToAddress = decoded.shipTo;
  const actualPaymentId = decoded.paymentId;
  const invoiceDate = decoded.invoiceDate || invoice.createdAt;
  const orderId = decoded.orderId;
  const shipToIsDifferent = shipToAddress && shipToAddress !== billToAddress;

  return (
    <div
      className="min-h-screen"
      style={{ background: "oklch(0.108 0.031 247)" }}
    >
      {/* Action bar — no-print */}
      <div
        className="no-print sticky top-0 z-10 px-8 py-4 flex items-center justify-between"
        style={{
          background: "oklch(0.119 0.036 246)",
          borderBottom: "1px solid oklch(0.228 0.054 240)",
        }}
      >
        <div className="flex items-center gap-4">
          <button
            type="button"
            data-ocid="invoice.cancel_button"
            onClick={() => navigate({ to: "/" })}
            className="p-2 rounded-lg transition-all hover:opacity-80"
            style={{
              background: "oklch(0.228 0.054 240)",
              color: "oklch(0.932 0.016 237)",
            }}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Receipt
              className="w-5 h-5"
              style={{ color: "oklch(0.726 0.153 82)" }}
            />
            <span
              className="font-semibold"
              style={{ color: "oklch(0.932 0.016 237)" }}
            >
              {invoice.invoiceNumber}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            data-ocid="invoice.secondary_button"
            variant="outline"
            size="sm"
            onClick={() => setEmailDialogOpen(true)}
            className="gap-2 text-sm"
            style={{
              background: "transparent",
              border: "1px solid oklch(0.228 0.054 240)",
              color: "oklch(0.932 0.016 237)",
            }}
          >
            <Mail className="w-4 h-4" />
            Email
          </Button>
          <Button
            data-ocid="invoice.secondary_button"
            variant="outline"
            size="sm"
            onClick={() => navigate({ to: `/invoices/${invoice.id}/edit` })}
            className="gap-2 text-sm"
            style={{
              background: "transparent",
              border: "1px solid oklch(0.228 0.054 240)",
              color: "oklch(0.932 0.016 237)",
            }}
          >
            <Copy className="w-4 h-4" />
            Edit
          </Button>
          <Button
            data-ocid="invoice.primary_button"
            size="sm"
            onClick={() => window.print()}
            className="gap-2 text-sm font-semibold"
            style={{
              background: "oklch(0.726 0.153 82)",
              color: "oklch(0.108 0.031 247)",
              border: "none",
            }}
          >
            <Printer className="w-4 h-4" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Invoice document — A4 styled */}
      <div className="invoice-print-container py-8 px-8 flex justify-center">
        <div
          id="invoice-doc"
          className="w-full max-w-3xl rounded-2xl overflow-hidden"
          style={{
            background: "oklch(0.179 0.052 242)",
            border: "1px solid oklch(0.726 0.153 82 / 0.2)",
            boxShadow: "0 20px 60px oklch(0 0 0 / 0.5)",
          }}
        >
          {/* Invoice Header */}
          <div
            className="p-8 flex items-start justify-between"
            style={{
              background: "oklch(0.149 0.042 245)",
              borderBottom: "2px solid oklch(0.726 0.153 82 / 0.3)",
            }}
          >
            <div className="flex items-start gap-5">
              <img
                src="/assets/generated/mystoryova-logo-transparent-transparent.dim_400x160.png"
                alt="Mystoryova Logo"
                className="h-16 w-auto flex-shrink-0 object-contain"
              />
              <div>
                <h1
                  className="font-display text-3xl font-bold tracking-wide"
                  style={{ color: "oklch(0.726 0.153 82)" }}
                >
                  MYSTORYOVA
                </h1>
                <p
                  className="text-sm mt-0.5"
                  style={{ color: "oklch(0.671 0.038 233)" }}
                >
                  Stories That Stay With You
                </p>
                <p
                  className="text-xs mt-1"
                  style={{ color: "oklch(0.671 0.038 233)" }}
                >
                  Author: O. Chiddarwar
                </p>
              </div>
            </div>
            <div className="text-right">
              <div
                className="text-xs font-semibold uppercase tracking-widest mb-1"
                style={{ color: "oklch(0.671 0.038 233)" }}
              >
                Invoice
              </div>
              <div
                className="font-mono text-2xl font-bold"
                style={{ color: "oklch(0.726 0.153 82)" }}
              >
                {invoice.invoiceNumber}
              </div>
              <div
                className="text-sm mt-2"
                style={{ color: "oklch(0.671 0.038 233)" }}
              >
                Date: {formatDate(invoiceDate)}
              </div>
              {orderId && (
                <div
                  className="font-mono text-sm mt-1"
                  style={{ color: "oklch(0.671 0.038 233)" }}
                >
                  Order: {orderId}
                </div>
              )}
              <div className="mt-3">
                <span
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide"
                  style={
                    invoice.paymentStatus.toLowerCase() === "paid"
                      ? {
                          background: "oklch(0.742 0.169 143 / 0.2)",
                          color: "oklch(0.742 0.169 143)",
                          border: "1px solid oklch(0.742 0.169 143 / 0.4)",
                        }
                      : {
                          background: "oklch(0.829 0.167 84 / 0.2)",
                          color: "oklch(0.829 0.167 84)",
                          border: "1px solid oklch(0.829 0.167 84 / 0.4)",
                        }
                  }
                >
                  {invoice.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-8 space-y-8">
            {/* Bill To / Ship To */}
            <div
              className={`grid gap-6 ${shipToIsDifferent ? "grid-cols-3" : "grid-cols-2"}`}
            >
              <div>
                <h3
                  className="text-xs font-semibold uppercase tracking-widest mb-3"
                  style={{ color: "oklch(0.726 0.153 82)" }}
                >
                  Bill To
                </h3>
                <div className="space-y-1">
                  <p
                    className="font-semibold text-base"
                    style={{ color: "oklch(0.932 0.016 237)" }}
                  >
                    {invoice.customerName}
                  </p>
                  <p
                    className="text-sm"
                    style={{ color: "oklch(0.671 0.038 233)" }}
                  >
                    {invoice.customerEmail}
                  </p>
                  <p
                    className="text-sm"
                    style={{ color: "oklch(0.671 0.038 233)" }}
                  >
                    {invoice.customerPhone}
                  </p>
                  {billToAddress && (
                    <p
                      className="text-sm mt-2 whitespace-pre-line"
                      style={{ color: "oklch(0.671 0.038 233)" }}
                    >
                      {billToAddress}
                    </p>
                  )}
                </div>
              </div>

              {shipToIsDifferent && (
                <div>
                  <h3
                    className="text-xs font-semibold uppercase tracking-widest mb-3"
                    style={{ color: "oklch(0.726 0.153 82)" }}
                  >
                    Ship To
                  </h3>
                  <div className="space-y-1">
                    <p
                      className="text-sm whitespace-pre-line"
                      style={{ color: "oklch(0.671 0.038 233)" }}
                    >
                      {shipToAddress}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <h3
                  className="text-xs font-semibold uppercase tracking-widest mb-3"
                  style={{ color: "oklch(0.726 0.153 82)" }}
                >
                  Payment Info
                </h3>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-sm"
                      style={{ color: "oklch(0.671 0.038 233)" }}
                    >
                      Method:
                    </span>
                    <span
                      className="text-sm font-medium"
                      style={{ color: "oklch(0.932 0.016 237)" }}
                    >
                      {invoice.paymentMethod}
                    </span>
                  </div>
                  {actualPaymentId && (
                    <div className="flex items-center gap-2">
                      <span
                        className="text-sm"
                        style={{ color: "oklch(0.671 0.038 233)" }}
                      >
                        Ref ID:
                      </span>
                      <span
                        className="text-sm font-mono"
                        style={{ color: "oklch(0.932 0.016 237)" }}
                      >
                        {actualPaymentId}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Divider */}
            <div style={{ borderTop: "1px solid oklch(0.228 0.054 240)" }} />

            {/* Itemized table */}
            <div>
              <h3
                className="text-xs font-semibold uppercase tracking-widest mb-4"
                style={{ color: "oklch(0.726 0.153 82)" }}
              >
                Items
              </h3>
              <table className="w-full text-sm">
                <thead>
                  <tr
                    style={{
                      background: "oklch(0.149 0.042 245)",
                      borderRadius: "8px",
                    }}
                  >
                    {["Item Name", "Qty", "Unit Price", "Amount"].map(
                      (h, i) => (
                        <th
                          key={h}
                          className={`py-3 px-4 text-xs font-semibold uppercase tracking-wider ${
                            i > 0 ? "text-right" : "text-left"
                          }`}
                          style={{ color: "oklch(0.671 0.038 233)" }}
                        >
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {invoice.items && invoice.items.length > 0 ? (
                    invoice.items.map((item, idx) => {
                      const decoded_item = decodeItemName(item.name);
                      return (
                        <tr
                          // biome-ignore lint/suspicious/noArrayIndexKey: no stable id on items
                          key={idx}
                          style={{
                            borderBottom: "1px solid oklch(0.228 0.054 240)",
                          }}
                        >
                          <td
                            className="py-4 px-4"
                            style={{ color: "oklch(0.932 0.016 237)" }}
                          >
                            <span>{decoded_item.name}</span>
                            {(decoded_item.variant || decoded_item.edition) && (
                              <div className="mt-1 space-y-0.5">
                                {decoded_item.variant && (
                                  <div
                                    className="text-xs"
                                    style={{ color: "oklch(0.671 0.038 233)" }}
                                  >
                                    {decoded_item.variant}
                                  </div>
                                )}
                                {decoded_item.edition && (
                                  <div
                                    className="text-xs"
                                    style={{ color: "oklch(0.671 0.038 233)" }}
                                  >
                                    {decoded_item.edition}
                                  </div>
                                )}
                              </div>
                            )}
                          </td>
                          <td
                            className="py-4 px-4 text-right"
                            style={{ color: "oklch(0.932 0.016 237)" }}
                          >
                            {item.quantity.toString()}
                          </td>
                          <td
                            className="py-4 px-4 text-right"
                            style={{ color: "oklch(0.932 0.016 237)" }}
                          >
                            {formatCurrency(item.pricePerUnit)}
                          </td>
                          <td
                            className="py-4 px-4 text-right font-semibold"
                            style={{ color: "oklch(0.932 0.016 237)" }}
                          >
                            {formatCurrency(
                              Number(item.quantity) * item.pricePerUnit,
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr
                      style={{
                        borderBottom: "1px solid oklch(0.228 0.054 240)",
                      }}
                    >
                      <td
                        className="py-4 px-4"
                        style={{ color: "oklch(0.671 0.038 233)" }}
                        colSpan={4}
                      >
                        N/A
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pricing breakdown */}
            <div className="flex justify-end">
              <div className="w-72 space-y-2">
                <div className="flex justify-between text-sm">
                  <span style={{ color: "oklch(0.671 0.038 233)" }}>
                    Subtotal
                  </span>
                  <span style={{ color: "oklch(0.932 0.016 237)" }}>
                    {formatCurrency(invoice.subtotal)}
                  </span>
                </div>
                {invoice.discountAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span style={{ color: "oklch(0.671 0.038 233)" }}>
                      Discount
                      {invoice.discountType === "percent"
                        ? ` (${invoice.discountValue}%)`
                        : ""}
                    </span>
                    <span style={{ color: "oklch(0.85 0.1 27)" }}>
                      −{formatCurrency(invoice.discountAmount)}
                    </span>
                  </div>
                )}
                {shippingAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span style={{ color: "oklch(0.671 0.038 233)" }}>
                      Shipping
                    </span>
                    <span style={{ color: "oklch(0.932 0.016 237)" }}>
                      +{formatCurrency(shippingAmount)}
                    </span>
                  </div>
                )}
                {(invoice.gstRate > 0 || decoded.gstRate > 0) &&
                  (invoice.igst > 0 || invoice.sgst > 0) && (
                    <>
                      <div className="flex justify-between text-sm">
                        <span style={{ color: "oklch(0.671 0.038 233)" }}>
                          CGST (
                          {(invoice.gstRate > 0
                            ? invoice.gstRate
                            : decoded.gstRate) / 2}
                          %)
                        </span>
                        <span style={{ color: "oklch(0.932 0.016 237)" }}>
                          +{formatCurrency(invoice.igst)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span style={{ color: "oklch(0.671 0.038 233)" }}>
                          SGST (
                          {(invoice.gstRate > 0
                            ? invoice.gstRate
                            : decoded.gstRate) / 2}
                          %)
                        </span>
                        <span style={{ color: "oklch(0.932 0.016 237)" }}>
                          +{formatCurrency(invoice.sgst)}
                        </span>
                      </div>
                    </>
                  )}
                {/* Grand Total Box */}
                <div
                  className="flex justify-between items-center rounded-xl p-4 mt-3"
                  style={{
                    background: "oklch(0.726 0.153 82 / 0.1)",
                    border: "2px solid oklch(0.726 0.153 82 / 0.4)",
                  }}
                >
                  <span
                    className="font-bold text-base"
                    style={{ color: "oklch(0.932 0.016 237)" }}
                  >
                    Grand Total
                  </span>
                  <span
                    className="font-bold text-xl"
                    style={{ color: "oklch(0.726 0.153 82)" }}
                  >
                    {formatCurrency(invoice.grandTotal)}
                  </span>
                </div>
                {!(invoice.gstRate > 0 || decoded.gstRate > 0) && (
                  <p
                    className="text-xs mt-2 text-right"
                    style={{ color: "oklch(0.671 0.038 233)" }}
                  >
                    GST not applicable
                  </p>
                )}
              </div>
            </div>

            {/* QR Code + Footer */}
            <div
              className="flex items-end justify-between pt-6"
              style={{ borderTop: "1px solid oklch(0.228 0.054 240)" }}
            >
              <div className="text-center">
                <img
                  src="/assets/frame_1-019d3fa2-af22-761f-9fea-ef30692cc37d.png"
                  alt="QR Code - mystoryova.com"
                  width={100}
                  height={100}
                  className="rounded-lg"
                  style={{ border: "1px solid oklch(0.228 0.054 240)" }}
                />
                <p
                  className="text-[10px] mt-1"
                  style={{ color: "oklch(0.671 0.038 233)" }}
                >
                  mystoryova.com
                </p>
              </div>
              <div className="text-right max-w-xs">
                <p
                  className="text-sm font-medium"
                  style={{ color: "oklch(0.726 0.153 82)" }}
                >
                  Thank you for choosing Mystoryova.
                </p>
                <p
                  className="text-xs mt-1"
                  style={{ color: "oklch(0.671 0.038 233)" }}
                >
                  Stories That Stay With You.
                </p>
                <p
                  className="text-xs mt-3"
                  style={{ color: "oklch(0.671 0.038 233 / 0.7)" }}
                >
                  This is a computer-generated invoice and does not require a
                  signature.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Email upgrade dialog */}
      <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
        <DialogContent
          data-ocid="email.dialog"
          style={{
            background: "oklch(0.179 0.052 242)",
            border: "1px solid oklch(0.228 0.054 240)",
            color: "oklch(0.932 0.016 237)",
          }}
        >
          <DialogHeader>
            <DialogTitle style={{ color: "oklch(0.726 0.153 82)" }}>
              Email Invoice
            </DialogTitle>
            <DialogDescription style={{ color: "oklch(0.671 0.038 233)" }}>
              Email sending requires a paid plan upgrade.
            </DialogDescription>
          </DialogHeader>
          <div
            className="rounded-xl p-5 text-sm"
            style={{
              background: "oklch(0.726 0.153 82 / 0.08)",
              border: "1px solid oklch(0.726 0.153 82 / 0.2)",
            }}
          >
            <p style={{ color: "oklch(0.932 0.016 237)" }}>
              To send invoices by email, please upgrade to the{" "}
              <strong style={{ color: "oklch(0.726 0.153 82)" }}>
                Premium Plan
              </strong>
              .
            </p>
            <p className="mt-2" style={{ color: "oklch(0.671 0.038 233)" }}>
              You can download the invoice as PDF using the button above and
              send it manually.
            </p>
          </div>
          <div className="flex justify-end">
            <Button
              data-ocid="email.close_button"
              onClick={() => setEmailDialogOpen(false)}
              style={{
                background: "oklch(0.726 0.153 82)",
                color: "oklch(0.108 0.031 247)",
                border: "none",
              }}
            >
              Got it
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
