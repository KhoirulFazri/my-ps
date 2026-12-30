import { describe, expect, it } from "vitest";
import {
  calculateDurationDays,
  calculateRentalPricing,
  canTransitionStatus,
  evaluatePromoCode,
  generateBookingCode,
  shouldRestoreStockOnTransition,
  type PromoLike,
} from "@/lib/pricing";
import { DELIVERY_FEE } from "@/lib/constants";

describe("calculateDurationDays", () => {
  it("calculates exact calendar days between start and end date", () => {
    expect(calculateDurationDays("2026-12-30", "2027-01-01")).toBe(2);
    expect(calculateDurationDays("2026-06-17", "2026-06-18")).toBe(1);
  });

  it("throws when end date is same as or earlier than start date", () => {
    expect(() => calculateDurationDays("2026-12-30", "2026-12-30")).toThrow(
      /minimal 1 hari/i
    );
    expect(() => calculateDurationDays("2026-12-30", "2026-12-28")).toThrow(
      /minimal 1 hari/i
    );
  });

  it("throws when rental exceeds 30 days", () => {
    expect(() => calculateDurationDays("2026-01-01", "2026-02-15")).toThrow(
      /maksimal 30 hari/i
    );
  });

  it("throws on malformed date strings", () => {
    expect(() => calculateDurationDays("not-a-date", "2026-12-31")).toThrow(
      /tidak valid/i
    );
  });
});

describe("evaluatePromoCode", () => {
  const percentPromo: PromoLike = {
    code: "MYPS10",
    discountType: "PERCENT",
    discountValue: 10,
    minOrder: 100000,
    maxDiscount: 50000,
    usageLimit: 100,
    usedCount: 5,
    isActive: true,
    expiresAt: null,
  };

  it("computes percentage discount and respects maxDiscount cap", () => {
    const res1 = evaluatePromoCode(175000, percentPromo);
    expect(res1).toEqual({ valid: true, discountAmount: 17500 });

    const res2 = evaluatePromoCode(1000000, percentPromo);
    expect(res2).toEqual({ valid: true, discountAmount: 50000 });
  });

  it("computes fixed discount capped at subtotal", () => {
    const fixedPromo: PromoLike = {
      ...percentPromo,
      code: "FLAT50K",
      discountType: "FIXED",
      discountValue: 50000,
      minOrder: 0,
      maxDiscount: null,
    };

    expect(evaluatePromoCode(175000, fixedPromo)).toEqual({
      valid: true,
      discountAmount: 50000,
    });
    expect(evaluatePromoCode(30000, fixedPromo)).toEqual({
      valid: true,
      discountAmount: 30000,
    });
  });

  it("rejects promo when below minOrder, inactive, expired, or quota reached", () => {
    expect(evaluatePromoCode(50000, percentPromo).valid).toBe(false);
    expect(
      evaluatePromoCode(200000, { ...percentPromo, isActive: false }).valid
    ).toBe(false);
    expect(
      evaluatePromoCode(
        200000,
        { ...percentPromo, expiresAt: new Date("2025-01-01") },
        new Date("2026-12-30")
      ).valid
    ).toBe(false);
    expect(
      evaluatePromoCode(200000, { ...percentPromo, usedCount: 100 }).valid
    ).toBe(false);
  });
});

describe("calculateRentalPricing", () => {
  it("calculates delivery fee, 1% admin fee, and grand total accurately", () => {
    const breakdown = calculateRentalPricing({
      pricePerDay: 175000,
      quantity: 1,
      durationDays: 1,
      deliveryMethod: "PICKUP",
    });

    // Matches Design/Order2.png: 175.000 + 1.750 admin = 176.750
    expect(breakdown).toEqual({
      subtotal: 175000,
      discountAmount: 0,
      deliveryFee: 0,
      adminFee: 1750,
      totalPrice: 176750,
    });
  });

  it("adds delivery fee and subtracts promo discount before admin fee", () => {
    const promo: PromoLike = {
      code: "MYPS10",
      discountType: "PERCENT",
      discountValue: 10,
      minOrder: 100000,
      maxDiscount: 50000,
      usageLimit: 100,
      usedCount: 0,
      isActive: true,
      expiresAt: null,
    };

    const breakdown = calculateRentalPricing({
      pricePerDay: 100000,
      quantity: 2,
      durationDays: 2,
      deliveryMethod: "DELIVERY",
      promo,
    });

    // Subtotal 400.000 - 40.000 = 360.000; admin 1% = 3.600; delivery = 15.000
    expect(breakdown).toEqual({
      subtotal: 400000,
      discountAmount: 40000,
      deliveryFee: DELIVERY_FEE,
      adminFee: 3600,
      totalPrice: 360000 + DELIVERY_FEE + 3600,
    });
  });
});

describe("generateBookingCode", () => {
  it("formats booking code as MYPS-YYYYMMDD-XXXX", () => {
    const code = generateBookingCode(new Date("2026-12-30T10:00:00Z"));
    expect(code).toMatch(/^MYPS-20261230-[0-9A-F]{4}$/);
  });
});

describe("transaction status state machine & stock restoration", () => {
  it("allows valid forward workflow transitions", () => {
    expect(canTransitionStatus("PENDING", "CONFIRMED")).toBe(true);
    expect(canTransitionStatus("CONFIRMED", "IN_DELIVERY")).toBe(true);
    expect(canTransitionStatus("IN_DELIVERY", "ACTIVE")).toBe(true);
    expect(canTransitionStatus("ACTIVE", "COMPLETED")).toBe(true);
  });

  it("blocks transitioning out of terminal states", () => {
    expect(canTransitionStatus("COMPLETED", "ACTIVE")).toBe(false);
    expect(canTransitionStatus("CANCELLED", "CONFIRMED")).toBe(false);
    expect(canTransitionStatus("REJECTED", "PENDING")).toBe(false);
  });

  it("restores stock only when transitioning from stock-holding to terminal state", () => {
    expect(shouldRestoreStockOnTransition("PENDING", "CANCELLED")).toBe(true);
    expect(shouldRestoreStockOnTransition("PENDING", "REJECTED")).toBe(true);
    expect(shouldRestoreStockOnTransition("ACTIVE", "COMPLETED")).toBe(true);
    expect(shouldRestoreStockOnTransition("PENDING", "CONFIRMED")).toBe(false);
    expect(shouldRestoreStockOnTransition("COMPLETED", "CANCELLED")).toBe(false);
  });
});
