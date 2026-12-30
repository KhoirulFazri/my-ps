import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().trim().toLowerCase().email("Format email tidak valid"),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(72, "Password maksimal 72 karakter"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,20}$/, "Nomor WhatsApp tidak valid")
    .optional()
    .or(z.literal("")),
  address: z.string().trim().max(300).optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,20}$/, "Nomor HP tidak valid")
    .optional()
    .or(z.literal("")),
  address: z.string().trim().max(350).optional().or(z.literal("")),
  currentPassword: z.string().optional(),
  newPassword: z
    .string()
    .min(8, "Password baru minimal 8 karakter")
    .max(72)
    .optional()
    .or(z.literal("")),
});

export const consoleInputSchema = z.object({
  name: z.string().trim().min(2, "Nama konsol minimal 2 karakter").max(120),
  platform: z.enum(["PLAYSTATION", "XBOX", "NINTENDO", "ACCESSORY"]),
  series: z.string().trim().min(2, "Seri konsol wajib diisi").max(60),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter").max(1500),
  specs: z.array(z.string().trim().min(1)).default([]),
  includedGames: z.array(z.string().trim().min(1)).default([]),
  pricePerDay: z.coerce.number().int().min(10000, "Harga minimal Rp 10.000"),
  stock: z.coerce.number().int().min(0, "Stok tidak boleh negatif"),
  imageUrl: z.string().trim().optional().or(z.literal("")),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const createTransactionSchema = z.object({
  consoleId: z.coerce.number().int().positive("Konsol wajib dipilih"),
  quantity: z.coerce.number().int().min(1, "Minimal 1 unit").max(10, "Maksimal 10 unit per pesanan"),
  startDate: z.string().min(1, "Tanggal mulai wajib diisi"),
  endDate: z.string().min(1, "Tanggal selesai wajib diisi"),
  deliveryMethod: z.enum(["DELIVERY", "PICKUP"]),
  guaranteeType: z.enum(["KTP", "SIM", "KTM", "KK", "PASSPORT"]),
  paymentMethod: z.enum(["QRIS", "BANK_TRANSFER", "EWALLET", "CASH"]),
  paymentChannel: z.string().trim().min(1, "Kanal pembayaran wajib dipilih").max(60),
  customerName: z.string().trim().min(2, "Nama pemesan minimal 2 karakter").max(120),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{9,20}$/, "Nomor WhatsApp tidak valid"),
  customerAddress: z
    .string()
    .trim()
    .min(5, "Alamat lengkap wajib diisi")
    .max(400),
  promoCode: z.string().trim().max(50).optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export const updateTransactionAdminSchema = z.object({
  status: z
    .enum([
      "PENDING",
      "CONFIRMED",
      "IN_DELIVERY",
      "ACTIVE",
      "COMPLETED",
      "CANCELLED",
      "REJECTED",
    ])
    .optional(),
  paymentStatus: z.enum(["UNPAID", "PAID", "REFUNDED"]).optional(),
  adminNotes: z.string().trim().max(500).optional(),
});

export const promoInputSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,30}$/, "Kode promo hanya boleh huruf kapital, angka, - atau _"),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter").max(255),
  discountType: z.enum(["PERCENT", "FIXED"]),
  discountValue: z.coerce.number().int().positive("Nilai diskon harus lebih dari 0"),
  minOrder: z.coerce.number().int().min(0).default(0),
  maxDiscount: z.coerce.number().int().positive().nullable().optional(),
  usageLimit: z.coerce.number().int().positive().nullable().optional(),
  isActive: z.boolean().default(true),
  expiresAt: z.string().nullable().optional(),
});

export const validatePromoSchema = z.object({
  code: z.string().trim().min(1, "Masukkan kode promo"),
  subtotal: z.coerce.number().int().nonnegative(),
});

export const reviewInputSchema = z.object({
  authorName: z.string().trim().min(2, "Nama minimal 2 karakter").max(80).optional(),
  consoleId: z.coerce.number().int().positive().nullable().optional(),
  transactionId: z.coerce.number().int().positive().nullable().optional(),
  rating: z.coerce.number().int().min(1, "Rating minimal 1").max(5, "Rating maksimal 5"),
  comment: z.string().trim().min(8, "Ulasan minimal 8 karakter").max(800),
});

export const updateUserAdminSchema = z.object({
  role: z.enum(["USER", "ADMIN"]).optional(),
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(30).optional().nullable(),
});
