import { NextRequest } from "next/server";
import type { ConsolePlatform, Prisma } from "@prisma/client";
import db from "@/lib/db";
import {
  jsonError,
  jsonOk,
  requireAdminSession,
  zodValidationError,
} from "@/lib/api-auth";
import { consoleInputSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { auth } from "@/auth";

const VALID_PLATFORMS = new Set<ConsolePlatform>([
  "PLAYSTATION",
  "XBOX",
  "NINTENDO",
  "ACCESSORY",
]);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const platformParam = searchParams.get("platform")?.toUpperCase() || "";
    const featured = searchParams.get("featured");
    const includeInactive = searchParams.get("includeInactive") === "true";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, parseInt(searchParams.get("limit") || "20", 10) || 20)
    );
    const skip = (page - 1) * limit;

    const where: Prisma.ConsoleWhereInput = {};

    if (includeInactive) {
      const session = await auth();
      if (session?.user?.role !== "ADMIN") {
        where.isActive = true;
      }
    } else {
      where.isActive = true;
    }

    if (platformParam && VALID_PLATFORMS.has(platformParam as ConsolePlatform)) {
      where.platform = platformParam as ConsolePlatform;
    }

    if (featured === "true") {
      where.featured = true;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { series: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const [total, data] = await Promise.all([
      db.console.count({ where }),
      db.console.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ featured: "desc" }, { stock: "desc" }, { pricePerDay: "asc" }],
      }),
    ]);

    return jsonOk({
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("List consoles error:", error);
    return jsonError("Gagal memuat daftar konsol.", 500);
  }
}

export async function POST(request: Request) {
  const { response } = await requireAdminSession();
  if (response) return response;

  try {
    const body = await request.json();
    const parsed = consoleInputSchema.safeParse(body);
    if (!parsed.success) {
      return zodValidationError(parsed.error);
    }

    const data = parsed.data;
    const baseSlug = slugify(data.name) || "console";
    const existingSlug = await db.console.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug
      ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`
      : baseSlug;

    const created = await db.console.create({
      data: {
        slug,
        name: data.name,
        platform: data.platform,
        series: data.series,
        description: data.description,
        specs: data.specs,
        includedGames: data.includedGames,
        pricePerDay: data.pricePerDay,
        stock: data.stock,
        imageUrl: data.imageUrl || "/assets/images/bg.png",
        featured: data.featured,
        isActive: data.isActive,
      },
    });

    return jsonOk({ message: "Konsol berhasil ditambahkan.", data: created }, 201);
  } catch (error) {
    console.error("Create console error:", error);
    return jsonError("Gagal menambahkan konsol baru.", 500);
  }
}
