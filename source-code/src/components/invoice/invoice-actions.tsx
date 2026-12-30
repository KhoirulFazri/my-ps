"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Printer,
  MessageCircle,
  Copy,
  Check,
  Search,
  Home,
} from "lucide-react";

export function InvoiceActions({
  bookingCode,
  whatsappUrl,
}: {
  bookingCode: string;
  whatsappUrl: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(bookingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-500"
        >
          <MessageCircle className="h-4 w-4" />
          Konfirmasi via WhatsApp
        </a>

        <button
          type="button"
          onClick={() => window.print()}
          className="btn-secondary"
        >
          <Printer className="h-4 w-4" />
          Cetak / Simpan PDF
        </button>

        <button type="button" onClick={handleCopy} className="btn-secondary">
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-400" />
              Kode Disalin
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Salin Kode Booking
            </>
          )}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <Link href={`/track?code=${bookingCode}`} className="btn-secondary">
          <Search className="h-4 w-4" />
          Lacak Pesanan
        </Link>
        <Link href="/" className="btn-primary">
          <Home className="h-4 w-4" />
          Beranda
        </Link>
      </div>
    </div>
  );
}
