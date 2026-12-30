"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Gamepad2,
  CheckCircle2,
  Search,
  ArrowRight,
  Info,
  X,
  Disc3,
  Cpu,
} from "lucide-react";
import type { ConsolePlatform } from "@prisma/client";
import { PlatformBadge } from "@/components/ui/status-badge";
import { PlatformLogo, PlayStationSymbols } from "@/components/ui/brand-icons";
import { formatRupiah, cn } from "@/lib/utils";

export interface CatalogConsole {
  id: number;
  slug: string;
  name: string;
  platform: ConsolePlatform;
  series: string;
  description: string;
  specs: string[];
  includedGames: string[];
  pricePerDay: number;
  stock: number;
  imageUrl: string | null;
  featured: boolean;
}

const PLATFORM_TABS: { value: "ALL" | ConsolePlatform; label: string }[] = [
  { value: "ALL", label: "Semua Unit" },
  { value: "PLAYSTATION", label: "PlayStation" },
  { value: "XBOX", label: "Xbox" },
  { value: "NINTENDO", label: "Nintendo Switch" },
  { value: "ACCESSORY", label: "Paket & TV" },
];

export function ConsoleShowcase({
  consoles,
  showSearch = false,
  initialPlatform = "ALL",
  limit,
}: {
  consoles: CatalogConsole[];
  showSearch?: boolean;
  initialPlatform?: "ALL" | ConsolePlatform;
  limit?: number;
}) {
  const [platform, setPlatform] = useState<"ALL" | ConsolePlatform>(initialPlatform);
  const [search, setSearch] = useState("");
  const [activeDetail, setActiveDetail] = useState<CatalogConsole | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = consoles.filter((item) => {
      if (platform !== "ALL" && item.platform !== platform) return false;
      if (q) {
        const inName = item.name.toLowerCase().includes(q);
        const inSeries = item.series.toLowerCase().includes(q);
        const inGames = item.includedGames.some((g) => g.toLowerCase().includes(q));
        if (!inName && !inSeries && !inGames) return false;
      }
      return true;
    });
    return limit ? list.slice(0, limit) : list;
  }, [consoles, platform, search, limit]);

  return (
    <div>
      {/* Filter Controls */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {PLATFORM_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setPlatform(tab.value)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm",
                platform === tab.value
                  ? "bg-blue-600 text-white shadow-glow"
                  : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
              )}
            >
              {tab.value !== "ALL" && (
                <PlatformLogo
                  platform={tab.value}
                  className={cn(
                    "h-4 w-4",
                    platform === tab.value && "text-white"
                  )}
                />
              )}
              {tab.label}
            </button>
          ))}
        </div>

        {showSearch && (
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari konsol atau judul game..."
              className="input-field pl-10"
            />
          </div>
        )}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Gamepad2 className="mx-auto h-10 w-10 text-slate-500" />
          <p className="mt-3 text-base font-semibold text-white">
            Unit tidak ditemukan
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Coba ganti filter platform atau kata kunci pencarian lainnya.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const available = item.stock > 0;
            return (
              <article
                key={item.id}
                className="glass-card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-glow"
              >
                {/* Visual Top */}
                <div className="relative h-44 overflow-hidden bg-gradient-to-br from-obsidian-800 via-obsidian-900 to-obsidian-950 p-5">
                  <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-blue-600/20 blur-2xl transition group-hover:bg-cyan-500/30" />
                  <div className="relative z-10 flex items-start justify-between">
                    <PlatformBadge platform={item.platform} />
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                        available
                          ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                          : "border-rose-500/30 bg-rose-500/15 text-rose-300"
                      )}
                    >
                      {available ? `Tersedia • ${item.stock} unit` : "Sedang Kosong"}
                    </span>
                  </div>

                  <div className="relative z-10 mt-6 flex items-end justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-mono text-xs uppercase tracking-widest text-slate-400">
                          {item.series}
                        </p>
                        {item.platform === "PLAYSTATION" && (
                          <PlayStationSymbols className="scale-90" />
                        )}
                      </div>
                      <h3 className="mt-1 text-lg font-bold text-white line-clamp-1">
                        {item.name}
                      </h3>
                    </div>
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                      <PlatformLogo platform={item.platform} className="h-7 w-7" />
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-sm leading-relaxed text-slate-400 line-clamp-2">
                    {item.description}
                  </p>

                  {/* Top Games Chips */}
                  {item.includedGames.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.includedGames.slice(0, 3).map((game) => (
                        <span
                          key={game}
                          className="rounded-lg border border-white/5 bg-white/5 px-2 py-0.5 text-[11px] text-slate-300"
                        >
                          {game}
                        </span>
                      ))}
                      {item.includedGames.length > 3 && (
                        <span className="rounded-lg bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-300">
                          +{item.includedGames.length - 3} game
                        </span>
                      )}
                    </div>
                  )}

                  {/* Specs preview */}
                  {item.specs.length > 0 && (
                    <ul className="mt-4 space-y-1.5 border-t border-white/5 pt-4 text-xs text-slate-300">
                      {item.specs.slice(0, 2).map((spec) => (
                        <li key={spec} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span className="truncate">{spec}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Price & CTA */}
                  <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-slate-500">
                        Mulai dari
                      </p>
                      <p className="font-mono text-xl font-extrabold text-white">
                        {formatRupiah(item.pricePerDay)}
                        <span className="text-xs font-normal text-slate-400">/hari</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveDetail(item)}
                        aria-label={`Detail ${item.name}`}
                        className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                      >
                        <Info className="h-4 w-4" />
                      </button>
                      {available ? (
                        <Link
                          href={`/order?consoleId=${item.id}`}
                          className="btn-primary px-4 py-2 text-xs"
                        >
                          Sewa
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <span className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-500">
                          Habis
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Console Detail Modal */}
      {activeDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setActiveDetail(null)}
        >
          <div
            className="glass-card max-h-[90vh] w-full max-w-xl overflow-y-auto p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <PlatformBadge platform={activeDetail.platform} />
                <h3 className="mt-2 text-xl font-bold text-white">
                  {activeDetail.name}
                </h3>
                <p className="font-mono text-sm text-cyan-300">
                  {formatRupiah(activeDetail.pricePerDay)} / hari • Stok tersedia:{" "}
                  {activeDetail.stock} unit
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveDetail(null)}
                className="rounded-lg bg-white/5 p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {activeDetail.description}
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-obsidian-950/60 p-4">
                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-300">
                  <Cpu className="h-4 w-4" />
                  Kelengkapan & Spesifikasi
                </h4>
                <ul className="mt-3 space-y-2 text-xs text-slate-300">
                  {activeDetail.specs.map((spec) => (
                    <li key={spec} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-white/10 bg-obsidian-950/60 p-4">
                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <Disc3 className="h-4 w-4" />
                  Game Terinstall
                </h4>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeDetail.includedGames.map((game) => (
                    <span
                      key={game}
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200"
                    >
                      {game}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setActiveDetail(null)}
                className="btn-secondary"
              >
                Tutup
              </button>
              {activeDetail.stock > 0 && (
                <Link
                  href={`/order?consoleId=${activeDetail.id}`}
                  className="btn-accent"
                >
                  Sewa Unit Ini
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
