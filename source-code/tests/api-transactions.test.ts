import { describe, expect, it, vi, beforeEach } from "vitest";

const { mockDb, mockAuth } = vi.hoisted(() => {
  const txMock = {
    console: {
      findUnique: vi.fn(),
      updateMany: vi.fn(),
      update: vi.fn(),
    },
    promoCode: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    transaction: {
      create: vi.fn(),
    },
  };

  return {
    mockDb: {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
      promoCode: {
        findUnique: vi.fn(),
      },
      $transaction: vi.fn(async (cb: (tx: typeof txMock) => Promise<unknown>) =>
        cb(txMock)
      ),
      __tx: txMock,
    },
    mockAuth: vi.fn(),
  };
});

vi.mock("@/lib/db", () => ({
  default: mockDb,
  db: mockDb,
}));

vi.mock("@/auth", () => ({
  auth: mockAuth,
}));

import { POST as registerPost } from "@/app/api/auth/register/route";
import { POST as validatePromoPost } from "@/app/api/promos/validate/route";
import { POST as createTxPost } from "@/app/api/transactions/route";

describe("API Route Handlers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue(null);
  });

  it("POST /api/auth/register rejects duplicate email with 409", async () => {
    mockDb.user.findUnique.mockResolvedValueOnce({ id: 1, email: "dup@myps.id" });

    const req = new Request("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Duplicate User",
        email: "dup@myps.id",
        password: "Password123",
      }),
    });

    const res = await registerPost(req);
    expect(res.status).toBe(409);
  });

  it("POST /api/promos/validate returns computed discount for valid code", async () => {
    mockDb.promoCode.findUnique.mockResolvedValueOnce({
      id: 1,
      code: "MYPS10",
      description: "Diskon 10%",
      discountType: "PERCENT",
      discountValue: 10,
      minOrder: 100000,
      maxDiscount: 50000,
      usageLimit: 100,
      usedCount: 2,
      isActive: true,
      expiresAt: null,
    });

    const req = new Request("http://localhost:3000/api/promos/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "myps10", subtotal: 200000 }),
    });

    const res = await validatePromoPost(req);
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.valid).toBe(true);
    expect(json.discountAmount).toBe(20000);
  });

  it("POST /api/transactions rejects when stock is insufficient (409)", async () => {
    mockDb.__tx.console.findUnique.mockResolvedValueOnce({
      id: 1,
      name: "PlayStation 5",
      pricePerDay: 175000,
      stock: 1,
      isActive: true,
    });

    const req = new Request("http://localhost:3000/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        consoleId: 1,
        quantity: 3,
        startDate: "2026-12-30",
        endDate: "2026-12-31",
        deliveryMethod: "PICKUP",
        guaranteeType: "KTP",
        paymentMethod: "QRIS",
        paymentChannel: "QRIS",
        customerName: "Bagas",
        customerPhone: "085712349876",
        customerAddress: "Jl. Jenderal Sudirman No. 123",
      }),
    });

    const res = await createTxPost(req);
    expect(res.status).toBe(409);
  });

  it("POST /api/transactions computes price server-side, decrements stock, and returns wa.me link", async () => {
    mockDb.__tx.console.findUnique.mockResolvedValueOnce({
      id: 1,
      name: "PlayStation 5 Disc Edition",
      series: "PS5",
      platform: "PLAYSTATION",
      pricePerDay: 175000,
      stock: 5,
      isActive: true,
    });
    mockDb.__tx.console.updateMany.mockResolvedValueOnce({ count: 1 });
    mockDb.__tx.transaction.create.mockImplementationOnce(
      async ({ data }: { data: Record<string, unknown> }) => ({
        id: 99,
        ...data,
        console: {
          id: 1,
          name: "PlayStation 5 Disc Edition",
          series: "PS5",
          platform: "PLAYSTATION",
        },
        promoCode: null,
      })
    );

    const req = new Request("http://localhost:3000/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        consoleId: 1,
        quantity: 1,
        startDate: "2026-12-30",
        endDate: "2026-12-31",
        deliveryMethod: "PICKUP",
        guaranteeType: "KTP",
        paymentMethod: "QRIS",
        paymentChannel: "QRIS",
        customerName: "Bagas Pratama",
        customerPhone: "085712349876",
        customerAddress: "Jl. HR Bunyamin No. 45, Purwokerto",
        // Spoofed price field must be ignored!
        totalPrice: 1,
      }),
    });

    const res = await createTxPost(req);
    const json = await res.json();

    expect(res.status).toBe(201);
    expect(json.transaction.subtotal).toBe(175000);
    expect(json.transaction.adminFee).toBe(1750);
    expect(json.transaction.totalPrice).toBe(176750);
    expect(json.whatsappUrl).toContain("https://wa.me/");
    expect(mockDb.__tx.console.updateMany).toHaveBeenCalledWith({
      where: { id: 1, stock: { gte: 1 } },
      data: { stock: { decrement: 1 } },
    });
  });
});
