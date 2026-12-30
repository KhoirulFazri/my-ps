import { describe, expect, it } from "vitest";
import {
  consoleInputSchema,
  createTransactionSchema,
  promoInputSchema,
  registerSchema,
  reviewInputSchema,
} from "@/lib/validators";

describe("Zod validation schemas", () => {
  it("validates registerSchema according to PSPEC rules", () => {
    const valid = registerSchema.safeParse({
      name: "Khoirul Fazri",
      email: "khoirul@myps.id",
      password: "Password123",
      phone: "081234567890",
    });
    expect(valid.success).toBe(true);

    const shortPass = registerSchema.safeParse({
      name: "Khoirul",
      email: "khoirul@myps.id",
      password: "123",
    });
    expect(shortPass.success).toBe(false);

    const badEmail = registerSchema.safeParse({
      name: "Khoirul",
      email: "bukan-email",
      password: "Password123",
    });
    expect(badEmail.success).toBe(false);
  });

  it("validates consoleInputSchema", () => {
    const valid = consoleInputSchema.safeParse({
      name: "PlayStation 5 Pro",
      platform: "PLAYSTATION",
      series: "PS5 Pro",
      description: "Konsol terbaru dengan dukungan grafis 4K 120Hz.",
      specs: ["2x DualSense", "2TB SSD"],
      includedGames: ["EA FC 25", "Spider-Man 2"],
      pricePerDay: 225000,
      stock: 4,
    });
    expect(valid.success).toBe(true);

    const negativeStock = consoleInputSchema.safeParse({
      name: "PS5",
      platform: "PLAYSTATION",
      series: "PS5",
      description: "Deskripsi cukup panjang untuk test.",
      pricePerDay: 175000,
      stock: -1,
    });
    expect(negativeStock.success).toBe(false);
  });

  it("validates createTransactionSchema", () => {
    const ok = createTransactionSchema.safeParse({
      consoleId: 1,
      quantity: 2,
      startDate: "2026-12-30",
      endDate: "2027-01-01",
      deliveryMethod: "DELIVERY",
      guaranteeType: "KTP",
      paymentMethod: "QRIS",
      paymentChannel: "QRIS",
      customerName: "Bagas Pratama",
      customerPhone: "085712349876",
      customerAddress: "Jl. HR Bunyamin No. 45 Purwokerto",
    });
    expect(ok.success).toBe(true);

    const badPhone = createTransactionSchema.safeParse({
      consoleId: 1,
      quantity: 1,
      startDate: "2026-12-30",
      endDate: "2026-12-31",
      deliveryMethod: "PICKUP",
      guaranteeType: "KTP",
      paymentMethod: "CASH",
      paymentChannel: "Tunai",
      customerName: "Bagas",
      customerPhone: "abc",
      customerAddress: "Purwokerto Utara",
    });
    expect(badPhone.success).toBe(false);
  });

  it("normalizes promo code to uppercase and validates pattern", () => {
    const res = promoInputSchema.safeParse({
      code: "myps20",
      description: "Diskon akhir tahun 20%",
      discountType: "PERCENT",
      discountValue: 20,
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.code).toBe("MYPS20");
    }
  });

  it("enforces rating range 1-5 on reviewInputSchema", () => {
    expect(
      reviewInputSchema.safeParse({
        authorName: "Raka",
        rating: 6,
        comment: "Keren banget pelayanannya!",
      }).success
    ).toBe(false);

    expect(
      reviewInputSchema.safeParse({
        authorName: "Raka",
        rating: 5,
        comment: "Unit bersih, pengiriman sangat cepat!",
      }).success
    ).toBe(true);
  });
});
