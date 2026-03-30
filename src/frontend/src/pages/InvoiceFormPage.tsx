import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import {
  ArrowLeft,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Plus,
  Printer,
  Save,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Invoice } from "../backend";
import { useActor } from "../hooks/useActor";
import {
  useCreateInvoice,
  useInvoice,
  useNextInvoiceNumber,
  useUpdateInvoice,
} from "../hooks/useQueries";

const inputStyle = {
  background: "oklch(0.149 0.042 245)",
  border: "1px solid oklch(0.228 0.054 240)",
  color: "oklch(0.932 0.016 237)",
};

const labelStyle = { color: "oklch(0.932 0.016 237)" };

type LineItem = {
  id: number;
  name: string;
  variant: string;
  edition: string;
  quantity: string;
  pricePerUnit: string;
};

type FormData = {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentStatus: string;
  paymentMethod: string;
  paymentId: string;
  discountType: string;
  discountValue: string;
  shippingAmount: string;
  billToAddress: string;
  shipToAddress: string;
  sameAsBilling: boolean;
  invoiceDate: string;
  orderId: string;
};

const defaultForm: FormData = {
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  paymentStatus: "Pending",
  paymentMethod: "UPI",
  paymentId: "",
  discountType: "flat",
  discountValue: "",
  shippingAmount: "",
  billToAddress: "",
  shipToAddress: "",
  sameAsBilling: true,
  invoiceDate: new Date().toISOString().split("T")[0],
  orderId: "",
};

const defaultItem = (): LineItem => ({
  id: Date.now() + Math.random(),
  name: "",
  variant: "",
  edition: "",
  quantity: "1",
  pricePerUnit: "",
});

// Encode extra fields (addresses, date, paymentId) into a single string
function encodePaymentId(
  paymentId: string,
  billTo: string,
  shipTo: string,
  invoiceDate: string,
  orderId: string,
): string {
  return JSON.stringify({
    __addr: 1,
    payId: paymentId,
    billTo,
    shipTo,
    date: invoiceDate,
    orderId,
  });
}

function decodePaymentId(raw: string): {
  paymentId: string;
  billTo: string;
  shipTo: string;
  invoiceDate: string;
  orderId: string;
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
  };
}

export default function InvoiceFormPage() {
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as { id?: string };
  const search = useSearch({ strict: false }) as { duplicate?: string };

  const { actor, isFetching } = useActor();
  const isEdit = !!params.id;
  const invoiceId = params.id ? BigInt(params.id) : null;
  const duplicateId = search.duplicate ? BigInt(search.duplicate) : null;

  const [form, setForm] = useState<FormData>(defaultForm);
  const [items, setItems] = useState<LineItem[]>([defaultItem()]);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { data: nextNumber } = useNextInvoiceNumber();
  const { data: editInvoice } = useInvoice(invoiceId);
  const createInvoice = useCreateInvoice();
  const updateInvoice = useUpdateInvoice();

  useEffect(() => {
    if (!isEdit && nextNumber) setInvoiceNumber(nextNumber);
  }, [isEdit, nextNumber]);

  useEffect(() => {
    if (isEdit && editInvoice) {
      setInvoiceNumber(editInvoice.invoiceNumber);
      const decoded = decodePaymentId(editInvoice.paymentId);
      const invoiceDate =
        decoded.invoiceDate || editInvoice.createdAt.split("T")[0];
      const sameAsBilling =
        !decoded.shipTo || decoded.billTo === decoded.shipTo;
      setForm({
        customerName: editInvoice.customerName,
        customerEmail: editInvoice.customerEmail,
        customerPhone: editInvoice.customerPhone,
        paymentStatus: editInvoice.paymentStatus,
        paymentMethod: editInvoice.paymentMethod,
        paymentId: decoded.paymentId,
        discountType: editInvoice.discountType || "flat",
        discountValue: editInvoice.discountValue
          ? editInvoice.discountValue.toString()
          : "",
        shippingAmount: editInvoice.cgst > 0 ? editInvoice.cgst.toString() : "",
        billToAddress: decoded.billTo,
        shipToAddress: decoded.shipTo,
        sameAsBilling,
        invoiceDate,
        orderId: decoded.orderId,
      });
      if (editInvoice.items && editInvoice.items.length > 0) {
        setItems(
          editInvoice.items.map((item, i) => {
            let name = item.name;
            let variant = "";
            let edition = "";
            try {
              const p = JSON.parse(item.name);
              if (p && typeof p.n === "string") {
                name = p.n;
                variant = p.v || "";
                edition = p.e || "";
              }
            } catch {}
            return {
              id: i + 1,
              name,
              variant,
              edition,
              quantity: item.quantity.toString(),
              pricePerUnit: item.pricePerUnit.toString(),
            };
          }),
        );
      }
    }
  }, [isEdit, editInvoice]);

  // Duplicate flow
  useEffect(() => {
    if (!duplicateId || !actor) return;
    (async () => {
      try {
        const [source, num] = await Promise.all([
          actor.getInvoice(duplicateId),
          actor.getNextInvoiceNumber(),
        ]);
        setInvoiceNumber(num);
        const decoded = decodePaymentId(source.paymentId);
        const sameAsBilling =
          !decoded.shipTo || decoded.billTo === decoded.shipTo;
        setForm({
          customerName: source.customerName,
          customerEmail: source.customerEmail,
          customerPhone: source.customerPhone,
          paymentStatus: "Pending",
          paymentMethod: source.paymentMethod,
          paymentId: "",
          discountType: source.discountType || "flat",
          discountValue: source.discountValue
            ? source.discountValue.toString()
            : "",
          shippingAmount: source.cgst > 0 ? source.cgst.toString() : "",
          billToAddress: decoded.billTo,
          shipToAddress: decoded.shipTo,
          sameAsBilling,
          invoiceDate: new Date().toISOString().split("T")[0],
          orderId: decoded.orderId,
        });
        if (source.items && source.items.length > 0) {
          setItems(
            source.items.map((item, i) => {
              let name = item.name;
              let variant = "";
              let edition = "";
              try {
                const p = JSON.parse(item.name);
                if (p && typeof p.n === "string") {
                  name = p.n;
                  variant = p.v || "";
                  edition = p.e || "";
                }
              } catch {}
              return {
                id: i + 1,
                name,
                variant,
                edition,
                quantity: item.quantity.toString(),
                pricePerUnit: item.pricePerUnit.toString(),
              };
            }),
          );
        }
      } catch {
        toast.error("Failed to load duplicate source");
      }
    })();
  }, [duplicateId, actor]);

  // Calculations
  const discountValue = Number.parseFloat(form.discountValue) || 0;
  const shippingAmount = Number.parseFloat(form.shippingAmount) || 0;

  const subtotal = items.reduce((sum, item) => {
    const qty = Number.parseFloat(item.quantity) || 0;
    const price = Number.parseFloat(item.pricePerUnit) || 0;
    return sum + qty * price;
  }, 0);

  const discountAmount =
    form.discountType === "percent"
      ? subtotal * (discountValue / 100)
      : Math.min(discountValue, subtotal);

  const grandTotal = subtotal - discountAmount + shippingAmount;

  const formatCurrency = (n: number) =>
    `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const update = (field: keyof FormData, value: string | boolean) =>
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      // If sameAsBilling toggled on, sync shipTo
      if (field === "sameAsBilling" && value === true) {
        next.shipToAddress = prev.billToAddress;
      }
      // If billToAddress changes and sameAsBilling, keep shipTo in sync
      if (field === "billToAddress" && prev.sameAsBilling) {
        next.shipToAddress = value as string;
      }
      return next;
    });

  const updateItem = (index: number, field: keyof LineItem, value: string) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const addItem = () => setItems((prev) => [...prev, defaultItem()]);

  const removeItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor || isFetching) {
      toast.error("Please wait, loading...");
      return;
    }
    setIsSaving(true);
    try {
      const encodedPaymentId = encodePaymentId(
        form.paymentId,
        form.billToAddress,
        form.sameAsBilling ? form.billToAddress : form.shipToAddress,
        form.invoiceDate,
        form.orderId,
      );

      const invoice: Invoice = {
        id: invoiceId ?? BigInt(0),
        invoiceNumber,
        createdAt: form.invoiceDate
          ? `${form.invoiceDate}T00:00:00.000Z`
          : isEdit && editInvoice
            ? editInvoice.createdAt
            : new Date().toISOString(),
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        customerPhone: form.customerPhone,
        items: items.map((item) => ({
          name:
            item.variant || item.edition
              ? JSON.stringify({
                  n: item.name,
                  v: item.variant,
                  e: item.edition,
                })
              : item.name,
          pricePerUnit: Number.parseFloat(item.pricePerUnit) || 0,
          quantity: BigInt(Math.round(Number.parseFloat(item.quantity) || 1)),
        })),
        discountType: form.discountType,
        discountValue,
        discountAmount,
        gstRate: 0,
        isInterState: false,
        subtotal,
        taxableAmount: grandTotal,
        cgst: shippingAmount,
        sgst: 0,
        igst: 0,
        grandTotal,
        paymentStatus: form.paymentStatus,
        paymentMethod: form.paymentMethod,
        paymentId: encodedPaymentId,
      };

      if (isEdit && invoiceId) {
        await updateInvoice.mutateAsync({ id: invoiceId, invoice });
        toast.success("Invoice updated successfully");
        navigate({ to: `/invoices/${invoiceId}` });
      } else {
        const created = await createInvoice.mutateAsync(invoice);
        toast.success(`Invoice ${invoiceNumber} created successfully`);
        navigate({ to: `/invoices/${created.id}` });
      }
    } catch {
      toast.error("Failed to save invoice. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const sectionStyle = {
    background: "oklch(0.179 0.052 242)",
    border: "1px solid oklch(0.228 0.054 240)",
  };

  return (
    <div
      className="flex min-h-screen"
      style={{ background: "oklch(0.108 0.031 247)" }}
    >
      {/* Sidebar */}
      <aside
        className="fixed left-0 top-0 h-full w-60 flex flex-col z-30"
        style={{
          background: "oklch(0.119 0.036 246)",
          borderRight: "1px solid oklch(0.228 0.054 240)",
        }}
      >
        <div
          className="p-6"
          style={{ borderBottom: "1px solid oklch(0.228 0.054 240)" }}
        >
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/mystoryova-logo-transparent.dim_400x160.png"
              alt="Mystoryova"
              className="h-10 w-auto"
            />
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all hover:opacity-80"
            style={{ color: "oklch(0.671 0.038 233)" }}
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </button>
          <button
            type="button"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium"
            style={{
              background: "oklch(0.228 0.054 240)",
              color: "oklch(0.726 0.153 82)",
              borderLeft: "3px solid oklch(0.726 0.153 82)",
            }}
          >
            <FileText className="w-4 h-4" />
            {isEdit ? "Edit Invoice" : "New Invoice"}
          </button>
        </nav>
        <div
          className="p-4"
          style={{ borderTop: "1px solid oklch(0.228 0.054 240)" }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold"
              style={{
                background: "oklch(0.726 0.153 82 / 0.2)",
                color: "oklch(0.726 0.153 82)",
              }}
            >
              OC
            </div>
            <div>
              <p
                className="text-sm font-medium"
                style={{ color: "oklch(0.932 0.016 237)" }}
              >
                O. Chiddarwar
              </p>
              <p
                className="text-xs"
                style={{ color: "oklch(0.671 0.038 233)" }}
              >
                Administrator
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("mystoryova_auth");
              navigate({ to: "/login" });
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium"
            style={{
              background: "oklch(0.577 0.245 27.325 / 0.1)",
              color: "oklch(0.85 0.1 27)",
              border: "1px solid oklch(0.577 0.245 27.325 / 0.2)",
            }}
          >
            <LogOut className="w-3 h-3" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="ml-60 flex-1 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              data-ocid="form.cancel_button"
              onClick={() => navigate({ to: "/" })}
              className="p-2 rounded-lg transition-all hover:opacity-80"
              style={{
                background: "oklch(0.228 0.054 240)",
                color: "oklch(0.932 0.016 237)",
              }}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1
                className="font-display text-3xl font-bold"
                style={{ color: "oklch(0.932 0.016 237)" }}
              >
                {isEdit ? "Edit Invoice" : "New Invoice"}
              </h1>
              <p
                className="text-sm mt-0.5"
                style={{ color: "oklch(0.671 0.038 233)" }}
              >
                {invoiceNumber && (
                  <span
                    className="font-mono"
                    style={{ color: "oklch(0.726 0.153 82)" }}
                  >
                    {invoiceNumber}
                  </span>
                )}{" "}
                ·{" "}
                {form.invoiceDate
                  ? new Date(form.invoiceDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                      timeZone: "UTC",
                    })
                  : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              data-ocid="form.secondary_button"
              type="button"
              onClick={() => setEmailDialogOpen(true)}
              variant="outline"
              className="gap-2 text-sm"
              style={{
                background: "transparent",
                border: "1px solid oklch(0.228 0.054 240)",
                color: "oklch(0.932 0.016 237)",
              }}
            >
              <Mail className="w-4 h-4" />
              Email Invoice
            </Button>
            {isEdit && invoiceId && (
              <Button
                data-ocid="form.secondary_button"
                type="button"
                onClick={() => navigate({ to: `/invoices/${invoiceId}` })}
                variant="outline"
                className="gap-2 text-sm"
                style={{
                  background: "transparent",
                  border: "1px solid oklch(0.228 0.054 240)",
                  color: "oklch(0.932 0.016 237)",
                }}
              >
                <Printer className="w-4 h-4" />
                View / Print
              </Button>
            )}
          </div>
        </div>

        <form onSubmit={handleSave}>
          <div className="grid grid-cols-3 gap-6">
            {/* Left: Form fields */}
            <div className="col-span-2 space-y-6">
              {/* Invoice Details */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="rounded-xl p-6"
                style={sectionStyle}
              >
                <h2
                  className="font-semibold text-base mb-5"
                  style={{ color: "oklch(0.726 0.153 82)" }}
                >
                  Invoice Details
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label style={labelStyle}>Invoice Number</Label>
                    <Input
                      data-ocid="form.input"
                      value={invoiceNumber}
                      onChange={(e) => setInvoiceNumber(e.target.value)}
                      placeholder="INV-0001"
                      style={inputStyle}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label style={labelStyle}>Invoice Date *</Label>
                    <Input
                      data-ocid="form.input"
                      type="date"
                      value={form.invoiceDate}
                      onChange={(e) => update("invoiceDate", e.target.value)}
                      style={inputStyle}
                      required
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label style={labelStyle}>Order ID (optional)</Label>
                    <Input
                      data-ocid="form.input"
                      value={form.orderId}
                      onChange={(e) => update("orderId", e.target.value)}
                      placeholder="e.g. ORD-2026-015"
                      style={inputStyle}
                    />
                  </div>
                </div>
              </motion.div>

              {/* Customer Details */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.03 }}
                className="rounded-xl p-6"
                style={sectionStyle}
              >
                <h2
                  className="font-semibold text-base mb-5"
                  style={{ color: "oklch(0.726 0.153 82)" }}
                >
                  Customer Details
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label style={labelStyle}>Customer Name *</Label>
                    <Input
                      data-ocid="form.input"
                      value={form.customerName}
                      onChange={(e) => update("customerName", e.target.value)}
                      placeholder="Priya Sharma"
                      style={inputStyle}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label style={labelStyle}>Email Address *</Label>
                    <Input
                      data-ocid="form.input"
                      type="email"
                      value={form.customerEmail}
                      onChange={(e) => update("customerEmail", e.target.value)}
                      placeholder="priya@example.com"
                      style={inputStyle}
                      required
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label style={labelStyle}>Phone Number</Label>
                    <Input
                      data-ocid="form.input"
                      value={form.customerPhone}
                      onChange={(e) => update("customerPhone", e.target.value)}
                      placeholder="+91 98765 43210"
                      style={inputStyle}
                    />
                  </div>
                </div>
              </motion.div>

              {/* Address Section */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.06 }}
                className="rounded-xl p-6"
                style={sectionStyle}
              >
                <div className="flex items-center justify-between mb-5">
                  <h2
                    className="font-semibold text-base"
                    style={{ color: "oklch(0.726 0.153 82)" }}
                  >
                    Addresses
                  </h2>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  {/* Bill To */}
                  <div className="space-y-2">
                    <Label style={labelStyle}>Bill To Address</Label>
                    <textarea
                      data-ocid="form.input"
                      value={form.billToAddress}
                      onChange={(e) => update("billToAddress", e.target.value)}
                      placeholder={
                        "123, Street Name\nCity, State - 400001\nIndia"
                      }
                      rows={4}
                      className="w-full rounded-md px-3 py-2 text-sm resize-none"
                      style={{
                        ...inputStyle,
                        outline: "none",
                        fontFamily: "inherit",
                      }}
                    />
                  </div>

                  {/* Ship To */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label style={labelStyle}>Ship To Address</Label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.sameAsBilling}
                          onChange={(e) =>
                            update("sameAsBilling", e.target.checked)
                          }
                          className="w-3.5 h-3.5 rounded"
                          style={{ accentColor: "oklch(0.726 0.153 82)" }}
                        />
                        <span
                          className="text-xs"
                          style={{ color: "oklch(0.671 0.038 233)" }}
                        >
                          Same as billing
                        </span>
                      </label>
                    </div>
                    <textarea
                      data-ocid="form.input"
                      value={
                        form.sameAsBilling
                          ? form.billToAddress
                          : form.shipToAddress
                      }
                      onChange={(e) => {
                        if (!form.sameAsBilling)
                          update("shipToAddress", e.target.value);
                      }}
                      placeholder={
                        form.sameAsBilling
                          ? "Same as billing address"
                          : "456, Street Name\nCity, State - 400002\nIndia"
                      }
                      rows={4}
                      disabled={form.sameAsBilling}
                      className="w-full rounded-md px-3 py-2 text-sm resize-none"
                      style={{
                        ...inputStyle,
                        outline: "none",
                        fontFamily: "inherit",
                        opacity: form.sameAsBilling ? 0.5 : 1,
                        cursor: form.sameAsBilling ? "not-allowed" : "text",
                      }}
                    />
                  </div>
                </div>
              </motion.div>

              {/* Items Table */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.09 }}
                className="rounded-xl p-6"
                style={sectionStyle}
              >
                <h2
                  className="font-semibold text-base mb-5"
                  style={{ color: "oklch(0.726 0.153 82)" }}
                >
                  Items
                </h2>

                {/* Table header */}
                <div
                  className="grid grid-cols-12 gap-2 mb-2 text-xs font-semibold uppercase tracking-wider px-2"
                  style={{ color: "oklch(0.671 0.038 233)" }}
                >
                  <span className="col-span-5">Item Name</span>
                  <span className="col-span-2 text-right">Qty</span>
                  <span className="col-span-3 text-right">Rate (₹)</span>
                  <span className="col-span-2 text-right">Amount</span>
                </div>

                <div className="space-y-3">
                  {items.map((item, index) => {
                    const qty = Number.parseFloat(item.quantity) || 0;
                    const price = Number.parseFloat(item.pricePerUnit) || 0;
                    const rowTotal = qty * price;
                    return (
                      <div
                        key={item.id}
                        className="rounded-lg p-3 space-y-2"
                        data-ocid={`items.item.${index + 1}`}
                        style={{
                          background: "oklch(0.149 0.042 245)",
                          border: "1px solid oklch(0.228 0.054 240)",
                        }}
                      >
                        {/* Main row */}
                        <div className="grid grid-cols-12 gap-2 items-center">
                          <div className="col-span-5">
                            <Input
                              data-ocid={`items.input.${index + 1}`}
                              value={item.name}
                              onChange={(e) =>
                                updateItem(index, "name", e.target.value)
                              }
                              placeholder="Product / service name"
                              style={inputStyle}
                              required
                            />
                          </div>
                          <div className="col-span-2">
                            <Input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) =>
                                updateItem(index, "quantity", e.target.value)
                              }
                              style={{ ...inputStyle, textAlign: "right" }}
                              required
                            />
                          </div>
                          <div className="col-span-3">
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={item.pricePerUnit}
                              onChange={(e) =>
                                updateItem(
                                  index,
                                  "pricePerUnit",
                                  e.target.value,
                                )
                              }
                              placeholder="0.00"
                              style={{ ...inputStyle, textAlign: "right" }}
                              required
                            />
                          </div>
                          <div
                            className="col-span-1 text-right text-sm font-semibold"
                            style={{ color: "oklch(0.932 0.016 237)" }}
                          >
                            {formatCurrency(rowTotal)}
                          </div>
                          <div className="col-span-1 flex justify-end">
                            {items.length > 1 && (
                              <button
                                type="button"
                                data-ocid={`items.delete_button.${index + 1}`}
                                onClick={() => removeItem(index)}
                                className="p-1.5 rounded-md transition-all hover:opacity-80"
                                style={{
                                  background: "oklch(0.577 0.245 27.325 / 0.1)",
                                  color: "oklch(0.85 0.1 27)",
                                  border:
                                    "1px solid oklch(0.577 0.245 27.325 / 0.2)",
                                }}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        {/* Variant + Edition sub-fields */}
                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            value={item.variant}
                            onChange={(e) =>
                              updateItem(index, "variant", e.target.value)
                            }
                            placeholder="Variant — e.g. Red / XL"
                            className="text-xs"
                            style={{
                              ...inputStyle,
                              fontSize: "0.75rem",
                              opacity: 0.8,
                            }}
                          />
                          <Input
                            value={item.edition}
                            onChange={(e) =>
                              updateItem(index, "edition", e.target.value)
                            }
                            placeholder="Edition — e.g. Limited Edition"
                            className="text-xs"
                            style={{
                              ...inputStyle,
                              fontSize: "0.75rem",
                              opacity: 0.8,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  data-ocid="items.button"
                  onClick={addItem}
                  className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80"
                  style={{
                    background: "oklch(0.726 0.153 82 / 0.1)",
                    color: "oklch(0.726 0.153 82)",
                    border: "1px dashed oklch(0.726 0.153 82 / 0.4)",
                  }}
                >
                  <Plus className="w-4 h-4" />
                  Add Item
                </button>

                {/* Discount + Shipping Section */}
                <div
                  className="mt-5 pt-5 space-y-4"
                  style={{ borderTop: "1px solid oklch(0.228 0.054 240)" }}
                >
                  {/* Discount */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label style={labelStyle}>Discount (optional)</Label>
                      <div
                        className="flex rounded-lg overflow-hidden"
                        style={{ border: "1px solid oklch(0.228 0.054 240)" }}
                      >
                        <button
                          type="button"
                          data-ocid="discount.toggle"
                          onClick={() => update("discountType", "flat")}
                          className="px-3 py-1.5 text-xs font-semibold transition-all"
                          style={{
                            background:
                              form.discountType === "flat"
                                ? "oklch(0.726 0.153 82)"
                                : "transparent",
                            color:
                              form.discountType === "flat"
                                ? "oklch(0.108 0.031 247)"
                                : "oklch(0.671 0.038 233)",
                          }}
                        >
                          Flat (₹)
                        </button>
                        <button
                          type="button"
                          data-ocid="discount.toggle"
                          onClick={() => update("discountType", "percent")}
                          className="px-3 py-1.5 text-xs font-semibold transition-all"
                          style={{
                            background:
                              form.discountType === "percent"
                                ? "oklch(0.726 0.153 82)"
                                : "transparent",
                            color:
                              form.discountType === "percent"
                                ? "oklch(0.108 0.031 247)"
                                : "oklch(0.671 0.038 233)",
                          }}
                        >
                          % Off
                        </button>
                      </div>
                    </div>
                    <Input
                      data-ocid="discount.input"
                      type="number"
                      min="0"
                      step="0.01"
                      max={form.discountType === "percent" ? "100" : undefined}
                      value={form.discountValue}
                      onChange={(e) => update("discountValue", e.target.value)}
                      placeholder={
                        form.discountType === "percent"
                          ? "e.g. 10"
                          : "e.g. 100.00"
                      }
                      style={inputStyle}
                    />
                  </div>

                  {/* Shipping */}
                  <div>
                    <Label
                      style={{
                        ...labelStyle,
                        display: "block",
                        marginBottom: "8px",
                      }}
                    >
                      Shipping Charges (optional)
                    </Label>
                    <Input
                      data-ocid="shipping.input"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.shippingAmount}
                      onChange={(e) => update("shippingAmount", e.target.value)}
                      placeholder="e.g. 150.00 — leave blank if free"
                      style={inputStyle}
                    />
                  </div>
                </div>
              </motion.div>

              {/* Payment Details */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.12 }}
                className="rounded-xl p-6"
                style={sectionStyle}
              >
                <h2
                  className="font-semibold text-base mb-5"
                  style={{ color: "oklch(0.726 0.153 82)" }}
                >
                  Payment Details
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label style={labelStyle}>Payment Status</Label>
                    <Select
                      value={form.paymentStatus}
                      onValueChange={(v) => update("paymentStatus", v)}
                    >
                      <SelectTrigger data-ocid="form.select" style={inputStyle}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent
                        style={{
                          background: "oklch(0.179 0.052 242)",
                          border: "1px solid oklch(0.228 0.054 240)",
                          color: "oklch(0.932 0.016 237)",
                        }}
                      >
                        <SelectItem value="Paid">Paid</SelectItem>
                        <SelectItem value="Pending">Pending</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label style={labelStyle}>Payment Method</Label>
                    <Select
                      value={form.paymentMethod}
                      onValueChange={(v) => update("paymentMethod", v)}
                    >
                      <SelectTrigger data-ocid="form.select" style={inputStyle}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent
                        style={{
                          background: "oklch(0.179 0.052 242)",
                          border: "1px solid oklch(0.228 0.054 240)",
                          color: "oklch(0.932 0.016 237)",
                        }}
                      >
                        <SelectItem value="Razorpay">Razorpay</SelectItem>
                        <SelectItem value="UPI">UPI</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label style={labelStyle}>Payment ID (optional)</Label>
                    <Input
                      data-ocid="form.input"
                      value={form.paymentId}
                      onChange={(e) => update("paymentId", e.target.value)}
                      placeholder="pay_XXXXXXXXXXXX"
                      style={inputStyle}
                    />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right: Calculation preview */}
            <div className="space-y-5">
              <motion.div
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.15 }}
                className="rounded-xl p-6 sticky top-6"
                style={sectionStyle}
              >
                <h2
                  className="font-semibold text-base mb-5"
                  style={{ color: "oklch(0.726 0.153 82)" }}
                >
                  Invoice Summary
                </h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span style={{ color: "oklch(0.671 0.038 233)" }}>
                      Invoice #
                    </span>
                    <span
                      className="font-mono font-semibold"
                      style={{ color: "oklch(0.726 0.153 82)" }}
                    >
                      {invoiceNumber || "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "oklch(0.671 0.038 233)" }}>
                      Date
                    </span>
                    <span style={{ color: "oklch(0.932 0.016 237)" }}>
                      {form.invoiceDate
                        ? new Date(form.invoiceDate).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              timeZone: "UTC",
                            },
                          )
                        : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "oklch(0.671 0.038 233)" }}>
                      Items
                    </span>
                    <span style={{ color: "oklch(0.932 0.016 237)" }}>
                      {items.length}
                    </span>
                  </div>
                  <div
                    className="my-3"
                    style={{ borderTop: "1px solid oklch(0.228 0.054 240)" }}
                  />
                  <div className="flex justify-between">
                    <span style={{ color: "oklch(0.671 0.038 233)" }}>
                      Subtotal
                    </span>
                    <span style={{ color: "oklch(0.932 0.016 237)" }}>
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between">
                      <span style={{ color: "oklch(0.671 0.038 233)" }}>
                        Discount
                        {form.discountType === "percent"
                          ? ` (${discountValue}%)`
                          : ""}
                      </span>
                      <span style={{ color: "oklch(0.85 0.1 27)" }}>
                        −{formatCurrency(discountAmount)}
                      </span>
                    </div>
                  )}
                  {shippingAmount > 0 && (
                    <div className="flex justify-between">
                      <span style={{ color: "oklch(0.671 0.038 233)" }}>
                        Shipping
                      </span>
                      <span style={{ color: "oklch(0.932 0.016 237)" }}>
                        +{formatCurrency(shippingAmount)}
                      </span>
                    </div>
                  )}
                  <div
                    className="my-3"
                    style={{ borderTop: "1px solid oklch(0.228 0.054 240)" }}
                  />
                  <div
                    className="flex justify-between items-center rounded-lg p-3"
                    style={{
                      background: "oklch(0.726 0.153 82 / 0.1)",
                      border: "1px solid oklch(0.726 0.153 82 / 0.3)",
                    }}
                  >
                    <span
                      className="font-bold"
                      style={{ color: "oklch(0.932 0.016 237)" }}
                    >
                      Grand Total
                    </span>
                    <span
                      className="font-bold text-base"
                      style={{ color: "oklch(0.726 0.153 82)" }}
                    >
                      {formatCurrency(grandTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <span style={{ color: "oklch(0.671 0.038 233)" }}>
                      Status
                    </span>
                    <span
                      className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                      style={
                        form.paymentStatus === "Paid"
                          ? {
                              background: "oklch(0.742 0.169 143 / 0.15)",
                              color: "oklch(0.742 0.169 143)",
                              border: "1px solid oklch(0.742 0.169 143 / 0.3)",
                            }
                          : {
                              background: "oklch(0.829 0.167 84 / 0.15)",
                              color: "oklch(0.829 0.167 84)",
                              border: "1px solid oklch(0.829 0.167 84 / 0.3)",
                            }
                      }
                    >
                      {form.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <Button
                    data-ocid="form.submit_button"
                    type="submit"
                    disabled={isSaving}
                    className="w-full gap-2 font-semibold"
                    style={{
                      background: "oklch(0.726 0.153 82)",
                      color: "oklch(0.108 0.031 247)",
                      border: "none",
                    }}
                  >
                    {isSaving ? (
                      <svg
                        className="animate-spin w-4 h-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8H4z"
                        />
                      </svg>
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {isSaving
                      ? "Saving..."
                      : isEdit
                        ? "Update Invoice"
                        : "Create Invoice"}
                  </Button>
                </div>
              </motion.div>
            </div>
          </div>
        </form>
      </main>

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
              To send invoices by email directly from Mystoryova Invoice
              Manager, please upgrade to the{" "}
              <strong style={{ color: "oklch(0.726 0.153 82)" }}>
                Premium Plan
              </strong>
              .
            </p>
            <p className="mt-2" style={{ color: "oklch(0.671 0.038 233)" }}>
              In the meantime, you can download the invoice as PDF and send it
              manually.
            </p>
          </div>
          <div className="flex justify-end gap-3 mt-2">
            <Button
              data-ocid="email.close_button"
              variant="outline"
              onClick={() => setEmailDialogOpen(false)}
              style={{
                background: "transparent",
                border: "1px solid oklch(0.228 0.054 240)",
                color: "oklch(0.932 0.016 237)",
              }}
            >
              Got it
            </Button>
            <Button
              data-ocid="email.primary_button"
              style={{
                background: "oklch(0.726 0.153 82)",
                color: "oklch(0.108 0.031 247)",
                border: "none",
              }}
            >
              Upgrade to Premium
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
