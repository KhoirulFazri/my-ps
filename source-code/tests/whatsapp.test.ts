import { describe, expect, it, vi, afterEach } from "vitest";
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppDeepLink,
  dispatchWhatsAppWebhook,
  normalizeWhatsAppNumber,
} from "@/lib/whatsapp";

describe("WhatsApp helpers", () => {
  afterEach(() => {
    delete process.env.WHATSAPP_WEBHOOK_URL;
    delete process.env.WHATSAPP_WEBHOOK_TOKEN;
    vi.restoreAllMocks();
  });

  it("normalizes Indonesian phone formats into international 62 format", () => {
    expect(normalizeWhatsAppNumber("0812-3456-7890")).toBe("6281234567890");
    expect(normalizeWhatsAppNumber("+62 857 1234 9876")).toBe("6285712349876");
    expect(normalizeWhatsAppNumber("628111222333")).toBe("628111222333");
    expect(normalizeWhatsAppNumber("8123456789")).toBe("628123456789");
  });

  it("builds formatted order message and valid wa.me deep link", () => {
    const message = buildOrderWhatsAppMessage({
      bookingCode: "MYPS-20261230-AB12",
      customerName: "Bagas Pratama",
      customerPhone: "085712349876",
      consoleName: "PlayStation 5 Disc Edition",
      quantity: 1,
      startDate: "2026-12-30",
      endDate: "2026-12-31",
      durationDays: 1,
      deliveryMethod: "DELIVERY",
      customerAddress: "Jl. HR Bunyamin No. 45",
      paymentChannel: "QRIS",
      totalPrice: 191750,
    });

    expect(message).toContain("MYPS-20261230-AB12");
    expect(message).toContain("PlayStation 5 Disc Edition");
    expect(message).toContain("QRIS");

    const url = buildWhatsAppDeepLink("081234567890", message);
    expect(url.startsWith("https://wa.me/6281234567890?text=")).toBe(true);
  });

  it("skips webhook cleanly when WHATSAPP_WEBHOOK_URL is not configured", async () => {
    const res = await dispatchWhatsAppWebhook({
      bookingCode: "MYPS-20261230-AB12",
      customerName: "Tester",
      customerPhone: "08123456789",
      consoleName: "PS5",
      quantity: 1,
      startDate: "2026-12-30",
      endDate: "2026-12-31",
      durationDays: 1,
      deliveryMethod: "PICKUP",
      customerAddress: "Store",
      paymentChannel: "QRIS",
      totalPrice: 176750,
    });

    expect(res).toEqual({ sent: false, skipped: true });
  });

  it("dispatches POST with bearer token when webhook is configured", async () => {
    process.env.WHATSAPP_WEBHOOK_URL = "https://gateway.example.com/send";
    process.env.WHATSAPP_WEBHOOK_TOKEN = "secret-token";

    const fetchMock = vi.spyOn(global, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 })
    );

    const res = await dispatchWhatsAppWebhook({
      bookingCode: "MYPS-20261230-XY99",
      customerName: "Tester",
      customerPhone: "08123456789",
      consoleName: "PS5",
      quantity: 1,
      startDate: "2026-12-30",
      endDate: "2026-12-31",
      durationDays: 1,
      deliveryMethod: "PICKUP",
      customerAddress: "Store",
      paymentChannel: "QRIS",
      totalPrice: 176750,
    });

    expect(res).toEqual({ sent: true });
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});
