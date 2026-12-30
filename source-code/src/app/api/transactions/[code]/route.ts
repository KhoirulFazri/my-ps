import db from "@/lib/db";
import { auth } from "@/auth";
import {
  jsonError,
  jsonOk,
  requireAdminSession,
  requireSession,
  zodValidationError,
} from "@/lib/api-auth";
import { updateTransactionAdminSchema } from "@/lib/validators";
import {
  canTransitionStatus,
  shouldRestoreStockOnTransition,
} from "@/lib/pricing";
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppDeepLink,
} from "@/lib/whatsapp";
import { STORE_CONFIG } from "@/lib/constants";
import { maskAddress, maskPhone } from "@/lib/utils";

type RouteContext = { params: Promise<{ code: string }> };

async function findTransactionByIdentifier(identifier: string) {
  const numericId = Number(identifier);
  const where =
    Number.isInteger(numericId) && numericId > 0
      ? { id: numericId }
      : { bookingCode: identifier.toUpperCase() };

  return db.transaction.findFirst({
    where,
    include: {
      console: {
        select: {
          id: true,
          slug: true,
          name: true,
          series: true,
          platform: true,
          pricePerDay: true,
          imageUrl: true,
        },
      },
      promoCode: {
        select: {
          code: true,
          discountType: true,
          discountValue: true,
        },
      },
      review: true,
    },
  });
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { code } = await context.params;
    const transaction = await findTransactionByIdentifier(code);

    if (!transaction) {
      return jsonError("Pesanan tidak ditemukan. Periksa kembali kode booking Anda.", 404);
    }

    const session = await auth();
    const isAdmin = session?.user?.role === "ADMIN";
    const isOwner =
      Boolean(session?.user?.id) &&
      transaction.userId !== null &&
      Number(session?.user?.id) === transaction.userId;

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
        customerAddress:
          isAdmin || isOwner
            ? transaction.customerAddress
            : maskAddress(transaction.customerAddress),
        paymentChannel: transaction.paymentChannel,
        totalPrice: transaction.totalPrice,
      })
    );

    const payload =
      isAdmin || isOwner
        ? transaction
        : {
            ...transaction,
            customerPhone: maskPhone(transaction.customerPhone),
            customerAddress: maskAddress(transaction.customerAddress),
          };

    return jsonOk({
      data: payload,
      whatsappUrl,
      isOwnerOrAdmin: isAdmin || isOwner,
    });
  } catch (error) {
    console.error("Get transaction error:", error);
    return jsonError("Gagal memuat detail pesanan.", 500);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const { userId, role, response } = await requireSession();
  if (response || !userId) return response!;

  try {
    const { code } = await context.params;
    const existing = await findTransactionByIdentifier(code);
    if (!existing) {
      return jsonError("Transaksi tidak ditemukan.", 404);
    }

    const body = await request.json();

    // Non-admin owners can only cancel their own PENDING & UNPAID booking
    if (role !== "ADMIN") {
      if (existing.userId !== userId) {
        return jsonError("Anda tidak memiliki izin mengubah pesanan ini.", 403);
      }
      if (body.status !== "CANCELLED") {
        return jsonError("Pengguna hanya dapat membatalkan pesanan yang belum diproses.", 403);
      }
      if (existing.status !== "PENDING" || existing.paymentStatus !== "UNPAID") {
        return jsonError(
          "Pesanan yang sudah dibayar atau diproses tidak dapat dibatalkan mandiri. Hubungi admin.",
          400
        );
      }

      const cancelled = await db.$transaction(async (tx) => {
        const updated = await tx.transaction.update({
          where: { id: existing.id },
          data: { status: "CANCELLED" },
        });
        await tx.console.update({
          where: { id: existing.consoleId },
          data: { stock: { increment: existing.quantity } },
        });
        return updated;
      });

      return jsonOk({
        message: "Pesanan berhasil dibatalkan dan stok telah dikembalikan.",
        data: cancelled,
      });
    }

    // Admin update flow
    const parsed = updateTransactionAdminSchema.safeParse(body);
    if (!parsed.success) {
      return zodValidationError(parsed.error);
    }

    const { status: nextStatus, paymentStatus, adminNotes } = parsed.data;

    if (nextStatus && !canTransitionStatus(existing.status, nextStatus)) {
      return jsonError(
        `Status tidak dapat diubah dari ${existing.status} ke ${nextStatus}.`,
        400
      );
    }

    const restoreStock =
      nextStatus !== undefined &&
      shouldRestoreStockOnTransition(existing.status, nextStatus);

    const updated = await db.$transaction(async (tx) => {
      const txRecord = await tx.transaction.update({
        where: { id: existing.id },
        data: {
          ...(nextStatus ? { status: nextStatus } : {}),
          ...(paymentStatus ? { paymentStatus } : {}),
          ...(adminNotes !== undefined ? { adminNotes } : {}),
        },
        include: {
          console: { select: { id: true, name: true, series: true, platform: true } },
        },
      });

      if (restoreStock) {
        await tx.console.update({
          where: { id: existing.consoleId },
          data: { stock: { increment: existing.quantity } },
        });
      }

      return txRecord;
    });

    return jsonOk({
      message: restoreStock
        ? "Transaksi diperbarui dan stok konsol dikembalikan."
        : "Transaksi berhasil diperbarui.",
      data: updated,
    });
  } catch (error) {
    console.error("Update transaction error:", error);
    return jsonError("Gagal memperbarui transaksi.", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { response } = await requireAdminSession();
  if (response) return response;

  try {
    const { code } = await context.params;
    const existing = await findTransactionByIdentifier(code);
    if (!existing) {
      return jsonError("Transaksi tidak ditemukan.", 404);
    }

    const restoreStock = shouldRestoreStockOnTransition(existing.status, "CANCELLED");

    await db.$transaction(async (tx) => {
      await tx.transaction.delete({ where: { id: existing.id } });
      if (restoreStock) {
        await tx.console.update({
          where: { id: existing.consoleId },
          data: { stock: { increment: existing.quantity } },
        });
      }
    });

    return jsonOk({ message: "Transaksi berhasil dihapus." });
  } catch (error) {
    console.error("Delete transaction error:", error);
    return jsonError("Gagal menghapus transaksi.", 500);
  }
}
