import { redirect } from "next/navigation";
import { auth } from "@/auth";
import db from "@/lib/db";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProfileSidebar } from "@/components/profile/profile-sidebar";
import { HistoryClient } from "@/components/profile/history-client";

export const dynamic = "force-dynamic";

export default async function ProfileHistoryPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/profile/history");
  }

  const userId = Number(session.user.id);
  const rows = await db.transaction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      console: { select: { id: true, name: true, series: true } },
      review: { select: { id: true, rating: true } },
    },
  });

  const serialized = rows.map((r) => ({
    id: r.id,
    bookingCode: r.bookingCode,
    customerName: r.customerName,
    deliveryMethod: r.deliveryMethod,
    quantity: r.quantity,
    startDate: r.startDate.toISOString(),
    endDate: r.endDate.toISOString(),
    durationDays: r.durationDays,
    totalPrice: r.totalPrice,
    paymentStatus: r.paymentStatus,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    console: r.console,
    review: r.review,
  }));

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <ProfileSidebar />
          </div>
          <div className="lg:col-span-9">
            <HistoryClient initialOrders={serialized} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
