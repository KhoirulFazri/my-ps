import type { Metadata } from "next";
import type { ConsolePlatform, DeliveryMethod } from "@prisma/client";
import db from "@/lib/db";
import { auth } from "@/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { OrderForm } from "@/components/order/order-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pesan Konsol",
  description: "Formulir pemesanan rental konsol PlayStation, Xbox, dan Nintendo Switch di MyPS.",
};

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<{
    consoleId?: string;
    platform?: string;
    delivery?: string;
    start?: string;
    end?: string;
  }>;
}) {
  const params = await searchParams;
  const session = await auth();

  let consoles: Awaited<ReturnType<typeof db.console.findMany>> = [];
  let activePromos: { code: string; description: string }[] = [];
  let userProfile: { name: string; phone: string; address: string } | null = null;

  try {
    const now = new Date();
    const [consoleRows, promoRows, userRow] = await Promise.all([
      db.console.findMany({
        where: { isActive: true },
        orderBy: [{ featured: "desc" }, { stock: "desc" }, { pricePerDay: "asc" }],
      }),
      db.promoCode.findMany({
        where: {
          isActive: true,
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        select: { code: true, description: true },
        take: 4,
      }),
      session?.user?.id
        ? db.user.findUnique({
            where: { id: Number(session.user.id) },
            select: { name: true, phone: true, address: true },
          })
        : Promise.resolve(null),
    ]);

    consoles = consoleRows;
    activePromos = promoRows;
    if (userRow) {
      userProfile = {
        name: userRow.name,
        phone: userRow.phone || "",
        address: userRow.address || "",
      };
    }
  } catch (err) {
    console.warn("OrderPage DB fallback:", err);
  }

  const initialConsoleId = params.consoleId ? Number(params.consoleId) : undefined;
  const initialPlatform = params.platform?.toUpperCase() as ConsolePlatform | undefined;
  const initialDelivery =
    params.delivery === "PICKUP" || params.delivery === "DELIVERY"
      ? (params.delivery as DeliveryMethod)
      : undefined;

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-orange-400">
            Checkout MyPS
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-white">
            Pesan Konsol Sekarang
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Lengkapi detail penyewaan di bawah. Invoice dan tombol konfirmasi WhatsApp
            otomatis dibuat begitu pesanan berhasil.
          </p>
        </div>

        <OrderForm
          consoles={consoles}
          activePromos={activePromos}
          initialConsoleId={initialConsoleId}
          initialPlatform={initialPlatform}
          initialDelivery={initialDelivery}
          initialStartDate={params.start}
          initialEndDate={params.end}
          userProfile={userProfile}
        />
      </main>
      <Footer />
    </>
  );
}
