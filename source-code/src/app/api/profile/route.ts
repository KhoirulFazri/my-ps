import bcrypt from "bcryptjs";
import db from "@/lib/db";
import {
  jsonError,
  jsonOk,
  requireSession,
  zodValidationError,
} from "@/lib/api-auth";
import { updateProfileSchema } from "@/lib/validators";

export async function GET() {
  const { userId, response } = await requireSession();
  if (response || !userId) return response!;

  try {
    const [user, transactions] = await Promise.all([
      db.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          role: true,
          phone: true,
          address: true,
          image: true,
          provider: true,
          createdAt: true,
        },
      }),
      db.transaction.findMany({
        where: { userId },
        select: { status: true, paymentStatus: true },
      }),
    ]);

    if (!user) {
      return jsonError("Pengguna tidak ditemukan.", 404);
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

    return jsonOk({ user, summary });
  } catch (error) {
    console.error("Get profile error:", error);
    return jsonError("Gagal memuat profil pengguna.", 500);
  }
}

export async function PATCH(request: Request) {
  const { userId, response } = await requireSession();
  if (response || !userId) return response!;

  try {
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return zodValidationError(parsed.error);
    }

    const { name, phone, address, currentPassword, newPassword } = parsed.data;
    const updateData: {
      name: string;
      phone: string | null;
      address: string | null;
      password?: string;
    } = {
      name,
      phone: phone || null,
      address: address || null,
    };

    if (newPassword) {
      const existing = await db.user.findUnique({ where: { id: userId } });
      if (!existing) return jsonError("Pengguna tidak ditemukan.", 404);

      if (existing.password) {
        if (!currentPassword) {
          return jsonError("Masukkan password saat ini untuk mengubah password.", 400);
        }
        const match = await bcrypt.compare(currentPassword, existing.password);
        if (!match) {
          return jsonError("Password saat ini tidak sesuai.", 400);
        }
      }

      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    const updated = await db.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        phone: true,
        address: true,
        image: true,
      },
    });

    return jsonOk({ message: "Profil berhasil diperbarui.", user: updated });
  } catch (error) {
    console.error("Update profile error:", error);
    return jsonError("Gagal memperbarui profil.", 500);
  }
}
