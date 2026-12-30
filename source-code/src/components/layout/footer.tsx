import Link from "next/link";
import { MapPin, Clock, Github, GraduationCap, Info } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import {
  PlatformLogo,
  PaymentMethodsStrip,
} from "@/components/ui/brand-icons";
import { STORE_CONFIG } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="no-print mt-auto border-t border-white/10 bg-obsidian-950/90">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo />
            <p className="text-sm leading-relaxed text-slate-400">
              Rental harian PlayStation, Xbox, dan Nintendo Switch di Purwokerto.
              Cek stok, pesan lewat web, lalu pilih diantar atau ambil di store.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-3.5 py-2 text-xs font-medium text-blue-300">
              <GraduationCap className="h-4 w-4 shrink-0" />
              Projek Kuliah IPPL • Mode Demo
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Layanan
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/catalog?platform=PLAYSTATION" className="hover:text-white transition">
                  Sewa PlayStation 5 & PS4
                </Link>
              </li>
              <li>
                <Link href="/catalog?platform=XBOX" className="hover:text-white transition">
                  Sewa Xbox Series X / S
                </Link>
              </li>
              <li>
                <Link href="/catalog?platform=NINTENDO" className="hover:text-white transition">
                  Sewa Nintendo Switch OLED
                </Link>
              </li>
              <li>
                <Link href="/catalog?platform=ACCESSORY" className="hover:text-white transition">
                  Paket Mabar + Smart TV
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Navigasi
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/order" className="hover:text-white transition">
                  Buat Pesanan Baru
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-white transition">
                  Lacak Status Pesanan
                </Link>
              </li>
              <li>
                <Link href="/#reviews" className="hover:text-white transition">
                  Ulasan Pelanggan
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-white transition">
                  Bantuan & FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Info Projek
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <span>{STORE_CONFIG.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-blue-400" />
                <span>{STORE_CONFIG.hours}</span>
              </li>
              <li>
                <a
                  href={STORE_CONFIG.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition"
                >
                  <Github className="h-4 w-4 shrink-0" />
                  github.com/KhoirulFazri/my-ps
                </a>
              </li>
              <li className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/5 p-2.5 text-[11px] leading-relaxed text-slate-400">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>
                  Alamat, nomor kontak, dan pembayaran pada aplikasi ini bersifat
                  simulasi untuk keperluan akademik.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Supported Platforms & Payment Methods Bar */}
        <div className="mt-10 grid gap-6 border-t border-white/10 pt-8 md:grid-cols-12 md:items-center">
          <div className="md:col-span-5">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Platform Konsol Tersedia
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-xl border border-blue-500/25 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-200">
                <PlatformLogo platform="PLAYSTATION" className="h-4 w-5" />
                PlayStation
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-200">
                <PlatformLogo platform="XBOX" className="h-4 w-4" />
                Xbox
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200">
                <PlatformLogo platform="NINTENDO" className="h-4 w-4" />
                Nintendo Switch
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200">
                <PlatformLogo platform="ACCESSORY" className="h-4 w-4" />
                Paket TV
              </span>
            </div>
          </div>

          <div className="md:col-span-7">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Metode Pembayaran Didukung
            </p>
            <PaymentMethodsStrip />
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {STORE_CONFIG.name} • Projek Akademik IPPL.</p>
          <p>Purwokerto, Jawa Tengah • Indonesia</p>
        </div>
      </div>
    </footer>
  );
}
