import crypto from "crypto";
import type {
  DeliveryMethod,
  DiscountType,
  TransactionStatus,
} from "@prisma/client";
import {
  ADMIN_FEE_RATE,
  DELIVERY_FEE,
  MAX_RENTAL_DAYS,
  MIN_RENTAL_DAYS,
} from "./constants";

export interface PromoLike {
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrder: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: Date | null;
}

export interface PromoEvaluationResult {
  valid: boolean;
  discountAmount: number;
  reason?: string;
}

export interface PricingInput {
  pricePerDay: number;
  quantity: number;
  durationDays: number;
  deliveryMethod: DeliveryMethod;
  promo?: PromoLike | null;
  now?: Date;
}

export interface PricingBreakdown {
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  adminFee: number;
  totalPrice: number;
}

export function calculateDurationDays(
  startDate: Date | string,
  endDate: Date | string
): number {
  const start = typeof startDate === "string" ? new Date(startDate) : startDate;
  const end = typeof endDate === "string" ? new Date(endDate) : endDate;

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error("Tanggal sewa tidak valid.");
  }

  // Compare UTC calendar dates so timezone offsets don't cause off-by-one days
  const startDay = Date.UTC(
    start.getUTCFullYear(),
    start.getUTCMonth(),
    start.getUTCDate()
  );
  const endDay = Date.UTC(
    end.getUTCFullYear(),
    end.getUTCMonth(),
    end.getUTCDate()
  );

  const diffDays = Math.round((endDay - startDay) / (24 * 60 * 60 * 1000));

  if (diffDays < MIN_RENTAL_DAYS) {
    throw new Error(`Durasi sewa minimal ${MIN_RENTAL_DAYS} hari.`);
  }

  if (diffDays > MAX_RENTAL_DAYS) {
    throw new Error(`Durasi sewa maksimal ${MAX_RENTAL_DAYS} hari.`);
  }

  return diffDays;
}

export function evaluatePromoCode(
  subtotal: number,
  promo: PromoLike | null | undefined,
  now: Date = new Date()
): PromoEvaluationResult {
  if (!promo) {
    return { valid: false, discountAmount: 0, reason: "Kode promo tidak ditemukan." };
  }

  if (!promo.isActive) {
    return { valid: false, discountAmount: 0, reason: "Kode promo sudah tidak aktif." };
  }

  if (promo.expiresAt && promo.expiresAt.getTime() < now.getTime()) {
    return { valid: false, discountAmount: 0, reason: "Kode promo sudah kedaluwarsa." };
  }

  if (promo.usageLimit !== null && promo.usedCount >= promo.usageLimit) {
    return { valid: false, discountAmount: 0, reason: "Kuota kode promo telah habis." };
  }

  if (subtotal < promo.minOrder) {
    return {
      valid: false,
      discountAmount: 0,
      reason: `Minimal transaksi untuk promo ini adalah Rp ${promo.minOrder.toLocaleString("id-ID")}.`,
    };
  }

  let discount = 0;
  if (promo.discountType === "PERCENT") {
    discount = Math.floor((subtotal * promo.discountValue) / 100);
    if (promo.maxDiscount !== null) {
      discount = Math.min(discount, promo.maxDiscount);
    }
  } else {
    discount = promo.discountValue;
  }

  discount = Math.max(0, Math.min(discount, subtotal));

  return { valid: true, discountAmount: discount };
}

export function calculateRentalPricing(input: PricingInput): PricingBreakdown {
  if (input.pricePerDay < 0 || input.quantity < 1 || input.durationDays < 1) {
    throw new Error("Parameter kalkulasi harga tidak valid.");
  }

  const subtotal = input.pricePerDay * input.quantity * input.durationDays;
  const deliveryFee = input.deliveryMethod === "DELIVERY" ? DELIVERY_FEE : 0;

  let discountAmount = 0;
  if (input.promo) {
    const evalResult = evaluatePromoCode(subtotal, input.promo, input.now);
    if (!evalResult.valid) {
      throw new Error(evalResult.reason || "Kode promo tidak valid.");
    }
    discountAmount = evalResult.discountAmount;
  }

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const adminFee = Math.round(discountedSubtotal * ADMIN_FEE_RATE);
  const totalPrice = discountedSubtotal + deliveryFee + adminFee;

  return {
    subtotal,
    discountAmount,
    deliveryFee,
    adminFee,
    totalPrice,
  };
}

export function generateBookingCode(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `MYPS-${yyyy}${mm}${dd}-${suffix}`;
}

const STOCK_HOLDING_STATUSES = new Set<TransactionStatus>([
  "PENDING",
  "CONFIRMED",
  "IN_DELIVERY",
  "ACTIVE",
]);

const TERMINAL_STATUSES = new Set<TransactionStatus>([
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
]);

const ALLOWED_TRANSITIONS: Record<TransactionStatus, TransactionStatus[]> = {
  PENDING: ["CONFIRMED", "IN_DELIVERY", "ACTIVE", "CANCELLED", "REJECTED"],
  CONFIRMED: ["IN_DELIVERY", "ACTIVE", "COMPLETED", "CANCELLED", "REJECTED"],
  IN_DELIVERY: ["ACTIVE", "COMPLETED", "CANCELLED"],
  ACTIVE: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
  REJECTED: [],
};

export function canTransitionStatus(
  current: TransactionStatus,
  next: TransactionStatus
): boolean {
  if (current === next) return true;
  return ALLOWED_TRANSITIONS[current]?.includes(next) ?? false;
}

export function shouldRestoreStockOnTransition(
  current: TransactionStatus,
  next: TransactionStatus
): boolean {
  return STOCK_HOLDING_STATUSES.has(current) && TERMINAL_STATUSES.has(next);
}
