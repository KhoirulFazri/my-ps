"use client";

import { useState } from "react";
import { Ticket, Copy, Check } from "lucide-react";
import type { DiscountType } from "@prisma/client";
import { formatRupiah } from "@/lib/utils";

export interface PublicPromo {
  id: number;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minOrder: number;
}

export function PromoBanner({ promos }: { promos: PublicPromo[] }) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  if (promos.length === 0) return null;

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <section className="py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Promo Aktif
            </span>
            <h2 className="mt-1 text-2xl font-bold text-white">
              Klaim Kode Diskon Rental
            </h2>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {promos.slice(0, 3).map((promo) => (
            <div
              key={promo.id}
              className="glass-card relative overflow-hidden p-5 transition hover:border-amber-500/40"
            >
              <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-amber-500/15 blur-2xl" />
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                  <Ticket className="h-5 w-5" />
                </div>
                <span className="rounded-lg bg-amber-500/20 px-2.5 py-1 font-mono text-xs font-bold text-amber-300">
                  {promo.discountType === "PERCENT"
                    ? `${promo.discountValue}% OFF`
                    : `HEMAT ${formatRupiah(promo.discountValue)}`}
                </span>
              </div>

              <p className="relative z-10 mt-3 text-sm font-medium text-slate-200">
                {promo.description}
              </p>
              <p className="relative z-10 mt-1 text-xs text-slate-400">
                Min. transaksi {formatRupiah(promo.minOrder)}
              </p>

              <div className="relative z-10 mt-4 flex items-center justify-between rounded-xl border border-dashed border-white/15 bg-obsidian-950/70 px-3 py-2">
                <span className="font-mono text-sm font-bold tracking-wider text-white">
                  {promo.code}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(promo.code)}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-blue-600"
                >
                  {copiedCode === promo.code ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                      Disalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Salin
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
