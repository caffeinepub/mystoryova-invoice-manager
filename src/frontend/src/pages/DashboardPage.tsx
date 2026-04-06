import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import {
  CheckCircle,
  Clock,
  Copy,
  Download,
  Edit,
  Eye,
  FileText,
  Filter,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Plus,
  Receipt,
  Search,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Invoice } from "../backend";
import { useDeleteInvoice, useInvoices, useStats } from "../hooks/useQueries";
import { downloadCSV } from "../utils/csvExport";

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  delay,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-xl p-6"
      style={{
        background: "oklch(0.179 0.052 242)",
        border: "1px solid oklch(0.726 0.153 82 / 0.2)",
      }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p
            className="text-sm font-medium mb-1"
            style={{ color: "oklch(0.671 0.038 233)" }}
          >
            {title}
          </p>
          <p
            className="text-2xl font-bold"
            style={{ color: "oklch(0.932 0.016 237)" }}
          >
            {value}
          </p>
        </div>
        <div
          className="p-3 rounded-xl"
          style={{ background: `${color}20`, border: `1px solid ${color}40` }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { data: invoices = [], isLoading: invoicesLoading } = useInvoices();
  const { data: stats, isLoading: statsLoading } = useStats();
  const deleteInvoice = useDeleteInvoice();

  const handleLogout = () => {
    localStorage.removeItem("mystoryova_auth");
    navigate({ to: "/login" });
  };

  const filteredInvoices = invoices.filter((inv) => {
    const matchSearch =
      inv.customerName.toLowerCase().includes(search.toLowerCase()) ||
      inv.invoiceNumber.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === "all" ||
      inv.paymentStatus.toLowerCase() === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleDuplicate = async (id: bigint) => {
    navigate({ to: "/invoices/new", search: { duplicate: id.toString() } });
  };

  const handleDelete = async (id: bigint) => {
    await deleteInvoice.mutateAsync(id);
  };

  const handleExportCSV = () => {
    downloadCSV(invoices);
  };

  const formatCurrency = (amount: number) =>
    `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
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
        {/* Logo */}
        <div
          className="p-6"
          style={{ borderBottom: "1px solid oklch(0.228 0.054 240)" }}
        >
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/mystoryova-logo-transparent-transparent.dim_400x160.png"
              alt="Mystoryova"
              className="h-10 w-auto"
            />
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          <button
            type="button"
            data-ocid="nav.link"
            onClick={() => navigate({ to: "/" })}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all"
            style={{
              background: "oklch(0.228 0.054 240)",
              color: "oklch(0.726 0.153 82)",
              borderLeft: "3px solid oklch(0.726 0.153 82)",
            }}
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </button>
          <button
            type="button"
            data-ocid="nav.link"
            onClick={() =>
              navigate({
                to: "/invoices/new",
                search: { duplicate: undefined },
              })
            }
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all hover:opacity-80"
            style={{ color: "oklch(0.671 0.038 233)" }}
          >
            <FileText className="w-4 h-4" />
            New Invoice
          </button>
        </nav>

        {/* Admin profile */}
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
            <div className="flex-1 min-w-0">
              <p
                className="text-sm font-medium truncate"
                style={{ color: "oklch(0.932 0.016 237)" }}
              >
                O. Chiddarwar
              </p>
              <p
                className="text-xs truncate"
                style={{ color: "oklch(0.671 0.038 233)" }}
              >
                Administrator
              </p>
            </div>
          </div>
          <button
            type="button"
            data-ocid="nav.logout_button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all hover:opacity-80"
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
        {/* Top bar */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1
              className="font-display text-3xl font-bold"
              style={{ color: "oklch(0.932 0.016 237)" }}
            >
              Dashboard
            </h1>
            <p
              className="text-sm mt-1"
              style={{ color: "oklch(0.671 0.038 233)" }}
            >
              Manage your invoices and track revenue
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              data-ocid="dashboard.export_button"
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              className="gap-2 text-sm"
              style={{
                background: "transparent",
                border: "1px solid oklch(0.228 0.054 240)",
                color: "oklch(0.932 0.016 237)",
              }}
            >
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
            <Button
              data-ocid="dashboard.primary_button"
              onClick={() =>
                navigate({
                  to: "/invoices/new",
                  search: { duplicate: undefined },
                })
              }
              className="gap-2 text-sm font-semibold h-9"
              style={{
                background: "oklch(0.726 0.153 82)",
                color: "oklch(0.108 0.031 247)",
                border: "none",
              }}
            >
              <Plus className="w-4 h-4" />
              New Invoice
            </Button>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-4 gap-5 mb-8">
          {statsLoading ? (
            ["s1", "s2", "s3", "s4"].map((k) => (
              <Skeleton
                key={k}
                className="h-28 rounded-xl"
                style={{ background: "oklch(0.179 0.052 242)" }}
              />
            ))
          ) : (
            <>
              <StatCard
                title="Total Revenue"
                value={formatCurrency(stats?.revenue ?? 0)}
                icon={IndianRupee}
                color="oklch(0.726 0.153 82)"
                delay={0}
              />
              <StatCard
                title="Total Invoices"
                value={(stats?.total ?? BigInt(0)).toString()}
                icon={FileText}
                color="oklch(0.549 0.18 264)"
                delay={0.05}
              />
              <StatCard
                title="Paid"
                value={(stats?.paid ?? BigInt(0)).toString()}
                icon={CheckCircle}
                color="oklch(0.742 0.169 143)"
                delay={0.1}
              />
              <StatCard
                title="Pending"
                value={(stats?.pending ?? BigInt(0)).toString()}
                icon={Clock}
                color="oklch(0.829 0.167 84)"
                delay={0.15}
              />
            </>
          )}
        </div>

        {/* Invoice table card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-xl overflow-hidden"
          style={{
            background: "oklch(0.179 0.052 242)",
            border: "1px solid oklch(0.726 0.153 82 / 0.15)",
          }}
        >
          {/* Table header */}
          <div
            className="flex items-center gap-4 p-5"
            style={{ borderBottom: "1px solid oklch(0.228 0.054 240)" }}
          >
            <div className="relative flex-1 max-w-sm">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: "oklch(0.671 0.038 233)" }}
              />
              <Input
                data-ocid="dashboard.search_input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by customer or invoice #"
                className="pl-9 h-9 text-sm"
                style={{
                  background: "oklch(0.149 0.042 245)",
                  border: "1px solid oklch(0.228 0.054 240)",
                  color: "oklch(0.932 0.016 237)",
                }}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter
                className="w-4 h-4"
                style={{ color: "oklch(0.671 0.038 233)" }}
              />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger
                  data-ocid="dashboard.select"
                  className="h-9 w-36 text-sm"
                  style={{
                    background: "oklch(0.149 0.042 245)",
                    border: "1px solid oklch(0.228 0.054 240)",
                    color: "oklch(0.932 0.016 237)",
                  }}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  style={{
                    background: "oklch(0.179 0.052 242)",
                    border: "1px solid oklch(0.228 0.054 240)",
                    color: "oklch(0.932 0.016 237)",
                  }}
                >
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Table */}
          {invoicesLoading ? (
            <div className="p-5 space-y-3" data-ocid="dashboard.loading_state">
              {["r1", "r2", "r3", "r4", "r5"].map((k) => (
                <Skeleton
                  key={k}
                  className="h-12 rounded-lg"
                  style={{ background: "oklch(0.149 0.042 245)" }}
                />
              ))}
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div
              data-ocid="dashboard.empty_state"
              className="flex flex-col items-center justify-center py-16 px-6 text-center"
            >
              <FileText
                className="w-12 h-12 mb-4 opacity-30"
                style={{ color: "oklch(0.726 0.153 82)" }}
              />
              <p
                className="text-base font-medium mb-1"
                style={{ color: "oklch(0.932 0.016 237)" }}
              >
                {search || statusFilter !== "all"
                  ? "No invoices found"
                  : "No invoices yet"}
              </p>
              <p
                className="text-sm mb-5"
                style={{ color: "oklch(0.671 0.038 233)" }}
              >
                {search || statusFilter !== "all"
                  ? "Try adjusting your search or filter"
                  : "Create your first invoice to get started"}
              </p>
              {!search && statusFilter === "all" && (
                <Button
                  onClick={() =>
                    navigate({
                      to: "/invoices/new",
                      search: { duplicate: undefined },
                    })
                  }
                  className="gap-2 text-sm"
                  style={{
                    background: "oklch(0.726 0.153 82)",
                    color: "oklch(0.108 0.031 247)",
                    border: "none",
                  }}
                >
                  <Plus className="w-4 h-4" />
                  Create Invoice
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr
                    style={{ borderBottom: "1px solid oklch(0.228 0.054 240)" }}
                  >
                    {[
                      "Invoice #",
                      "Customer",
                      "Date",
                      "Amount",
                      "Status",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                        style={{ color: "oklch(0.671 0.038 233)" }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((inv: Invoice, idx) => (
                    <tr
                      key={inv.id.toString()}
                      data-ocid={`invoices.item.${idx + 1}`}
                      className="transition-colors hover:bg-white/[0.02]"
                      style={{
                        borderBottom: "1px solid oklch(0.228 0.054 240 / 0.5)",
                      }}
                    >
                      <td className="px-5 py-4">
                        <span
                          className="text-sm font-mono font-semibold"
                          style={{ color: "oklch(0.726 0.153 82)" }}
                        >
                          {inv.invoiceNumber}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div>
                          <p
                            className="text-sm font-medium"
                            style={{ color: "oklch(0.932 0.016 237)" }}
                          >
                            {inv.customerName}
                          </p>
                          <p
                            className="text-xs"
                            style={{ color: "oklch(0.671 0.038 233)" }}
                          >
                            {inv.customerEmail}
                          </p>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className="text-sm"
                          style={{ color: "oklch(0.671 0.038 233)" }}
                        >
                          {formatDate(inv.createdAt)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className="text-sm font-semibold"
                          style={{ color: "oklch(0.932 0.016 237)" }}
                        >
                          {formatCurrency(inv.grandTotal)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
                          style={
                            inv.paymentStatus.toLowerCase() === "paid"
                              ? {
                                  background: "oklch(0.742 0.169 143 / 0.15)",
                                  color: "oklch(0.742 0.169 143)",
                                  border:
                                    "1px solid oklch(0.742 0.169 143 / 0.3)",
                                }
                              : {
                                  background: "oklch(0.829 0.167 84 / 0.15)",
                                  color: "oklch(0.829 0.167 84)",
                                  border:
                                    "1px solid oklch(0.829 0.167 84 / 0.3)",
                                }
                          }
                        >
                          {inv.paymentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            data-ocid={`invoices.edit_button.${idx + 1}`}
                            onClick={() =>
                              navigate({ to: `/invoices/${inv.id}` })
                            }
                            className="p-1.5 rounded-lg transition-all hover:opacity-80"
                            style={{ color: "oklch(0.671 0.038 233)" }}
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            data-ocid={`invoices.edit_button.${idx + 1}`}
                            onClick={() =>
                              navigate({ to: `/invoices/${inv.id}/edit` })
                            }
                            className="p-1.5 rounded-lg transition-all hover:opacity-80"
                            style={{ color: "oklch(0.671 0.038 233)" }}
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            data-ocid={`invoices.secondary_button.${idx + 1}`}
                            onClick={() => handleDuplicate(inv.id)}
                            className="p-1.5 rounded-lg transition-all hover:opacity-80"
                            style={{ color: "oklch(0.671 0.038 233)" }}
                            title="Duplicate"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <button
                                type="button"
                                data-ocid={`invoices.delete_button.${idx + 1}`}
                                className="p-1.5 rounded-lg transition-all hover:opacity-80"
                                style={{ color: "oklch(0.85 0.1 27)" }}
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </AlertDialogTrigger>
                            <AlertDialogContent
                              style={{
                                background: "oklch(0.179 0.052 242)",
                                border: "1px solid oklch(0.228 0.054 240)",
                                color: "oklch(0.932 0.016 237)",
                              }}
                            >
                              <AlertDialogHeader>
                                <AlertDialogTitle
                                  style={{ color: "oklch(0.932 0.016 237)" }}
                                >
                                  Delete Invoice
                                </AlertDialogTitle>
                                <AlertDialogDescription
                                  style={{ color: "oklch(0.671 0.038 233)" }}
                                >
                                  Are you sure you want to delete{" "}
                                  {inv.invoiceNumber}? This action cannot be
                                  undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel
                                  data-ocid="invoices.cancel_button"
                                  style={{
                                    background: "transparent",
                                    border: "1px solid oklch(0.228 0.054 240)",
                                    color: "oklch(0.932 0.016 237)",
                                  }}
                                >
                                  Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  data-ocid="invoices.confirm_button"
                                  onClick={() => handleDelete(inv.id)}
                                  style={{
                                    background: "oklch(0.577 0.245 27.325)",
                                    color: "white",
                                    border: "none",
                                  }}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>

        {/* Footer */}
        <footer className="mt-8 text-center">
          <p
            className="text-xs"
            style={{ color: "oklch(0.671 0.038 233 / 0.5)" }}
          >
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
              style={{ color: "oklch(0.726 0.153 82 / 0.7)" }}
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}
