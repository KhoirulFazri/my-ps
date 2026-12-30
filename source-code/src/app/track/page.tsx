import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { TrackOrderClient } from "@/components/track/track-order-client";

export const metadata: Metadata = {
  title: "Lacak Pesanan",
  description: "Pantau status penyewaan konsol MyPS Anda secara real-time menggunakan kode booking.",
};

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
            Rincian & Pelacakan
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
            Lacak Status Pesananmu
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Masukkan kode booking untuk lihat status verifikasi sampai jadwal pengembalian unit.
          </p>
        </div>

        <TrackOrderClient initialCode={params.code || ""} />
      </main>
      <Footer />
    </>
  );
}
