import db from "@/lib/db";
import { jsonOk } from "@/lib/api-auth";

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return jsonOk({ status: "ok", database: "connected", timestamp: new Date().toISOString() });
  } catch {
    return jsonOk({ status: "degraded", database: "disconnected", timestamp: new Date().toISOString() }, 503);
  }
}
