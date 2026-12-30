import db from "@/lib/db";
import {
  jsonError,
  jsonOk,
  requireAdminSession,
  zodValidationError,
} from "@/lib/api-auth";
import { updateUserAdminSchema } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { userId: currentAdminId, response } = await requireAdminSession();
  if (response) return response;

  try {
    const { id } = await context.params;
    const targetId = Number(id);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return jsonError("ID pengguna tidak valid.", 400);
    }

    const body = await request.json();
    const parsed = updateUserAdminSchema.safeParse(body);
    if (!parsed.success) {
      return zodValidationError(parsed.error);
    }

    if (targetId === currentAdminId && parsed.data.role === "USER") {
      return jsonError("Anda tidak dapat menurunkan role akun Anda sendiri.", 400);
    }

    const updated = await db.user.update({
      where: { id: targetId },
      data: parsed.data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
      },
    });

    return jsonOk({ message: "Pengguna berhasil diperbarui.", data: updated });
  } catch (error) {
    console.error("Update user error:", error);
    return jsonError("Gagal memperbarui data pengguna.", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { userId: currentAdminId, response } = await requireAdminSession();
  if (response) return response;

  try {
    const { id } = await context.params;
    const targetId = Number(id);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return jsonError("ID pengguna tidak valid.", 400);
    }

    if (targetId === currentAdminId) {
      return jsonError("Anda tidak dapat menghapus akun admin yang sedang login.", 400);
    }

    await db.user.delete({ where: { id: targetId } });
    return jsonOk({ message: "Pengguna berhasil dihapus." });
  } catch (error) {
    console.error("Delete user error:", error);
    return jsonError("Gagal menghapus pengguna.", 500);
  }
}
