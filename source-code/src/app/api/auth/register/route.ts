import bcrypt from "bcryptjs";
import db from "@/lib/db";
import { jsonError, jsonOk, zodValidationError } from "@/lib/api-auth";
import { registerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return zodValidationError(parsed.error);
    }

    const { name, email, password, phone, address } = parsed.data;

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return jsonError("Email sudah terdaftar. Silakan login.", 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const usernameBase = email.split("@")[0].replace(/[^a-z0-9]/gi, "").toLowerCase();
    const username = `${usernameBase || "user"}${Math.floor(1000 + Math.random() * 9000)}`;

    const user = await db.user.create({
      data: {
        name,
        username,
        email,
        password: passwordHash,
        phone: phone || null,
        address: address || null,
        role: "USER",
        provider: "credentials",
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        phone: true,
        address: true,
        createdAt: true,
      },
    });

    return jsonOk(
      { message: "Akun berhasil dibuat! Silakan login.", user },
      201
    );
  } catch (error) {
    console.error("Register error:", error);
    return jsonError("Terjadi kesalahan saat mendaftarkan akun.", 500);
  }
}
