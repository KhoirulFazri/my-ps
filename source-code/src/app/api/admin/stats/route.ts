import db from "@/lib/db";
import { jsonError, jsonOk, requireAdminSession } from "@/lib/api-auth";

export async function GET() {
  const { response } = await requireAdminSession();
  if (response) return response;

  try {
    const [
      totalUsers,
      consoles,
      transactions,
      activePromosCount,
      reviewAgg,
    ] = await Promise.all([
      db.user.count(),
      db.console.findMany({
        orderBy: { stock: "asc" },
        select: {
          id: true,
          name: true,
          platform: true,
          series: true,
          stock: true,
          pricePerDay: true,
          isActive: true,
        },
      }),
      db.transaction.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          console: {
            select: { name: true, series: true, platform: true },
          },
        },
      }),
      db.promoCode.count({ where: { isActive: true } }),
      db.review.aggregate({ _avg: { rating: true }, _count: true }),
    ]);

    const statusCounts: Record<string, number> = {
      PENDING: 0,
      CONFIRMED: 0,
      IN_DELIVERY: 0,
      ACTIVE: 0,
      COMPLETED: 0,
      CANCELLED: 0,
      REJECTED: 0,
    };

    const platformRevenue: Record<string, number> = {
      PLAYSTATION: 0,
      XBOX: 0,
      NINTENDO: 0,
      ACCESSORY: 0,
    };

    let totalRevenue = 0;
    let pendingRevenue = 0;

    for (const tx of transactions) {
      statusCounts[tx.status] = (statusCounts[tx.status] || 0) + 1;
      if (
        tx.status !== "CANCELLED" &&
        tx.status !== "REJECTED" &&
        (tx.paymentStatus === "PAID" || tx.status === "COMPLETED")
      ) {
        totalRevenue += tx.totalPrice;
        platformRevenue[tx.console.platform] =
          (platformRevenue[tx.console.platform] || 0) + tx.totalPrice;
      } else if (tx.status !== "CANCELLED" && tx.status !== "REJECTED") {
        pendingRevenue += tx.totalPrice;
      }
    }

    const activeConsoles = consoles.filter((c) => c.isActive);
    const totalAvailableUnits = activeConsoles.reduce((acc, c) => acc + c.stock, 0);
    const lowStockConsoles = activeConsoles.filter((c) => c.stock <= 2);

    return jsonOk({
      kpis: {
        totalRevenue,
        pendingRevenue,
        totalOrders: transactions.length,
        activeOrders:
          statusCounts.PENDING +
          statusCounts.CONFIRMED +
          statusCounts.IN_DELIVERY +
          statusCounts.ACTIVE,
        pendingOrders: statusCounts.PENDING,
        totalUsers,
        totalConsoles: activeConsoles.length,
        totalAvailableUnits,
        activePromosCount,
        averageRating: Number((reviewAgg._avg.rating ?? 0).toFixed(1)),
        totalReviews: reviewAgg._count,
      },
      statusCounts,
      platformRevenue,
      lowStockConsoles,
      recentTransactions: transactions.slice(0, 8),
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return jsonError("Gagal memuat statistik dashboard.", 500);
  }
}
