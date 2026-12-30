import { NextResponse } from "next/server";
import { auth } from "@/auth";
import type { ZodError } from "zod";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(
  message: string,
  status = 400,
  details?: Record<string, string[]>
) {
  return NextResponse.json(
    {
      error: message,
      ...(details ? { details } : {}),
    },
    { status }
  );
}

export function zodValidationError(error: ZodError) {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fieldErrors[key]) fieldErrors[key] = [];
    fieldErrors[key].push(issue.message);
  }
  return jsonError(
    error.issues[0]?.message || "Data yang dikirim tidak valid.",
    400,
    fieldErrors
  );
}

export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      session: null,
      response: jsonError("Silakan login terlebih dahulu.", 401),
    };
  }
  return {
    session,
    userId: Number(session.user.id),
    role: session.user.role,
    response: null,
  };
}

export async function requireAdminSession() {
  const result = await requireSession();
  if (result.response) return result;
  if (result.role !== "ADMIN") {
    return {
      session: null,
      userId: undefined,
      role: result.role,
      response: jsonError("Akses ditolak. Khusus administrator.", 403),
    };
  }
  return result;
}
