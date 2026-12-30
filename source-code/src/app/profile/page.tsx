import { redirect } from "next/navigation";
import { auth } from "@/auth";
import db from "@/lib/db";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProfileSidebar } from "@/components/profile/profile-sidebar";
import { ProfileClient } from "@/components/profile/profile-client";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/profile");
  }

  const userId = Number(session.user.id);
  const [user, transactions] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        provider: true,
      },
    }),
    db.transaction.findMany({
      where: { userId },
      select: { status: true, paymentStatus: true },
    }),
  ]);

  if (!user) {
    redirect("/login");
  }

  const summary = {
    completed: 0,
    inProgress: 0,
    unpaid: 0,
    cancelled: 0,
    total: transactions.length,
  };

  for (const tx of transactions) {
    if (tx.status === "COMPLETED") summary.completed += 1;
    else if (tx.status === "CANCELLED" || tx.status === "REJECTED") summary.cancelled += 1;
    else if (tx.paymentStatus === "UNPAID") summary.unpaid += 1;
    else summary.inProgress += 1;
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <ProfileSidebar />
          </div>
          <div className="lg:col-span-9">
            <ProfileClient initialUser={user} summary={summary} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
