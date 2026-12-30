import { NextRequest } from "next/server";
import type { DeliveryMethod, Prisma, TransactionStatus } from "@prisma/client";
import db from "@/lib/db";
import { auth } from "@/auth";
import {
  jsonError,
  jsonOk,
  requireSession,
  zodValidationError,
} from "@/lib/api-auth";
import { createTransactionSchema } from "@/lib/validators";
import {
  calculateDurationDays,
  calculateRentalPricing,
  generateBookingCode,
} from "@/lib/pricing";
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppDeepLink,
  dispatchWhatsAppWebhook,
} from "@/lib/whatsapp";
import { STORE_CONFIG } from "@/lib/constants";

const VALID_STATUSES = new Set<TransactionStatus>([
  "PENDING",
  "CONFIRMED",
  "IN_DELIVERY",
  "ACTIVE",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
]);

const VALID_DELIVERY = new Set<DeliveryMethod>(["DELIVERY", "PICKUP"]);

export async function GET(request: NextRequest) {
  const { userId, role, response } = await requireSession();
  if (response || !userId) return response!;

  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope");
    const search = searchParams.get("search")?.trim() || "";
    const statusParam = searchParams.get("status")?.toUpperCase() || "";
    const deliveryParam = searchParams.get("deliveryMethod")?.toUpperCase() || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, parseInt(searchParams.get("limit") || "10", 10) || 10)
    );
    const skip = (page - 1) * limit;

    const isAdminQuery = scope === "admin" && role === "ADMIN";
    const where: Prisma.TransactionWhereInput = {};

    if (!isAdminQuery) {
      where.userId = userId;
    }

    if (statusParam && VALID_STATUSES.has(statusParam as TransactionStatus)) {
      where.status = statusParam as TransactionStatus;
    }

    if (deliveryParam && VALID_DELIVERY.has(deliveryParam as DeliveryMethod)) {
      where.deliveryMethod = deliveryParam as DeliveryMethod;
    }

    if (search) {
      where.OR = [
        { bookingCode: { contains: search, mode: "insensitive" } },
        { customerName: { contains: search, mode: "insensitive" } },
        { customerPhone: { contains: search, mode: "insensitive" } },
        { console: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    const [total, data] = await Promise.all([
      db.transaction.count({ where }),
      db.transaction.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          console: {
            select: {
              id: true,
              name: true,
              series: true,
              platform: true,
              pricePerDay: true,
            },
          },
          promoCode: {
            select: { code: true, discountType: true, discountValue: true },
          },
          review: {
            select: { id: true, rating: true },
          },
        },
      }),
    ]);

    return jsonOk({
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("List transactions error:", error);
    return jsonError("Gagal memuat daftar transaksi.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createTransactionSchema.safeParse(body);
    if (!parsed.success) {
      return zodValidationError(parsed.error);
    }

    const input = parsed.data;
    let durationDays: number;
    try {
      durationDays = calculateDurationDays(input.startDate, input.endDate);
    } catch (err) {
      return jsonError(err instanceof Error ? err.message : "Tanggal sewa tidak valid.", 400);
    }

    const session = await auth();
    const userId = session?.user?.id ? Number(session.user.id) : null;

    const result = await db.$transaction(async (tx) => {
      const consoleItem = await tx.console.findUnique({
        where: { id: input.consoleId },
      });

      if (!consoleItem || !consoleItem.isActive) {
        throw new ApiBusinessError("Konsol yang dipilih tidak tersedia.", 404);
      }

      if (consoleItem.stock < input.quantity) {
        throw new ApiBusinessError(
          `Stok tidak mencukupi. Tersisa ${consoleItem.stock} unit untuk ${consoleItem.name}.`,
          409
        );
      }

      let promoRecord = null;
      if (input.promoCode) {
        promoRecord = await tx.promoCode.findUnique({
          where: { code: input.promoCode.toUpperCase() },
        });
        if (!promoRecord) {
          throw new ApiBusinessError("Kode promo tidak ditemukan.", 400);
        }
      }

      let pricing;
      try {
        pricing = calculateRentalPricing({
          pricePerDay: consoleItem.pricePerDay,
          quantity: input.quantity,
          durationDays,
          deliveryMethod: input.deliveryMethod,
          promo: promoRecord,
        });
      } catch (err) {
        throw new ApiBusinessError(
          err instanceof Error ? err.message : "Gagal menghitung harga sewa.",
          400
        );
      }

      // Atomic stock decrement with guard against concurrent overselling
      const stockUpdate = await tx.console.updateMany({
        where: {
          id: consoleItem.id,
          stock: { gte: input.quantity },
        },
        data: {
          stock: { decrement: input.quantity },
        },
      });

      if (stockUpdate.count === 0) {
        throw new ApiBusinessError(
          "Maaf, stok unit baru saja habis dipesan penyewa lain.",
          409
        );
      }

      if (promoRecord) {
        await tx.promoCode.update({
          where: { id: promoRecord.id },
          data: { usedCount: { increment: 1 } },
        });
      }

      const bookingCode = generateBookingCode();
      const created = await tx.transaction.create({
        data: {
          bookingCode,
          userId,
          consoleId: consoleItem.id,
          promoCodeId: promoRecord?.id ?? null,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          customerAddress: input.customerAddress,
          deliveryMethod: input.deliveryMethod,
          guaranteeType: input.guaranteeType,
          quantity: input.quantity,
          startDate: new Date(input.startDate),
          endDate: new Date(input.endDate),
          durationDays,
          pricePerDay: consoleItem.pricePerDay,
          subtotal: pricing.subtotal,
          discountAmount: pricing.discountAmount,
          deliveryFee: pricing.deliveryFee,
          adminFee: pricing.adminFee,
          totalPrice: pricing.totalPrice,
          paymentMethod: input.paymentMethod,
          paymentChannel: input.paymentChannel,
          paymentStatus: "UNPAID",
          status: "PENDING",
          notes: input.notes || null,
        },
        include: {
          console: {
            select: {
              id: true,
              name: true,
              series: true,
              platform: true,
            },
          },
          promoCode: {
            select: { code: true },
          },
        },
      });

      return created;
    });

    const waSummary = {
      bookingCode: result.bookingCode,
      customerName: result.customerName,
      customerPhone: result.customerPhone,
      consoleName: result.console.name,
      quantity: result.quantity,
      startDate: result.startDate,
      endDate: result.endDate,
      durationDays: result.durationDays,
      deliveryMethod: result.deliveryMethod,
      customerAddress: result.customerAddress,
      paymentChannel: result.paymentChannel,
      totalPrice: result.totalPrice,
    };

    const whatsappUrl = buildWhatsAppDeepLink(
      STORE_CONFIG.whatsapp,
      buildOrderWhatsAppMessage(waSummary)
    );

    // Non-blocking optional webhook notification
    void dispatchWhatsAppWebhook(waSummary);

    return jsonOk(
      {
        message: "Pesanan berhasil dibuat!",
        transaction: result,
        whatsappUrl,
      },
      201
    );
  } catch (error) {
    if (error instanceof ApiBusinessError) {
      return jsonError(error.message, error.status);
    }
    console.error("Create transaction error:", error);
    return jsonError("Terjadi kesalahan saat membuat pesanan.", 500);
  }
}

class ApiBusinessError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}
