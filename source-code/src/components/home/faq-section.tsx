"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "Apa saja syarat jaminan untuk menyewa konsol di MyPS?",
    a: "Penyewa cukup menitipkan 1 identitas asli yang masih berlaku (KTP, SIM, KTM, KK, atau Paspor) saat serah terima unit. Identitas dijaga aman dan dikembalikan penuh begitu unit selesai disewa.",
  },
  {
    q: "Bagaimana cara kerja layanan Antar ke Lokasi vs Ambil di Store?",
    a: "Untuk layanan Antar (Delivery), kurir MyPS mengantar sekaligus mengecek koneksi ke TV di wilayah Purwokerto & sekitarnya dengan biaya flat Rp 15.000. Untuk Ambil di Store (Pickup), bebas ongkir dan bisa diambil langsung sesuai jadwal.",
  },
  {
    q: "Apakah bisa request judul game tertentu sebelum pengiriman?",
    a: "Bisa! Tuliskan judul game yang ingin dimainkan di kolom Catatan saat checkout. Jika game tersedia di library kami, tim akan menginstalkannya sebelum unit dikirim.",
  },
  {
    q: "Bagaimana metode pembayaran dan konfirmasinya?",
    a: "Kami menerima QRIS, Transfer Bank (BCA, BRI, Mandiri, BNI), E-Wallet (GoPay, OVO, DANA, ShopeePay), serta Bayar di Tempat (COD/Tunai). Setelah checkout, Anda mendapat kode booking & tombol konfirmasi instan ke WhatsApp admin.",
  },
  {
    q: "Bagaimana jika saya ingin memperpanjang durasi sewa?",
    a: "Hubungi admin lewat WhatsApp minimal 3 jam sebelum batas waktu selesai dengan menyertakan kode booking Anda. Perpanjangan akan diproses selama unit belum dibooking pelanggan lain.",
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
            Pertanyaan yang Sering Diajukan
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
