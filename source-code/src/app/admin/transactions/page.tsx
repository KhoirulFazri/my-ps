"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Eye,
  MessageCircle,
  X,
  FileText,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import type {
  DeliveryMethod,
  GuaranteeType,
  PaymentMethod,
  PaymentStatus,
  TransactionStatus,
} from "@prisma/client";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import { DELIVERY_METHOD_LABELS, STATUS_META } from "@/lib/constants";
import { formatDateID, formatDateTimeID, formatRupiah } from "@/lib/utils";
import { buildAdminFollowUpMessage, buildWhatsAppDeepLink } from "@/lib/whatsapp";

interface AdminTxRow {
  id: number;
  bookingCode: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryMethod: DeliveryMethod;
  guaranteeType: GuaranteeType;
  quantity: number;
  startDate: string;
  endDate: string;
  durationDays: number;
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  adminFee: number;
  totalPrice: number;
  paymentMethod: PaymentMethod;
  paymentChannel: string;
  paymentStatus: PaymentStatus;
  status: TransactionStatus;
  notes: string | null;
  adminNotes: string | null;
  createdAt: string;
  console: { id: number; name: string; series: string };
}

export default function AdminTransactionsPage() {
  const [rows, setRows] = useState<AdminTxRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [deliveryFilter, setDeliveryFilter] = useState("ALL");

  const [selected, setSelected] = useState<AdminTxRow | null>(null);
  const [nextStatus, setNextStatus] = useState<TransactionStatus>("PENDING");
  const [nextPaymentStatus, setNextPaymentStatus] =
    useState<PaymentStatus>("UNPAID");
  const [adminNotes, setAdminNotes] = useState("");
  const [updating, setUpdating] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const loadRows = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ scope: "admin", limit: "50" });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (deliveryFilter !== "ALL") params.set("deliveryMethod", deliveryFilter);

      const res = await fetch(`/api/transactions?${params.toString()}`);
      const json = await res.json();
      if (res.ok) setRows(json.data || []);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, deliveryFilter]);

  useEffect(() => {
    void loadRows();
  }, [loadRows]);

  const openManage = (tx: AdminTxRow) => {
    setSelected(tx);
    setNextStatus(tx.status);
    setNextPaymentStatus(tx.paymentStatus);
    setAdminNotes(tx.adminNotes || "");
    setFeedback(null);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setUpdating(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/transactions/${selected.bookingCode}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          paymentStatus: nextPaymentStatus,
          adminNotes,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: json.error || "Gagal memperbarui status." });
        return;
      }

      setFeedback({ type: "ok", text: json.message });
      await loadRows();
      setSelected((prev) =>
        prev
          ? {
              ...prev,
              status: nextStatus,
              paymentStatus: nextPaymentStatus,
              adminNotes,
            }
          : null
      );
    } catch {
      setFeedback({ type: "err", text: "Kesalahan jaringan." });
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Manajemen Transaksi</h1>
        <p className="text-xs text-slate-400">
          Verifikasi pembayaran, ubah status pengantaran/pengembalian, dan sinkronisasi stok otomatis
        </p>
      </div>

      {/* Filter Bar */}
      <div className="glass-card grid gap-3 p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode booking, nama penyewa, nomor HP, atau konsol..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field sm:col-span-3"
        >
          <option value="ALL" className="bg-obsidian-900">Semua Status</option>
          {(Object.keys(STATUS_META) as TransactionStatus[]).map((s) => (
            <option key={s} value={s} className="bg-obsidian-900">
              {STATUS_META[s].label}
            </option>
          ))}
        </select>
        <select
          value={deliveryFilter}
          onChange={(e) => setDeliveryFilter(e.target.value)}
          className="input-field sm:col-span-3"
        >
          <option value="ALL" className="bg-obsidian-900">Antar & Pickup</option>
          <option value="DELIVERY" className="bg-obsidian-900">Antar (Delivery)</option>
          <option value="PICKUP" className="bg-obsidian-900">Ambil (Pickup)</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden p-4 sm:p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                <th className="pb-3 pr-4">Kode Booking</th>
                <th className="pb-3 pr-4">Penyewa</th>
                <th className="pb-3 pr-4">Konsol & Jadwal</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4 text-right">Total</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Memuat data transaksi...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Tidak ada transaksi ditemukan.
                  </td>
                </tr>
              ) : (
                rows.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 pr-4">
                      <p className="font-mono text-xs font-bold text-cyan-300">
                        {tx.bookingCode}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {formatDateTimeID(tx.createdAt)}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-white">{tx.customerName}</p>
                      <p className="text-xs text-slate-400">
                        {tx.customerPhone} • {tx.deliveryMethod}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-slate-200">
                        {tx.console.name} ({tx.quantity}×)
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatDateID(tx.startDate)} s/d {formatDateID(tx.endDate)} ({tx.durationDays} hr)
                      </p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="flex flex-col gap-1">
                        <OrderStatusBadge status={tx.status} />
                        <PaymentStatusBadge status={tx.paymentStatus} />
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 text-right">
                      <p className="font-mono font-bold text-white">
                        {formatRupiah(tx.totalPrice)}
                      </p>
                      <p className="text-[11px] text-slate-400">{tx.paymentChannel}</p>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openManage(tx)}
                        className="btn-secondary px-3 py-1.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Kelola
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manage Transaction Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="glass-card max-h-[90vh] w-full max-w-xl overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-white/10 pb-3">
              <div>
                <p className="font-mono text-xs text-cyan-400">
                  {selected.bookingCode}
                </p>
                <h2 className="text-lg font-bold text-white">
                  Detail & Verifikasi Transaksi
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg bg-white/5 p-1.5 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 rounded-xl border border-white/10 bg-obsidian-950/70 p-4 text-xs sm:grid-cols-2">
              <div>
                <p className="text-slate-400">Penyewa</p>
                <p className="font-semibold text-white">{selected.customerName}</p>
                <p className="text-slate-300">{selected.customerPhone}</p>
                <p className="mt-1 text-slate-400">{selected.customerAddress}</p>
                <p className="mt-1 text-slate-400">
                  Jaminan: <strong className="text-white">{selected.guaranteeType}</strong>
                </p>
              </div>
              <div>
                <p className="text-slate-400">Unit & Layanan</p>
                <p className="font-semibold text-white">
                  {selected.console.name} × {selected.quantity}
                </p>
                <p className="text-slate-300">
                  {formatDateID(selected.startDate)} s/d {formatDateID(selected.endDate)}
                </p>
                <p className="mt-1 text-slate-400">
                  {DELIVERY_METHOD_LABELS[selected.deliveryMethod]}
                </p>
                <p className="mt-2 font-mono text-base font-bold text-cyan-300">
                  {formatRupiah(selected.totalPrice)} ({selected.paymentChannel})
                </p>
              </div>
              {selected.notes && (
                <div className="sm:col-span-2 border-t border-white/10 pt-2 text-slate-300">
                  Catatan Customer: <em>{selected.notes}</em>
                </div>
              )}
            </div>

            <form onSubmit={handleUpdate} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Status Pesanan
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) =>
                      setNextStatus(e.target.value as TransactionStatus)
                    }
                    className="input-field"
                  >
                    {(Object.keys(STATUS_META) as TransactionStatus[]).map((s) => (
                      <option key={s} value={s} className="bg-obsidian-900">
                        {STATUS_META[s].label}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Status Selesai / Dibatalkan / Ditolak akan mengembalikan stok otomatis.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Status Pembayaran
                  </label>
                  <select
                    value={nextPaymentStatus}
                    onChange={(e) =>
                      setNextPaymentStatus(e.target.value as PaymentStatus)
                    }
                    className="input-field"
                  >
                    <option value="UNPAID" className="bg-obsidian-900">Belum Dibayar</option>
                    <option value="PAID" className="bg-obsidian-900">Lunas</option>
                    <option value="REFUNDED" className="bg-obsidian-900">Refund</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Catatan Admin (Opsional)
                </label>
                <input
                  type="text"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Mis. Kurir Andi berangkat jam 13.30 / alasan penolakan"
                  className="input-field"
                />
              </div>

              {feedback && (
                <div
                  className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${
                    feedback.type === "ok"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : "border-rose-500/30 bg-rose-500/10 text-rose-300"
                  }`}
                >
                  {feedback.type === "ok" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  {feedback.text}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                <div className="flex gap-2">
                  <a
                    href={buildWhatsAppDeepLink(
                      selected.customerPhone,
                      buildAdminFollowUpMessage({
                        bookingCode: selected.bookingCode,
                        customerName: selected.customerName,
                        customerPhone: selected.customerPhone,
                        consoleName: selected.console.name,
                        quantity: selected.quantity,
                        startDate: selected.startDate,
                        endDate: selected.endDate,
                        durationDays: selected.durationDays,
                        deliveryMethod: selected.deliveryMethod,
                        customerAddress: selected.customerAddress,
                        paymentChannel: selected.paymentChannel,
                        totalPrice: selected.totalPrice,
                      })
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WA Penyewa
                  </a>
                  <Link
                    href={`/invoice/${selected.bookingCode}`}
                    target="_blank"
                    className="btn-secondary px-3 py-2 text-xs"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Invoice
                  </Link>
                </div>

                <button type="submit" disabled={updating} className="btn-primary">
                  {updating ? "Menyimpan..." : "Update Transaksi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
