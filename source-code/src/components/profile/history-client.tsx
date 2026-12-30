"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  FileText,
  XCircle,
  Star,
  X,
  CheckCircle2,
} from "lucide-react";
import type {
  DeliveryMethod,
  PaymentStatus,
  TransactionStatus,
} from "@prisma/client";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import { cn, formatDateID, formatRupiah } from "@/lib/utils";

export interface HistoryOrder {
  id: number;
  bookingCode: string;
  customerName: string;
  deliveryMethod: DeliveryMethod;
  quantity: number;
  startDate: string;
  endDate: string;
  durationDays: number;
  totalPrice: number;
  paymentStatus: PaymentStatus;
  status: TransactionStatus;
  createdAt: string;
  console: { id: number; name: string; series: string };
  review: { id: number; rating: number } | null;
}

type FilterTab = "ALL" | "DELIVERY" | "PICKUP" | "COMPLETED";

export function HistoryClient({ initialOrders }: { initialOrders: HistoryOrder[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [tab, setTab] = useState<FilterTab>("ALL");
  const [search, setSearch] = useState("");
  const [cancellingCode, setCancellingCode] = useState<string | null>(null);

  // Review modal state
  const [reviewOrder, setReviewOrder] = useState<HistoryOrder | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewDone, setReviewDone] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((item) => {
      if (tab === "DELIVERY" && item.deliveryMethod !== "DELIVERY") return false;
      if (tab === "PICKUP" && item.deliveryMethod !== "PICKUP") return false;
      if (tab === "COMPLETED" && item.status !== "COMPLETED") return false;
      if (q) {
        const hit =
          item.bookingCode.toLowerCase().includes(q) ||
          item.console.name.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [orders, tab, search]);

  const handleCancel = async (bookingCode: string) => {
    if (!confirm("Batalkan pesanan ini? Stok konsol akan langsung dikembalikan.")) {
      return;
    }
    setCancellingCode(bookingCode);
    try {
      const res = await fetch(`/api/transactions/${bookingCode}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.bookingCode === bookingCode ? { ...o, status: "CANCELLED" } : o
          )
        );
      }
    } finally {
      setCancellingCode(null);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewOrder) return;
    setReviewSaving(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consoleId: reviewOrder.console.id,
          transactionId: reviewOrder.id,
          rating,
          comment,
        }),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === reviewOrder.id ? { ...o, review: { id: Date.now(), rating } } : o
          )
        );
        setReviewDone(true);
        setTimeout(() => {
          setReviewOrder(null);
          setReviewDone(false);
          setComment("");
        }, 1000);
      }
    } finally {
      setReviewSaving(false);
    }
  };

  const TABS: { key: FilterTab; label: string; count: number }[] = [
    { key: "ALL", label: "Semua Pesanan", count: orders.length },
    {
      key: "DELIVERY",
      label: "Antar (Delivery)",
      count: orders.filter((o) => o.deliveryMethod === "DELIVERY").length,
    },
    {
      key: "PICKUP",
      label: "Ambil (Pickup)",
      count: orders.filter((o) => o.deliveryMethod === "PICKUP").length,
    },
    {
      key: "COMPLETED",
      label: "Selesai",
      count: orders.filter((o) => o.status === "COMPLETED").length,
    },
  ];

  return (
    <div className="glass-card p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-white">Riwayat Pesanan</h1>
          <p className="text-xs text-slate-400">
            Pantau seluruh pesanan rental konsol dan cetak invoice kapan saja
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode / konsol..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition",
              tab === t.key
                ? "bg-blue-600 text-white"
                : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
            )}
          >
            {t.label}
            <span className="rounded-md bg-black/25 px-1.5 py-0.5 font-mono text-[10px]">
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="py-14 text-center">
          <p className="text-sm font-semibold text-white">Belum ada pesanan</p>
          <p className="mt-1 text-xs text-slate-400">
            Mulai sewa PlayStation, Xbox, atau Nintendo Switch favoritmu sekarang.
          </p>
          <Link href="/order" className="btn-accent mt-4">
            Pesan Konsol
          </Link>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                <th className="pb-3 pr-4">Kode Booking</th>
                <th className="pb-3 pr-4">Konsol</th>
                <th className="pb-3 pr-4">Jadwal</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4 text-right">Total</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-white/[0.02]">
                  <td className="py-4 pr-4">
                    <span className="font-mono text-xs font-bold text-cyan-300">
                      {order.bookingCode}
                    </span>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {order.deliveryMethod === "DELIVERY" ? "Antar" : "Pickup"}
                    </p>
                  </td>
                  <td className="py-4 pr-4">
                    <p className="font-semibold text-white">{order.console.name}</p>
                    <p className="text-xs text-slate-400">
                      {order.quantity} unit • {order.durationDays} hari
                    </p>
                  </td>
                  <td className="py-4 pr-4 text-xs text-slate-300">
                    <div>{formatDateID(order.startDate)}</div>
                    <div className="text-slate-500">s/d {formatDateID(order.endDate)}</div>
                  </td>
                  <td className="py-4 pr-4">
                    <div className="flex flex-col gap-1">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-right font-mono font-bold text-white">
                    {formatRupiah(order.totalPrice)}
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/invoice/${order.bookingCode}`}
                        className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
                      >
                        <FileText className="inline h-3.5 w-3.5 mr-1" />
                        Invoice
                      </Link>
                      {order.status === "PENDING" && order.paymentStatus === "UNPAID" && (
                        <button
                          type="button"
                          disabled={cancellingCode === order.bookingCode}
                          onClick={() => void handleCancel(order.bookingCode)}
                          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                        >
                          <XCircle className="inline h-3.5 w-3.5 mr-1" />
                          Batal
                        </button>
                      )}
                      {order.status === "COMPLETED" && !order.review && (
                        <button
                          type="button"
                          onClick={() => setReviewOrder(order)}
                          className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20"
                        >
                          <Star className="inline h-3.5 w-3.5 mr-1" />
                          Ulas
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review Modal */}
      {reviewOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setReviewOrder(null)}
        >
          <div
            className="glass-card w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                Ulas {reviewOrder.console.name}
              </h3>
              <button
                type="button"
                onClick={() => setReviewOrder(null)}
                className="rounded-lg bg-white/5 p-1.5 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {reviewDone ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <p className="mt-2 font-semibold text-white">Ulasan tersimpan!</p>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      className="p-1"
                    >
                      <Star
                        className={cn(
                          "h-7 w-7",
                          s <= rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-600"
                        )}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  required
                  minLength={8}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Bagaimana kondisi unit & layanan kami?"
                  className="input-field"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewOrder(null)}
                    className="btn-secondary"
                  >
                    Batal
                  </button>
                  <button type="submit" disabled={reviewSaving} className="btn-primary">
                    {reviewSaving ? "Menyimpan..." : "Kirim Ulasan"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
