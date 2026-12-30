"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "Syarat jaminan sewanya apa saja?",
    a: "Cukup titip 1 identitas asli yang masih aktif (KTP, SIM, KTM, KK, atau Paspor) saat serah terima. Identitas dikembalikan langsung begitu unit selesai disewa.",
  },
  {
    q: "Bedanya layanan Antar sama Ambil di Store apa?",
    a: "Kalau pilih Antar (Delivery), kurir kami kirim unit ke rumah atau kos area Purwokerto sekaligus bantu tes ke TV, ongkir flat Rp 15.000. Kalau Ambil di Store (Pickup), gratis ongkir dan tinggal datang sesuai jadwal.",
  },
  {
    q: "Bisa request game tertentu sebelum unit dikirim?",
    a: "Bisa. Tulis saja judul gamenya di kolom catatan waktu checkout. Selama gamenya ada di koleksi kami, kami siapkan dulu sebelum unit diantar.",
  },
  {
    q: "Pembayarannya lewat apa saja?",
    a: "Tersedia QRIS, transfer bank (BCA, BRI, Mandiri, BNI), e-wallet (GoPay, OVO, DANA, ShopeePay), dan bayar tunai saat serah terima. Setelah pesan, kode booking dan link WhatsApp konfirmasi langsung muncul di halaman invoice.",
  },
  {
    q: "Kalau mau perpanjang durasi sewa bagaimana caranya?",
    a: "Chat admin lewat WhatsApp minimal 3 jam sebelum jam selesai, sertakan kode booking kamu. Selama unit belum ada antrean booking berikutnya, perpanjangan bisa langsung diproses.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
            Bantuan & FAQ
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            Yang Sering Ditanyakan
          </h2>
        </div>

        <div className="mt-8 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="glass-card overflow-hidden transition hover:border-white/20"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                >
                  <span className="text-sm font-semibold text-white sm:text-base">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200",
                      isOpen && "rotate-180 text-blue-400"
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-white/10 px-6 py-4 text-sm leading-relaxed text-slate-400">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
