import db from "@/lib/db";
import { jsonError, jsonOk, zodValidationError } from "@/lib/api-auth";
import { validatePromoSchema } from "@/lib/validators";
import { evaluatePromoCode } from "@/lib/pricing";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = validatePromoSchema.safeParse(body);
    if (!parsed.success) {
      return zodValidationError(parsed.error);
    }

    const code = parsed.data.code.toUpperCase();
    const promo = await db.promoCode.findUnique({ where: { code } });
    const evaluation = evaluatePromoCode(parsed.data.subtotal, promo);

    if (!evaluation.valid || !promo) {
      return jsonError(evaluation.reason || "Kode promo tidak valid.", 400);
    }

    return jsonOk({
      valid: true,
      promo: {
        id: promo.id,
        code: promo.code,
        description: promo.description,
        discountType: promo.discountType,
        discountValue: promo.discountValue,
      },
      discountAmount: evaluation.discountAmount,
    });
  } catch (error) {
    console.error("Validate promo error:", error);
    return jsonError("Gagal memvalidasi kode promo.", 500);
  }
}
