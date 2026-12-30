import { NextRequest } from "next/server";
import db from "@/lib/db";
import {
  jsonError,
  jsonOk,
  requireAdminSession,
  zodValidationError,
} from "@/lib/api-auth";
import { promoInputSchema } from "@/lib/validators";
import { auth } from "@/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope");

    let isAdminScope = false;
    if (scope === "admin") {
      const session = await auth();
      isAdminScope = session?.user?.role === "ADMIN";
    }

    const now = new Date();
    const promos = await db.promoCode.findMany({
      where: isAdminScope
        ? undefined
        : {
            isActive: true,
            OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
          },
      orderBy: { createdAt: "desc" },
    });

    return jsonOk({ data: promos });
  } catch (error) {
    console.error("List promos error:", error);
    return jsonError("Gagal memuat daftar kode promo.", 500);
  }
}

export async function POST(request: Request) {
  const { response } = await requireAdminSession();
  if (response) return response;

  try {
    const body = await request.json();
    const parsed = promoInputSchema.safeParse(body);
    if (!parsed.success) {
      return zodValidationError(parsed.error);
    }

    const data = parsed.data;
    if (data.discountType === "PERCENT" && data.discountValue > 100) {
      return jsonError("Diskon persentase maksimal 100%.", 400);
    }

    const existing = await db.promoCode.findUnique({ where: { code: data.code } });
    if (existing) {
      return jsonError("Kode promo sudah digunakan.", 409);
    }

    const created = await db.promoCode.create({
      data: {
        code: data.code,
        description: data.description,
        discountType: data.discountType,
        discountValue: data.discountValue,
        minOrder: data.minOrder,
        maxDiscount: data.maxDiscount ?? null,
        usageLimit: data.usageLimit ?? null,
        isActive: data.isActive,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      },
    });

    return jsonOk({ message: "Kode promo berhasil dibuat.", data: created }, 201);
  } catch (error) {
    console.error("Create promo error:", error);
    return jsonError("Gagal membuat kode promo.", 500);
  }
}
