"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Gamepad2,
  CreditCard,
  User,
  Truck,
  Store,
  Ticket,
  CheckCircle2,
  AlertCircle,
  Minus,
  Plus,
  Shield,
  ArrowRight,
  Calendar,
} from "lucide-react";
import type {
  ConsolePlatform,
  DeliveryMethod,
  GuaranteeType,
  PaymentMethod,
} from "@prisma/client";
import {
  ADMIN_FEE_RATE,
  DELIVERY_FEE,
  GUARANTEE_OPTIONS,
  PAYMENT_OPTIONS,
  PLATFORM_META,
  STORE_CONFIG,
} from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";
import {
  PlatformLogo,
  PaymentLogo,
  PaymentMethodGroupLogos,
} from "@/components/ui/brand-icons";
import type { CatalogConsole } from "@/components/home/console-showcase";

interface PrefillProps {
  consoles: CatalogConsole[];
  activePromos: { code: string; description: string }[];
  initialConsoleId?: number;
  initialPlatform?: ConsolePlatform;
  initialDelivery?: DeliveryMethod;
  initialStartDate?: string;
  initialEndDate?: string;
  userProfile?: {
    name: string;
    phone: string;
    address: string;
  } | null;
}

function defaultDates() {
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  const iso = (d: Date) => d.toISOString().split("T")[0];
  return { start: iso(today), end: iso(tomorrow) };
}

export function OrderForm({
  consoles,
  activePromos,
  initialConsoleId,
  initialPlatform,
  initialDelivery,
  initialStartDate,
  initialEndDate,
  userProfile,
}: PrefillProps) {
  const router = useRouter();
  const defaults = defaultDates();

  const initialConsole =
    consoles.find((c) => c.id === initialConsoleId) ||
    (initialPlatform
      ? consoles.find((c) => c.platform === initialPlatform && c.stock > 0)
      : undefined) ||
    consoles.find((c) => c.stock > 0) ||
    consoles[0];

  const [selectedPlatform, setSelectedPlatform] = useState<ConsolePlatform>(
    initialConsole?.platform || initialPlatform || "PLAYSTATION"
  );
  const [selectedConsoleId, setSelectedConsoleId] = useState<number>(
    initialConsole?.id || 0
  );
  const [quantity, setQuantity] = useState(1);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(
    initialDelivery || "DELIVERY"
  );
  const [startDate, setStartDate] = useState(initialStartDate || defaults.start);
  const [endDate, setEndDate] = useState(initialEndDate || defaults.end);

  // Payment & Promo
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    description: string;
    discountAmount: number;
  } | null>(null);
  const [promoMessage, setPromoMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("QRIS");
  const [paymentChannel, setPaymentChannel] = useState("QRIS");

  // Customer info
  const [customerName, setCustomerName] = useState(userProfile?.name || "");
  const [customerPhone, setCustomerPhone] = useState(userProfile?.phone || "");
  const [customerAddress, setCustomerAddress] = useState(
    userProfile?.address || ""
  );
  const [guaranteeType, setGuaranteeType] = useState<GuaranteeType>("KTP");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const platformConsoles = useMemo(
    () => consoles.filter((c) => c.platform === selectedPlatform),
    [consoles, selectedPlatform]
  );

  const selectedConsole = useMemo(
    () => consoles.find((c) => c.id === selectedConsoleId) || null,
    [consoles, selectedConsoleId]
  );

  const durationDays = useMemo(() => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
    const diff = Math.round(
      (Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()) -
        Date.UTC(
          start.getUTCFullYear(),
          start.getUTCMonth(),
          start.getUTCDate()
        )) /
        (24 * 60 * 60 * 1000)
    );
    return diff;
  }, [startDate, endDate]);

  const subtotal = useMemo(() => {
    if (!selectedConsole || durationDays < 1) return 0;
    return selectedConsole.pricePerDay * quantity * durationDays;
  }, [selectedConsole, quantity, durationDays]);

  const discountAmount = appliedPromo ? Math.min(appliedPromo.discountAmount, subtotal) : 0;
  const deliveryFee = deliveryMethod === "DELIVERY" ? DELIVERY_FEE : 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const adminFee = Math.round(discountedSubtotal * ADMIN_FEE_RATE);
  const totalPrice = discountedSubtotal + deliveryFee + adminFee;

  const handlePlatformChange = (platform: ConsolePlatform) => {
    setSelectedPlatform(platform);
    const firstAvailable =
      consoles.find((c) => c.platform === platform && c.stock > 0) ||
      consoles.find((c) => c.platform === platform);
    if (firstAvailable) {
      setSelectedConsoleId(firstAvailable.id);
      setQuantity(1);
    }
    setAppliedPromo(null);
    setPromoMessage(null);
  };

  const handleConsoleSelect = (consoleItem: CatalogConsole) => {
    setSelectedConsoleId(consoleItem.id);
    setQuantity((q) => Math.min(Math.max(1, q), Math.max(1, consoleItem.stock)));
    setAppliedPromo(null);
    setPromoMessage(null);
  };

  const handleApplyPromo = async (codeOverride?: string) => {
    const code = (codeOverride ?? promoInput).trim().toUpperCase();
    if (!code) return;
    if (subtotal <= 0) {
      setPromoMessage({
        type: "err",
        text: "Pilih konsol dan durasi sewa minimal 1 hari terlebih dahulu.",
      });
      return;
    }

    setPromoInput(code);
    setPromoLoading(true);
    setPromoMessage(null);

    try {
      const res = await fetch("/api/promos/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAppliedPromo(null);
        setPromoMessage({ type: "err", text: json.error || "Kode promo tidak valid." });
        return;
      }

      setAppliedPromo({
        code: json.promo.code,
        description: json.promo.description,
        discountAmount: json.discountAmount,
      });
      setPromoMessage({
        type: "ok",
        text: `Promo ${json.promo.code} berhasil dipakai! Hemat ${formatRupiah(
          json.discountAmount
        )}.`,
      });
    } catch {
      setPromoMessage({ type: "err", text: "Gagal memeriksa kode promo." });
    } finally {
      setPromoLoading(false);
    }
  };

  const handlePaymentMethodChange = (method: PaymentMethod) => {
    setPaymentMethod(method);
    const group = PAYMENT_OPTIONS.find((p) => p.method === method);
    if (group && group.channels[0]) {
      setPaymentChannel(group.channels[0].id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!selectedConsole) {
      setError("Silakan pilih unit konsol yang ingin disewa.");
      return;
    }
    if (selectedConsole.stock < quantity) {
      setError(`Stok tidak mencukupi. Tersisa ${selectedConsole.stock} unit.`);
      return;
    }
    if (durationDays < 1) {
      setError("Tanggal selesai harus minimal 1 hari setelah tanggal mulai.");
      return;
    }

    setSubmitting(true);
    try {
      const addressToSend =
        deliveryMethod === "PICKUP" && customerAddress.trim().length < 5
          ? `Pickup Store: ${STORE_CONFIG.address}`
          : customerAddress.trim();

      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consoleId: selectedConsole.id,
          quantity,
          startDate,
          endDate,
          deliveryMethod,
          guaranteeType,
          paymentMethod,
          paymentChannel,
          customerName,
          customerPhone,
          customerAddress: addressToSend,
          promoCode: appliedPromo?.code || "",
          notes,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Gagal memproses pesanan.");
        return;
      }

      router.push(`/invoice/${json.transaction.bookingCode}`);
    } catch {
      setError("Terjadi kesalahan jaringan saat mengirim pesanan.");
    } finally {
      setSubmitting(false);
    }
  };

  const activePaymentGroup = PAYMENT_OPTIONS.find((p) => p.method === paymentMethod);

  if (consoles.length === 0) {
    return (
      <div className="glass-card p-10 text-center">
        <Gamepad2 className="mx-auto h-12 w-12 text-slate-500" />
        <h2 className="mt-4 text-xl font-bold text-white">
          Belum Ada Konsol Tersedia
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Pastikan database PostgreSQL sudah dijalankan dan di-seed (`npm run db:setup`).
        </p>
        <Link href="/" className="btn-primary mt-6">
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
      {/* Left 8 columns: Multi-Section Booking Form */}
      <div className="space-y-6 lg:col-span-8">
        {/* Section 1: Kategori & Item */}
        <section className="glass-card p-6">
          <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400">
              <Gamepad2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                1. Kategori, Unit & Jadwal Sewa
              </h2>
              <p className="text-xs text-slate-400">
                Pilih platform, seri konsol, jumlah unit, dan tanggal sewa
              </p>
            </div>
          </div>

          {/* Platform selector */}
          <div className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {(Object.keys(PLATFORM_META) as ConsolePlatform[]).map((platform) => {
              const count = consoles.filter((c) => c.platform === platform).length;
              if (count === 0) return null;
              return (
                <button
                  key={platform}
                  type="button"
                  onClick={() => handlePlatformChange(platform)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition sm:text-sm",
                    selectedPlatform === platform
                      ? "border-blue-500 bg-blue-600/20 text-white shadow-glow"
                      : "border-white/10 bg-obsidian-950/60 text-slate-300 hover:border-white/25"
                  )}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                    <PlatformLogo platform={platform} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate">{PLATFORM_META[platform].label}</div>
                    <div className="mt-0.5 text-[11px] font-normal text-slate-400">
                      {count} pilihan
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Console list for selected platform */}
          <div className="grid gap-3 sm:grid-cols-2">
            {platformConsoles.map((item) => {
              const isSelected = item.id === selectedConsoleId;
              const outOfStock = item.stock <= 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={outOfStock}
                  onClick={() => handleConsoleSelect(item)}
                  className={cn(
                    "flex flex-col rounded-xl border p-4 text-left transition",
                    isSelected
                      ? "border-cyan-400 bg-cyan-500/10 ring-1 ring-cyan-400/50"
                      : "border-white/10 bg-obsidian-950/60 hover:border-white/25",
                    outOfStock && "cursor-not-allowed opacity-45"
                  )}
                >
                  <div className="flex w-full items-start justify-between gap-2">
                    <span className="text-sm font-bold text-white">{item.name}</span>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        outOfStock
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-emerald-500/15 text-emerald-300"
                      )}
                    >
                      {outOfStock ? "Habis" : `Stok ${item.stock}`}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-sm font-bold text-cyan-300">
                    {formatRupiah(item.pricePerDay)}
                    <span className="text-[11px] font-normal text-slate-400">
                      /hari
                    </span>
                  </p>
                  <p className="mt-2 text-xs text-slate-400 line-clamp-1">
                    {item.includedGames.slice(0, 3).join(" • ")}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Quantity, Delivery, Dates */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Jumlah Unit
              </label>
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-obsidian-950/80 px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-mono text-sm font-bold text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(selectedConsole?.stock || 1, Math.min(10, q + 1))
                    )
                  }
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Pengambilan Unit
              </label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-obsidian-950/80 p-1">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("DELIVERY")}
                  className={cn(
                    "flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold transition",
                    deliveryMethod === "DELIVERY"
                      ? "bg-blue-600 text-white"
                      : "text-slate-400 hover:text-white"
                  )}
                >
                  <Truck className="h-3.5 w-3.5" />
                  Antar
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("PICKUP")}
                  className={cn(
                    "flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold transition",
                    deliveryMethod === "PICKUP"
                      ? "bg-blue-600 text-white"
                      : "text-slate-400 hover:text-white"
                  )}
                >
                  <Store className="h-3.5 w-3.5" />
                  Ambil
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                Tanggal Mulai
              </label>
              <input
                type="date"
                value={startDate}
                min={defaults.start}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setAppliedPromo(null);
                }}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                Tanggal Selesai
              </label>
              <input
                type="date"
                value={endDate}
                min={startDate || defaults.start}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setAppliedPromo(null);
                }}
                className="input-field"
                required
              />
            </div>
          </div>

          {durationDays < 1 && (
            <p className="mt-3 flex items-center gap-2 text-xs text-rose-400">
              <AlertCircle className="h-4 w-4" />
              Tanggal selesai harus minimal 1 hari setelah tanggal mulai.
            </p>
          )}
        </section>

        {/* Section 2: Metode Pembayaran & Promo */}
        <section className="glass-card p-6">
          <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                2. Promo & Metode Pembayaran
              </h2>
              <p className="text-xs text-slate-400">
                Gunakan kode promo dan pilih kanal pembayaran favoritmu
              </p>
            </div>
          </div>

          {/* Promo Input */}
          <div className="mb-6 rounded-2xl border border-white/10 bg-obsidian-950/60 p-4">
            <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Ticket className="h-4 w-4 text-amber-400" />
              Kode Promo (Opsional)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="Masukkan kode, mis. MYPS10"
                className="input-field font-mono uppercase"
              />
              <button
                type="button"
                disabled={promoLoading || !promoInput.trim()}
                onClick={() => void handleApplyPromo()}
                className="btn-primary shrink-0"
              >
                {promoLoading ? "Cek..." : "Gunakan"}
              </button>
            </div>

            {activePromos.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-slate-500">Promo tersedia:</span>
                {activePromos.map((p) => (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => void handleApplyPromo(p.code)}
                    className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500/20"
                  >
                    {p.code}
                  </button>
                ))}
              </div>
            )}

            {promoMessage && (
              <p
                className={cn(
                  "mt-2.5 flex items-center gap-1.5 text-xs",
                  promoMessage.type === "ok"
                    ? "text-emerald-300"
                    : "text-rose-400"
                )}
              >
                {promoMessage.type === "ok" ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                {promoMessage.text}
              </p>
            )}
          </div>

          {/* Payment Method Groups */}
          <div className="grid gap-3 sm:grid-cols-2">
            {PAYMENT_OPTIONS.map((group) => (
              <button
                key={group.method}
                type="button"
                onClick={() => handlePaymentMethodChange(group.method)}
                className={cn(
                  "flex flex-col justify-between gap-3 rounded-xl border p-4 text-left transition",
                  paymentMethod === group.method
                    ? "border-blue-500 bg-blue-600/15 ring-1 ring-blue-500/50"
                    : "border-white/10 bg-obsidian-950/60 hover:border-white/25"
                )}
              >
                <div>
                  <p className="text-sm font-bold text-white">{group.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{group.subtitle}</p>
                </div>
                <PaymentMethodGroupLogos method={group.method} />
              </button>
            ))}
          </div>

          {/* Payment Channels */}
          {activePaymentGroup && activePaymentGroup.channels.length > 0 && (
            <div className="mt-4">
              <label className="mb-2 block text-xs font-medium text-slate-400">
                Pilih Kanal {activePaymentGroup.title}
              </label>
              <div className="flex flex-wrap gap-2">
                {activePaymentGroup.channels.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setPaymentChannel(ch.id)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                      paymentChannel === ch.id
                        ? "border-cyan-400 bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-400/40"
                        : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                    )}
                  >
                    <PaymentLogo channel={ch.id} size="sm" />
                    <span>{ch.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Section 3: Informasi Penyewa */}
        <section className="glass-card p-6">
          <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                3. Informasi Penyewa & Jaminan
              </h2>
              <p className="text-xs text-slate-400">
                Konfirmasi pengiriman & invoice akan dilanjutkan ke WhatsApp
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Nama Lengkap *
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama sesuai identitas"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Nomor WhatsApp Aktif *
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                {deliveryMethod === "DELIVERY"
                  ? "Alamat Pengantaran Lengkap *"
                  : "Alamat Domisili Penyewa *"}
              </label>
              <textarea
                rows={2}
                required
                minLength={5}
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder={
                  deliveryMethod === "DELIVERY"
                    ? "Nama jalan, nomor rumah/kos, patokan, kecamatan..."
                    : "Alamat domisili saat ini (Unit diambil di Store Purwokerto)"
                }
                className="input-field"
              />
              {deliveryMethod === "PICKUP" && (
                <p className="mt-1.5 text-xs text-cyan-300">
                  Lokasi Pickup Store: {STORE_CONFIG.address}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <Shield className="h-3.5 w-3.5 text-blue-400" />
                Jenis Identitas Jaminan *
              </label>
              <select
                value={guaranteeType}
                onChange={(e) => setGuaranteeType(e.target.value as GuaranteeType)}
                className="input-field"
              >
                {GUARANTEE_OPTIONS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    className="bg-obsidian-900"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-slate-500">
                Dititipkan saat serah terima unit dan dikembalikan saat selesai sewa.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Catatan / Request Game (Opsional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Mis. Tolong siapkan EA FC 25 & antar jam 15.00"
                className="input-field"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Right 4 columns: Sticky Detail Transaksi Summary */}
      <aside className="lg:col-span-4">
        <div className="glass-card sticky top-24 p-6 shadow-2xl">
          <h2 className="border-b border-white/10 pb-3 text-base font-bold text-white">
            Detail Transaksi
          </h2>

          {selectedConsole ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-xl border border-white/10 bg-obsidian-950/70 p-4">
                <p className="text-xs uppercase tracking-wider text-cyan-400">
                  {PLATFORM_META[selectedConsole.platform].label} • {selectedConsole.series}
                </p>
                <p className="mt-1 text-sm font-bold text-white">
                  {selectedConsole.name}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                  <span>
                    {quantity} unit × {Math.max(0, durationDays)} hari
                  </span>
                  <span className="font-mono text-slate-200">
                    {formatRupiah(selectedConsole.pricePerDay)}/hari
                  </span>
                </div>
              </div>

              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-300">
                  <dt>Subtotal Sewa</dt>
                  <dd className="font-mono">{formatRupiah(subtotal)}</dd>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <dt>Diskon ({appliedPromo?.code})</dt>
                    <dd className="font-mono">-{formatRupiah(discountAmount)}</dd>
                  </div>
                )}

                <div className="flex justify-between text-slate-300">
                  <dt>
                    {deliveryMethod === "DELIVERY"
                      ? "Ongkir Kurir MyPS"
                      : "Ambil di Store"}
                  </dt>
                  <dd className="font-mono">
                    {deliveryFee > 0 ? formatRupiah(deliveryFee) : "Gratis"}
                  </dd>
                </div>

                <div className="flex justify-between text-slate-300">
                  <dt>Biaya Admin (1%)</dt>
                  <dd className="font-mono">{formatRupiah(adminFee)}</dd>
                </div>

                <div className="flex justify-between border-t border-white/10 pt-3 text-base font-extrabold text-white">
                  <dt>Total Bayar</dt>
                  <dd className="font-mono text-cyan-300">
                    {formatRupiah(totalPrice)}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <span>Bayar:</span>
                  <PaymentLogo channel={paymentChannel} size="sm" />
                </div>
                <div>
                  Jaminan: <strong className="text-white">{guaranteeType}</strong>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || durationDays < 1 || selectedConsole.stock < 1}
                className="btn-accent w-full py-3 text-base"
              >
                {submitting ? "Memproses Pesanan..." : "Konfirmasi & Buat Pesanan"}
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-center text-[11px] text-slate-500">
                Dengan memesan, Anda menyetujui syarat & ketentuan rental MyPS.
              </p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-400">
              Pilih unit konsol untuk melihat rincian harga.
            </p>
          )}
        </div>
      </aside>
    </form>
  );
}
