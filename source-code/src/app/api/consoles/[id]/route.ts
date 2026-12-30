import db from "@/lib/db";
import {
  jsonError,
  jsonOk,
  requireAdminSession,
  zodValidationError,
} from "@/lib/api-auth";
import { consoleInputSchema } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);

    const consoleItem = await db.console.findFirst({
      where: Number.isInteger(numericId) && numericId > 0 ? { id: numericId } : { slug: id },
      include: {
        reviews: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!consoleItem) {
      return jsonError("Konsol tidak ditemukan.", 404);
    }

    return jsonOk({ data: consoleItem });
  } catch (error) {
    console.error("Get console error:", error);
    return jsonError("Gagal memuat detail konsol.", 500);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const { response } = await requireAdminSession();
  if (response) return response;

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return jsonError("ID konsol tidak valid.", 400);
    }

    const body = await request.json();
    const parsed = consoleInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      return zodValidationError(parsed.error);
    }

    const existing = await db.console.findUnique({ where: { id: numericId } });
    if (!existing) {
      return jsonError("Konsol tidak ditemukan.", 404);
    }

    const updated = await db.console.update({
      where: { id: numericId },
      data: parsed.data,
    });

    return jsonOk({ message: "Konsol berhasil diperbarui.", data: updated });
  } catch (error) {
    console.error("Update console error:", error);
    return jsonError("Gagal memperbarui konsol.", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { response } = await requireAdminSession();
  if (response) return response;

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return jsonError("ID konsol tidak valid.", 400);
    }

    const txCount = await db.transaction.count({ where: { consoleId: numericId } });
    if (txCount > 0) {
      // Soft-archive to preserve historical transaction integrity
      const archived = await db.console.update({
        where: { id: numericId },
        data: { isActive: false, stock: 0 },
      });
      return jsonOk({
        message:
          "Konsol memiliki riwayat transaksi sehingga dinonaktifkan (arsip) agar data transaksi tetap aman.",
        archived: true,
        data: archived,
      });
    }

    await db.console.delete({ where: { id: numericId } });
    return jsonOk({ message: "Konsol berhasil dihapus permanen.", archived: false });
  } catch (error) {
    console.error("Delete console error:", error);
    return jsonError("Gagal menghapus konsol.", 500);
  }
}
