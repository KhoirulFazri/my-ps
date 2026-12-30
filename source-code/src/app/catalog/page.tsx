import type { Metadata } from "next";
import type { ConsolePlatform } from "@prisma/client";
import db from "@/lib/db";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ConsoleShowcase } from "@/components/home/console-showcase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Konsol",
  description: "Daftar lengkap konsol PlayStation 5, PS4, Xbox Series X/S, Nintendo Switch & Paket TV siap sewa di MyPS.",
};

const VALID_PLATFORMS = new Set<ConsolePlatform>([
  "PLAYSTATION",
  "XBOX",
  "NINTENDO",
  "ACCESSORY",
]);

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ platform?: string }>;
}) {
  const params = await searchParams;
  const rawPlatform = params.platform?.toUpperCase() as ConsolePlatform | undefined;
  const initialPlatform =
    rawPlatform && VALID_PLATFORMS.has(rawPlatform) ? rawPlatform : "ALL";

  let consoles: Awaited<ReturnType<typeof db.console.findMany>> = [];
  try {
    consoles = await db.console.findMany({
      where: { isActive: true },
      orderBy: [{ featured: "desc" }, { stock: "desc" }, { pricePerDay: "asc" }],
    });
  } catch {
    consoles = [];
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
            Katalog Lengkap
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
            Semua Konsol & Paket Sewa
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Filter berdasarkan platform atau cari judul game yang ingin Anda mainkan.
            Klik ikon info pada kartu untuk melihat spesifikasi dan daftar game terinstall.
          </p>
        </div>

        <ConsoleShowcase
          consoles={consoles}
          showSearch
          initialPlatform={initialPlatform}
        />
      </main>
      <Footer />
    </>
  );
}
