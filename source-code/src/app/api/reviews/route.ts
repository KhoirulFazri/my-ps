import db from "@/lib/db";
import { auth } from "@/auth";
import { jsonError, jsonOk, zodValidationError } from "@/lib/api-auth";
import { reviewInputSchema } from "@/lib/validators";

export async function GET() {
  try {
    const reviews = await db.review.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        console: {
          select: { id: true, name: true, series: true },
        },
      },
    });

    const total = reviews.length;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const average = total > 0 ? Number((sum / total).toFixed(1)) : 0;

    const distribution = [5, 4, 3, 2, 1].map((star) => {
      const count = reviews.filter((r) => r.rating === star).length;
      const percent = total > 0 ? Math.round((count / total) * 100) : 0;
      return { rating: star, count, percent };
    });

    return jsonOk({
      data: reviews,
      summary: { total, average, distribution },
    });
  } catch (error) {
    console.error("List reviews error:", error);
    return jsonError("Gagal memuat ulasan pelanggan.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = reviewInputSchema.safeParse(body);
    if (!parsed.success) {
      return zodValidationError(parsed.error);
    }

    const session = await auth();
    const userId = session?.user?.id ? Number(session.user.id) : null;
    const authorName =
      parsed.data.authorName?.trim() || session?.user?.name || "";

    if (authorName.length < 2) {
      return jsonError("Nama pengulas wajib diisi (minimal 2 karakter).", 400);
    }

    if (parsed.data.transactionId) {
      const existingReview = await db.review.findUnique({
        where: { transactionId: parsed.data.transactionId },
      });
      if (existingReview) {
        return jsonError("Pesanan ini sudah pernah diulas.", 409);
      }
    }

    const created = await db.review.create({
      data: {
        userId,
        consoleId: parsed.data.consoleId ?? null,
        transactionId: parsed.data.transactionId ?? null,
        authorName,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
      },
      include: {
        console: { select: { id: true, name: true, series: true } },
      },
    });

    return jsonOk({ message: "Terima kasih atas ulasan Anda!", data: created }, 201);
  } catch (error) {
    console.error("Create review error:", error);
    return jsonError("Gagal menyimpan ulasan.", 500);
  }
}
