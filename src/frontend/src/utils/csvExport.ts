import type { Invoice } from "../backend";

export function downloadCSV(invoices: Invoice[]) {
  const headers = [
    "Invoice #",
    "Customer",
    "Email",
    "Phone",
    "Items",
    "Subtotal",
    "Discount",
    "Taxable Amount",
    "GST Rate",
    "CGST",
    "SGST",
    "IGST",
    "Grand Total",
    "Status",
    "Method",
    "Payment ID",
    "Date",
  ];

  const rows = invoices.map((inv) => [
    inv.invoiceNumber,
    inv.customerName,
    inv.customerEmail,
    inv.customerPhone,
    inv.items.map((item) => `${item.name} x${item.quantity}`).join("; "),
    inv.subtotal.toFixed(2),
    inv.discountAmount.toFixed(2),
    inv.taxableAmount.toFixed(2),
    `${inv.gstRate}%`,
    inv.cgst.toFixed(2),
    inv.sgst.toFixed(2),
    inv.igst.toFixed(2),
    inv.grandTotal.toFixed(2),
    inv.paymentStatus,
    inv.paymentMethod,
    inv.paymentId,
    inv.createdAt,
  ]);

  const escapeCSV = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCSV).join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `mystoryova-invoices-${new Date().toISOString().split("T")[0]}.csv`,
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
