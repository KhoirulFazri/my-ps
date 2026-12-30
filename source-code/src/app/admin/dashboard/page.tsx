"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Wallet,
  ReceiptText,
  Gamepad2,
  Users,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
  Star,
} from "lucide-react";
import type {
  ConsolePlatform,
  PaymentStatus,
  TransactionStatus,
} from "@prisma/client";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  PlatformBadge,
} from "@/components/ui/status-badge";
import { PLATFORM_META, STATUS_META } from "@/lib/constants";
import { formatDateTimeID, formatRupiah } from "@/lib/utils";

interface AdminStatsPayload {
  kpis: {
    totalRevenue: number;
    pendingRevenue: number;
    totalOrders: number;
    activeOrders: number;
    pendingOrders: number;
    totalUsers: number;
    totalConsoles: number;
    totalAvailableUnits: number;
    activePromosCount: number;
    averageRating: number;
    totalReviews: number;
  };
  statusCounts: Record<TransactionStatus, number>;
  platformRevenue: Record<ConsolePlatform, number>;
  lowStockConsoles: {
    id: number;
    name: string;
    platform: ConsolePlatform;
    series: string;
    stock: number;
  }[];
  recentTransactions: {
    id: number;
    bookingCode: string;
    customerName: string;
    totalPrice: number;
    status: TransactionStatus;
    paymentStatus: PaymentStatus;
    createdAt: string;
    console: { name: string; series: string };
  }[];
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStatsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/stats");
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Gagal memuat statistik.");
        return;
      }
      setStats(json);
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  if (loading && !stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass-card h-32 animate-pulse bg-white/5" />
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="glass-card p-8 text-center">
        <p className="text-sm text-rose-300">{error || "Data tidak tersedia."}</p>
        <button type="button" onClick={() => void loadStats()} className="btn-primary mt-4">
          Coba Lagi
        </button>
      </div>
    );
  }

  const maxPlatformRev = Math.max(
    1,
    ...Object.values(stats.platformRevenue)
  );

  const KPI_CARDS = [
    {
      label: "Pendapatan Terverifikasi",
      value: formatRupiah(stats.kpis.totalRevenue),
      sub: `Potensi pending: ${formatRupiah(stats.kpis.pendingRevenue)}`,
      icon: Wallet,
      accent: "bg-emerald-500/15 text-emerald-400",
    },
    {
      label: "Pesanan Aktif & Pending",
      value: `${stats.kpis.activeOrders} (${stats.kpis.pendingOrders} baru)`,
      sub: `Total seluruh transaksi: ${stats.kpis.totalOrders}`,
      icon: ReceiptText,
      accent: "bg-blue-500/15 text-blue-400",
    },
    {
      label: "Unit Konsol Siap Sewa",
      value: `${stats.kpis.totalAvailableUnits} unit`,
      sub: `${stats.kpis.totalConsoles} model aktif • ${stats.kpis.activePromosCount} promo`,
      icon: Gamepad2,
      accent: "bg-cyan-500/15 text-cyan-400",
    },
    {
      label: "Pengguna & Rating",
      value: `${stats.kpis.totalUsers} akun`,
      sub: `Rating ${stats.kpis.averageRating || 5.0}/5 (${stats.kpis.totalReviews} ulasan)`,
      icon: Users,
      accent: "bg-amber-500/15 text-amber-400",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Dashboard Analytics</h1>
          <p className="text-xs text-slate-400">
            Ringkasan operasional rental konsol MyPS secara real-time
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadStats()}
          disabled={loading}
          className="btn-secondary text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Data
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="glass-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  {card.label}
                </span>
                <div className={`rounded-xl p-2 ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-mono text-2xl font-extrabold text-white">
                {card.value}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Middle Analytics Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Revenue by Platform */}
        <div className="glass-card p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-white">
            Pendapatan Berdasarkan Platform
          </h2>
          <p className="text-xs text-slate-400">
            Akumulasi dari transaksi lunas & selesai
          </p>

          <div className="mt-5 space-y-4">
            {(Object.keys(PLATFORM_META) as ConsolePlatform[]).map((platform) => {
              const rev = stats.platformRevenue[platform] || 0;
              const widthPct = Math.round((rev / maxPlatformRev) * 100);
              return (
                <div key={platform} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <PlatformBadge platform={platform} />
                    <span className="font-mono font-bold text-white">
                      {formatRupiah(rev)}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(rev > 0 ? 4 : 0, widthPct)}%`,
                        backgroundColor: PLATFORM_META[platform].accent,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Status breakdown pills */}
          <div className="mt-6 border-t border-white/10 pt-5">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Distribusi Status Transaksi
            </h3>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(STATUS_META) as TransactionStatus[]).map((status) => (
                <div
                  key={status}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-obsidian-950/70 px-3 py-1.5 text-xs"
                >
                  <span className="text-slate-300">{STATUS_META[status].label}</span>
                  <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono font-bold text-white">
                    {stats.statusCounts[status] || 0}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Low Stock Alert & Quick Rating */}
        <div className="glass-card flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                Peringatan Stok Menipis
              </h2>
              <Link
                href="/admin/ps"
                className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Kelola Stok
              </Link>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Unit dengan stok tersedia 2 atau kurang
            </p>

            {stats.lowStockConsoles.length === 0 ? (
              <div className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-xs text-emerald-300">
                Semua stok konsol dalam kondisi aman (&gt; 2 unit).
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {stats.lowStockConsoles.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-obsidian-950/70 px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">{c.name}</p>
                      <p className="text-[11px] text-slate-400">{c.series}</p>
                    </div>
                    <span
                      className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${
                        c.stock === 0
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      Sisa {c.stock}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between rounded-xl border border-white/10 bg-obsidian-950/70 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <Star className="h-5 w-5 fill-amber-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Kepuasan Pelanggan</p>
                <p className="font-mono text-lg font-bold text-white">
                  {stats.kpis.averageRating || 5.0} / 5.0
                </p>
              </div>
            </div>
            <span className="text-xs text-slate-400">
              {stats.kpis.totalReviews} ulasan
            </span>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="glass-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">Transaksi Terbaru</h2>
            <p className="text-xs text-slate-400">
              8 pesanan terakhir yang masuk ke sistem
            </p>
          </div>
          <Link
            href="/admin/transactions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
          >
            Semua Transaksi
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                <th className="pb-3 pr-4">Kode</th>
                <th className="pb-3 pr-4">Penyewa</th>
                <th className="pb-3 pr-4">Konsol</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4 text-right">Total</th>
                <th className="pb-3 text-right">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {stats.recentTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4 font-mono text-xs font-bold text-cyan-300">
                    <Link href={`/invoice/${tx.bookingCode}`} className="hover:underline">
                      {tx.bookingCode}
                    </Link>
                  </td>
                  <td className="py-3 pr-4 font-medium text-white">
                    {tx.customerName}
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-300">
                    {tx.console.name}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex flex-wrap gap-1.5">
                      <OrderStatusBadge status={tx.status} />
                      <PaymentStatusBadge status={tx.paymentStatus} />
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-right font-mono font-semibold text-white">
                    {formatRupiah(tx.totalPrice)}
                  </td>
                  <td className="py-3 text-right text-xs text-slate-400">
                    {formatDateTimeID(tx.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
