"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Truck,
  Store,
  Calendar,
  Sparkles,
  ShieldCheck,
  Zap,
  ArrowRight,
  Gamepad2,
} from "lucide-react";
import { formatRupiah, cn } from "@/lib/utils";
import { PlatformLogo } from "@/components/ui/brand-icons";
import type { ConsolePlatform } from "@prisma/client";

export interface SimpleConsoleItem {
  id: number;
  slug: string;
  name: string;
  platform: ConsolePlatform;
  series: string;
  pricePerDay: number;
  stock: number;
}

const SLIDES = [
  {
    badge: "NEXT-GEN 4K 120HZ",
    title: "Bawa Keseruan PS5 & Xbox ke Rumahmu",
    subtitle:
      "Mainkan EA Sports FC 25, Spider-Man 2, Tekken 8, hingga Forza Horizon 5 tanpa harus beli konsol. Unit bersih, stik original, diantar langsung ke depan pintu.",
    accent: "from-blue-600/30 via-indigo-600/20 to-obsidian-950",
    ctaLabel: "Sewa PS5 Sekarang",
    ctaHref: "/order?platform=PLAYSTATION",
  },
  {
    badge: "PROMO AKHIR PEKAN • MYPS10",
    title: "Mabar Makin Hemat Diskon Hingga 15%",
    subtitle:
      "Gunakan kode MYPS10 atau NEWGAMER saat checkout. Tersedia paket bundling PS5 + Smart TV 43\" 4K + 4 stik DualSense untuk acara nongkrong & gathering.",
    accent: "from-orange-500/25 via-violet-600/20 to-obsidian-950",
    ctaLabel: "Lihat Paket & Promo",
    ctaHref: "/catalog",
  },
  {
    badge: "XBOX GAME PASS ULTIMATE",
    title: "Ratusan Game Instan di Xbox Series X",
    subtitle:
      "Sewa harian mulai Rp 75.000/hari untuk PS4 Slim sampai Xbox Series X & Switch OLED. Proses booking cepat dengan konfirmasi otomatis lewat WhatsApp.",
    accent: "from-emerald-500/25 via-cyan-600/20 to-obsidian-950",
    ctaLabel: "Jelajahi Katalog",
    ctaHref: "/catalog?platform=XBOX",
  },
];

function getDefaultDates() {
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  const toISO = (d: Date) => d.toISOString().split("T")[0];
  return { start: toISO(today), end: toISO(tomorrow) };
}

export function HeroSection({ consoles }: { consoles: SimpleConsoleItem[] }) {
  const router = useRouter();
  const [slideIdx, setSlideIdx] = useState(0);
  const [deliveryMethod, setDeliveryMethod] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
  const [selectedConsoleId, setSelectedConsoleId] = useState<string>(
    consoles.find((c) => c.stock > 0)?.id.toString() || ""
  );
  const defaults = getDefaultDates();
  const [startDate, setStartDate] = useState(defaults.start);
  const [endDate, setEndDate] = useState(defaults.end);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = SLIDES[slideIdx];
  const selectedConsole = consoles.find((c) => c.id === Number(selectedConsoleId));

  const durationDays = (() => {
    const s = new Date(startDate);
    const e = new Date(endDate);
    const diff = Math.round((e.getTime() - s.getTime()) / (24 * 60 * 60 * 1000));
    return Number.isFinite(diff) && diff > 0 ? diff : 0;
  })();

  const handleQuickOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedConsoleId) params.set("consoleId", selectedConsoleId);
    params.set("delivery", deliveryMethod);
    if (startDate) params.set("start", startDate);
    if (endDate) params.set("end", endDate);
    router.push(`/order?${params.toString()}`);
  };

  return (
    <section className="relative overflow-hidden pb-14 pt-8 sm:pt-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero Banner Card */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-obsidian-900 shadow-2xl">
          <Image
            src="/assets/images/bg.png"
            alt="MyPS Console Rental Gaming Setup"
            fill
            priority
            className="object-cover opacity-30 mix-blend-luminosity"
          />
          <div
            className={cn(
              "absolute inset-0 bg-gradient-to-br transition-all duration-700",
              currentSlide.accent
            )}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/65 to-transparent" />

          <div className="relative z-10 px-6 py-12 sm:px-12 sm:py-16 lg:py-20">
            <div className="max-w-3xl space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-bold tracking-wider text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                {currentSlide.badge}
              </span>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]">
                {currentSlide.title}
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {currentSlide.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href={currentSlide.ctaHref} className="btn-accent">
                  {currentSlide.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/track" className="btn-secondary">
                  Lacak Pesanan
                </Link>
              </div>
            </div>

            {/* Trust Stats + Carousel Controls */}
            <div className="mt-10 flex flex-col justify-between gap-6 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 sm:text-sm">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/25 bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-200">
                  <PlatformLogo platform="PLAYSTATION" className="h-3.5 w-4" />
                  PlayStation
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-200">
                  <PlatformLogo platform="XBOX" className="h-3.5 w-3.5" />
                  Xbox
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-200">
                  <PlatformLogo platform="NINTENDO" className="h-3.5 w-3.5" />
                  Switch
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-cyan-400" />
                  Antar Jemput
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Unit Original
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-amber-400" />
                  QRIS &amp; E-Wallet
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="mr-2 flex items-center gap-1.5">
                  {SLIDES.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={cn(
                        "h-2 rounded-full transition-all",
                        idx === slideIdx
                          ? "w-7 bg-cyan-400"
                          : "w-2 bg-white/25 hover:bg-white/50"
                      )}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
                  }
                  aria-label="Slide sebelumnya"
                  className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-200 transition hover:bg-white/15"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % SLIDES.length)}
                  aria-label="Slide berikutnya"
                  className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-200 transition hover:bg-white/15"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Booking Widget (Upgraded from Design/Dashboard.png) */}
        <form
          onSubmit={handleQuickOrder}
          className="glass-card relative z-20 mx-auto -mt-8 max-w-5xl p-5 shadow-2xl sm:p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Gamepad2 className="h-4 w-4 text-blue-400" />
              Cek & Pesan Cepat
            </div>

            <div className="inline-flex rounded-xl border border-white/10 bg-obsidian-950/80 p-1">
              <button
                type="button"
                onClick={() => setDeliveryMethod("DELIVERY")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                  deliveryMethod === "DELIVERY"
                    ? "bg-blue-600 text-white shadow"
                    : "text-slate-400 hover:text-white"
                )}
              >
                <Truck className="h-3.5 w-3.5" />
                Antar ke Lokasi
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMethod("PICKUP")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                  deliveryMethod === "PICKUP"
                    ? "bg-blue-600 text-white shadow"
                    : "text-slate-400 hover:text-white"
                )}
              >
                <Store className="h-3.5 w-3.5" />
                Ambil di Store
              </button>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Pilih Konsol
              </label>
              <select
                value={selectedConsoleId}
                onChange={(e) => setSelectedConsoleId(e.target.value)}
                className="input-field"
              >
                {consoles.length === 0 ? (
                  <option value="">Lihat semua konsol</option>
                ) : (
                  consoles.map((item) => (
                    <option
                      key={item.id}
                      value={item.id}
                      disabled={item.stock === 0}
                      className="bg-obsidian-900 text-white"
                    >
                      {item.name} - {formatRupiah(item.pricePerDay)}/hari{" "}
                      {item.stock > 0 ? `(Stok: ${item.stock})` : "(Habis)"}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                Mulai Sewa
              </label>
              <input
                type="date"
                value={startDate}
                min={defaults.start}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-field"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                Selesai Sewa
              </label>
              <input
                type="date"
                value={endDate}
                min={startDate || defaults.start}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-field"
                required
              />
            </div>

            <div className="flex items-end md:col-span-3">
              <button type="submit" className="btn-accent w-full py-2.5">
                Pesan Sekarang
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>Minimal penyewaan 1 hari (24 jam) • Jaminan KTP / KTM / SIM</span>
            {selectedConsole && durationDays > 0 && (
              <span className="font-mono text-cyan-300">
                Estimasi {durationDays} hari:{" "}
                <strong className="text-white">
                  {formatRupiah(selectedConsole.pricePerDay * durationDays)}
                </strong>
              </span>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
