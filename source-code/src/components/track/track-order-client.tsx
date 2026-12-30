"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  CheckCircle2,
  XCircle,
  FileText,
  MessageCircle,
  AlertCircle,
  Gamepad2,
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
import { PaymentLogo } from "@/components/ui/brand-icons";
import { DELIVERY_METHOD_LABELS, STATUS_META } from "@/lib/constants";
import { cn, formatDateID, formatDateTimeID, formatRupiah } from "@/lib/utils";

interface TrackedTransaction {
  id: number;
  bookingCode: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryMethod: DeliveryMethod;
  quantity: number;
  startDate: string;
  endDate: string;
  durationDays: number;
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  adminFee: number;
  totalPrice: number;
  paymentChannel: string;
  paymentStatus: PaymentStatus;
  status: TransactionStatus;
  adminNotes?: string | null;
  createdAt: string;
  console: {
    name: string;
    series: string;
  };
}

const TIMELINE_STEPS: { status: TransactionStatus; label: string }[] = [
  { status: "PENDING", label: "Pesanan Masuk" },
  { status: "CONFIRMED", label: "Dikonfirmasi" },
  { status: "IN_DELIVERY", label: "Antar / Pickup" },
  { status: "ACTIVE", label: "Sedang Disewa" },
  { status: "COMPLETED", label: "Selesai" },
];

export function TrackOrderClient({ initialCode = "" }: { initialCode?: string }) {
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    data: TrackedTransaction;
    whatsappUrl: string;
  } | null>(null);

  const performLookup = useCallback(async (bookingCode: string) => {
    const trimmed = bookingCode.trim().toUpperCase();
    if (!trimmed) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(`/api/transactions/${encodeURIComponent(trimmed)}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Kode booking tidak ditemukan.");
        return;
      }
      setResult(json);
    } catch {
      setError("Gagal menghubungi server. Coba beberapa saat lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      void performLookup(initialCode);
    }
  }, [initialCode, performLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void performLookup(code);
  };

  const tx = result?.data;
  const activeStep = tx ? STATUS_META[tx.status].stepIndex : -1;
  const isCancelledOrRejected =
    tx?.status === "CANCELLED" || tx?.status === "REJECTED";

  return (
    <div className="space-y-8">
      {/* Search Card */}
      <form onSubmit={handleSubmit} className="glass-card p-6 sm:p-8">
        <label className="block text-sm font-semibold text-white">
          Masukkan Kode Booking
        </label>
        <p className="mt-1 text-xs text-slate-400">
          Contoh format: <span className="font-mono text-cyan-300">MYPS-20261230-C3D4</span>
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="MYPS-YYYYMMDD-XXXX"
              className="input-field pl-11 font-mono uppercase"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary px-7">
            {loading ? "Mencari..." : "Lacak Pesanan"}
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
      </form>

      {/* Result Card */}
      {tx && result && (
        <div className="glass-card animate-fade-up p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs uppercase tracking-widest text-slate-400">
                Kode Pemesanan
              </p>
              <h2 className="mt-1 font-mono text-2xl font-extrabold text-cyan-300">
                {tx.bookingCode}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Dibuat pada {formatDateTimeID(tx.createdAt)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <OrderStatusBadge status={tx.status} />
              <PaymentStatusBadge status={tx.paymentStatus} />
            </div>
          </div>

          {/* Progress Stepper */}
          <div className="my-8">
            {isCancelledOrRejected ? (
              <div className="flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-200">
                <XCircle className="h-6 w-6 shrink-0 text-rose-400" />
                <div>
                  <p className="font-semibold">{STATUS_META[tx.status].label}</p>
                  <p className="text-xs text-rose-300/80">
                    {tx.adminNotes || STATUS_META[tx.status].description}
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {TIMELINE_STEPS.map((step, idx) => {
                  const completed = idx <= activeStep;
                  const current = idx === activeStep;
                  return (
                    <div
                      key={step.status}
                      className={cn(
                        "rounded-xl border p-3.5 text-center transition",
                        current
                          ? "border-cyan-400 bg-cyan-500/15 shadow-glow-cyan"
                          : completed
                          ? "border-emerald-500/30 bg-emerald-500/10"
                          : "border-white/10 bg-obsidian-950/60 opacity-55"
                      )}
                    >
                      <CheckCircle2
                        className={cn(
                          "mx-auto h-5 w-5",
                          current
                            ? "text-cyan-300"
                            : completed
                            ? "text-emerald-400"
                            : "text-slate-600"
                        )}
                      />
                      <p className="mt-2 text-xs font-semibold text-white">
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="grid gap-6 rounded-2xl border border-white/10 bg-obsidian-950/70 p-5 sm:grid-cols-2">
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 font-bold text-white">
                <Gamepad2 className="h-4 w-4 text-blue-400" />
                {tx.console.name}
              </div>
              <p className="text-xs text-slate-400">
                Jumlah: <strong className="text-slate-200">{tx.quantity} unit</strong> •
                Durasi: <strong className="text-slate-200">{tx.durationDays} hari</strong>
              </p>
              <p className="text-xs text-slate-400">
                Jadwal:{" "}
                <strong className="text-slate-200">
                  {formatDateID(tx.startDate)} s/d {formatDateID(tx.endDate)}
                </strong>
              </p>
              <p className="text-xs text-slate-400">
                Layanan:{" "}
                <strong className="text-slate-200">
                  {DELIVERY_METHOD_LABELS[tx.deliveryMethod]}
                </strong>
              </p>
            </div>

            <div className="space-y-1.5 text-sm sm:text-right">
              <p className="text-xs text-slate-400">
                Penyewa: <strong className="text-white">{tx.customerName}</strong>
              </p>
              <p className="text-xs text-slate-400">
                Telepon: <span className="font-mono text-slate-300">{tx.customerPhone}</span>
              </p>
              <div className="flex items-center gap-2 text-xs text-slate-400 sm:justify-end">
                <span>Pembayaran:</span>
                <PaymentLogo channel={tx.paymentChannel} size="sm" />
              </div>
              <p className="pt-2 font-mono text-xl font-extrabold text-cyan-300">
                {formatRupiah(tx.totalPrice)}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <a
              href={result.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
            >
              <MessageCircle className="h-4 w-4" />
              Hubungi Admin WA
            </a>
            <Link href={`/invoice/${tx.bookingCode}`} className="btn-primary">
              <FileText className="h-4 w-4" />
              Lihat Invoice Lengkap
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
