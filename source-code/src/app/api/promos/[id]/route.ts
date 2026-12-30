import db from "@/lib/db";
import {
  jsonError,
  jsonOk,
  requireAdminSession,
  zodValidationError,
} from "@/lib/api-auth";
import { promoInputSchema } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { response } = await requireAdminSession();
  if (response) return response;

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return jsonError("ID promo tidak valid.", 400);
    }

    const body = await request.json();
    const parsed = promoInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      return zodValidationError(parsed.error);
    }

    const data = parsed.data;
    const updated = await db.promoCode.update({
      where: { id: numericId },
      data: {
        ...data,
        ...(data.expiresAt !== undefined
          ? { expiresAt: data.expiresAt ? new Date(data.expiresAt) : null }
          : {}),
      },
    });

    return jsonOk({ message: "Promo berhasil diperbarui.", data: updated });
  } catch (error) {
    console.error("Update promo error:", error);
    return jsonError("Gagal memperbarui promo.", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { response } = await requireAdminSession();
  if (response) return response;

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return jsonError("ID promo tidak valid.", 400);
    }

    await db.promoCode.delete({ where: { id: numericId } });
    return jsonOk({ message: "Kode promo berhasil dihapus." });
  } catch (error) {
    console.error("Delete promo error:", error);
    return jsonError("Gagal menghapus kode promo.", 500);
  }
}
