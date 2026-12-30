import { notFound } from "next/navigation";
import { CheckCircle2, CreditCard, MapPin, Shield } from "lucide-react";
import db from "@/lib/db";
import { auth } from "@/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { BrandLogo } from "@/components/ui/brand-logo";
import { PaymentLogo, PlatformLogo } from "@/components/ui/brand-icons";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import { InvoiceActions } from "@/components/invoice/invoice-actions";
import {
  DELIVERY_METHOD_LABELS,
  PAYMENT_OPTIONS,
  STORE_CONFIG,
} from "@/lib/constants";
import {
  formatDateID,
  formatDateTimeID,
  formatRupiah,
  maskAddress,
  maskPhone,
} from "@/lib/utils";
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppDeepLink,
} from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ bookingCode: string }>;
}) {
  const { bookingCode } = await params;

  const transaction = await db.transaction.findUnique({
    where: { bookingCode: bookingCode.toUpperCase() },
    include: {
      console: true,
      promoCode: true,
    },
  });

  if (!transaction) {
    notFound();
  }

  const session = await auth();
  const isPrivileged =
    session?.user?.role === "ADMIN" ||
    (session?.user?.id && Number(session.user.id) === transaction.userId) ||
    transaction.userId === null;

  const channelMeta = PAYMENT_OPTIONS.flatMap((g) => g.channels).find(
    (c) => c.id === transaction.paymentChannel
  );

  const whatsappUrl = buildWhatsAppDeepLink(
    STORE_CONFIG.whatsapp,
    buildOrderWhatsAppMessage({
      bookingCode: transaction.bookingCode,
      customerName: transaction.customerName,
      customerPhone: transaction.customerPhone,
      consoleName: transaction.console.name,
      quantity: transaction.quantity,
      startDate: transaction.startDate,
      endDate: transaction.endDate,
      durationDays: transaction.durationDays,
      deliveryMethod: transaction.deliveryMethod,
      customerAddress: isPrivileged
        ? transaction.customerAddress
        : maskAddress(transaction.customerAddress),
      paymentChannel: transaction.paymentChannel,
      totalPrice: transaction.totalPrice,
    })
  );

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Confirmation Banner */}
        <div className="no-print mb-6 flex flex-col items-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
          <CheckCircle2 className="h-12 w-12 text-emerald-400" />
          <h1 className="mt-3 text-2xl font-extrabold text-white">
            Terima Kasih! Pesananmu Berhasil Dibuat
          </h1>
          <p className="mt-1 max-w-lg text-sm text-slate-300">
            Simpan kode booking{" "}
            <strong className="font-mono text-cyan-300">
              {transaction.bookingCode}
            </strong>{" "}
            untuk melacak status pesanan. Klik tombol WhatsApp di bawah untuk
            mempercepat konfirmasi dengan admin.
          </p>
        </div>

        {/* Printable Invoice Card */}
        <div className="print-invoice glass-card overflow-hidden p-6 sm:p-10">
          {/* Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
            <div>
              <BrandLogo />
              <p className="mt-2 text-xs text-slate-400">
                {STORE_CONFIG.address}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs uppercase tracking-widest text-slate-400">
                Invoice Pemesanan
              </p>
              <p className="mt-1 font-mono text-lg font-extrabold text-cyan-300">
                {transaction.bookingCode}
              </p>
              <div className="mt-2 flex flex-wrap gap-2 sm:justify-end">
                <OrderStatusBadge status={transaction.status} />
                <PaymentStatusBadge status={transaction.paymentStatus} />
              </div>
            </div>
          </div>

          {/* Info Grid */}
          <div className="mt-6 grid gap-6 border-b border-white/10 pb-6 sm:grid-cols-2">
            <div className="space-y-2 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Data Penyewa
              </p>
              <p className="font-semibold text-white">
                {transaction.customerName}
              </p>
              <p className="text-slate-300">
                {isPrivileged
                  ? transaction.customerPhone
                  : maskPhone(transaction.customerPhone)}
              </p>
              <p className="flex items-start gap-1.5 text-xs text-slate-400">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {isPrivileged
                  ? transaction.customerAddress
                  : maskAddress(transaction.customerAddress)}
              </p>
              <p className="flex items-center gap-1.5 text-xs text-slate-400">
                <Shield className="h-3.5 w-3.5 shrink-0" />
                Jaminan: <strong className="text-slate-200">{transaction.guaranteeType}</strong>
              </p>
            </div>

            <div className="space-y-2 text-sm sm:text-right">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Jadwal & Layanan
              </p>
              <p className="text-xs text-slate-400">
                Tgl Pesan:{" "}
                <span className="text-slate-200">
                  {formatDateTimeID(transaction.createdAt)}
                </span>
              </p>
              <p className="font-semibold text-white">
                {formatDateID(transaction.startDate)} s/d{" "}
                {formatDateID(transaction.endDate)}
              </p>
              <p className="text-xs text-cyan-300">
                Durasi {transaction.durationDays} hari •{" "}
                {DELIVERY_METHOD_LABELS[transaction.deliveryMethod]}
              </p>
              <p className="text-xs text-slate-400">
                Metode Bayar:{" "}
                <strong className="text-white">
                  {transaction.paymentMethod} ({transaction.paymentChannel})
                </strong>
              </p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                  <th className="pb-3">Deskripsi Unit</th>
                  <th className="pb-3 text-center">Qty</th>
                  <th className="pb-3 text-center">Durasi</th>
                  <th className="pb-3 text-right">Harga/Hari</th>
                  <th className="pb-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                <tr>
                  <td className="py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                        <PlatformLogo
                          platform={transaction.console.platform}
                          className="h-5 w-5"
                        />
                      </div>
                      <div>
                        <p className="font-semibold text-white">
                          {transaction.console.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          Seri {transaction.console.series}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 text-center font-mono">
                    {transaction.quantity}
                  </td>
                  <td className="py-4 text-center font-mono">
                    {transaction.durationDays} hari
                  </td>
                  <td className="py-4 text-right font-mono">
                    {formatRupiah(transaction.pricePerDay)}
                  </td>
                  <td className="py-4 text-right font-mono font-semibold text-white">
                    {formatRupiah(transaction.subtotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mt-6 flex flex-col justify-between gap-6 border-t border-white/10 pt-6 sm:flex-row">
            {/* Payment Instructions */}
            <div className="max-w-sm rounded-xl border border-white/10 bg-obsidian-950/70 p-4 text-xs">
              <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-cyan-300">
                <CreditCard className="h-4 w-4" />
                Instruksi Pembayaran
              </p>
              <div className="mt-2.5 flex items-center gap-2.5">
                <PaymentLogo channel={transaction.paymentChannel} size="md" />
                <span className="font-semibold text-white">
                  {channelMeta?.label || transaction.paymentChannel}
                </span>
              </div>
              <p className="mt-2 text-slate-400">
                {channelMeta?.accountInfo ||
                  "Simulasi pembayaran (projek akademik MyPS)."}
              </p>
              <p className="mt-2 rounded-lg border border-blue-500/20 bg-blue-500/10 px-2.5 py-1.5 text-[11px] text-blue-300">
                Mode Simulasi Akademik: tidak ada transaksi uang nyata. Nomor WhatsApp
                tujuan dapat diatur via <code className="font-mono">.env</code>.
              </p>
              {transaction.notes && (
                <p className="mt-3 border-t border-white/10 pt-2 text-slate-400">
                  Catatan: <span className="text-slate-200">{transaction.notes}</span>
                </p>
              )}
            </div>

            <dl className="min-w-[260px] space-y-2 text-sm">
              <div className="flex justify-between text-slate-300">
                <dt>Sub Total</dt>
                <dd className="font-mono">{formatRupiah(transaction.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-emerald-400">
                <dt>
                  Diskon{" "}
                  {transaction.promoCode ? `(${transaction.promoCode.code})` : ""}
                </dt>
                <dd className="font-mono">
                  -{formatRupiah(transaction.discountAmount)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-300">
                <dt>Biaya Pengantaran</dt>
                <dd className="font-mono">
                  {transaction.deliveryFee > 0
                    ? formatRupiah(transaction.deliveryFee)
                    : "Gratis"}
                </dd>
              </div>
              <div className="flex justify-between text-slate-300">
                <dt>Biaya Admin</dt>
                <dd className="font-mono">{formatRupiah(transaction.adminFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3 text-lg font-extrabold text-white">
                <dt>Total Tagihan</dt>
                <dd className="font-mono text-cyan-300">
                  {formatRupiah(transaction.totalPrice)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <InvoiceActions
          bookingCode={transaction.bookingCode}
          whatsappUrl={whatsappUrl}
        />
      </main>
      <Footer />
    </>
  );
}
