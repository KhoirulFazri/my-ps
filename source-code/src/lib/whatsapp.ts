import { DELIVERY_METHOD_LABELS, STORE_CONFIG } from "./constants";
import { formatDateID, formatRupiah } from "./utils";
import type { DeliveryMethod } from "@prisma/client";

export interface WhatsAppOrderSummary {
  bookingCode: string;
  customerName: string;
  customerPhone: string;
  consoleName: string;
  quantity: number;
  startDate: Date | string;
  endDate: Date | string;
  durationDays: number;
  deliveryMethod: DeliveryMethod;
  customerAddress: string;
  paymentChannel: string;
  totalPrice: number;
}

export function normalizeWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return STORE_CONFIG.whatsapp;
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("62")) {
    return digits;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

export function buildOrderWhatsAppMessage(order: WhatsAppOrderSummary): string {
  const lines = [
    `Halo *${STORE_CONFIG.name}*! 🎮`,
    `Saya ingin mengonfirmasi pesanan rental konsol:`,
    ``,
    `• *Kode Booking:* ${order.bookingCode}`,
    `• *Nama:* ${order.customerName}`,
    `• *Unit:* ${order.consoleName} (${order.quantity} unit)`,
    `• *Jadwal:* ${formatDateID(order.startDate)} s/d ${formatDateID(order.endDate)} (${order.durationDays} hari)`,
    `• *Metode:* ${DELIVERY_METHOD_LABELS[order.deliveryMethod]}`,
    `• *Alamat:* ${order.customerAddress}`,
    `• *Pembayaran:* ${order.paymentChannel}`,
    `• *Total Tagihan:* ${formatRupiah(order.totalPrice)}`,
    ``,
    `Mohon informasi proses selanjutnya. Terima kasih!`,
  ];

  return lines.join("\n");
}

export function buildAdminFollowUpMessage(order: WhatsAppOrderSummary): string {
  const lines = [
    `Halo Kak *${order.customerName}* 👋`,
    `Terima kasih telah memesan di *${STORE_CONFIG.name}*.`,
    ``,
    `Berikut ringkasan pesanan Anda:`,
    `• *Kode Booking:* ${order.bookingCode}`,
    `• *Konsol:* ${order.consoleName} (${order.quantity} unit / ${order.durationDays} hari)`,
    `• *Total:* ${formatRupiah(order.totalPrice)} (${order.paymentChannel})`,
    ``,
    `Silakan balas pesan ini jika ada pertanyaan terkait pengantaran atau pengambilan unit.`,
  ];

  return lines.join("\n");
}

export function buildWhatsAppDeepLink(phone: string, message: string): string {
  const normalized = normalizeWhatsAppNumber(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export async function dispatchWhatsAppWebhook(
  order: WhatsAppOrderSummary
): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return { sent: false, skipped: true };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const token = process.env.WHATSAPP_WEBHOOK_TOKEN?.trim();
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        target: normalizeWhatsAppNumber(order.customerPhone),
        bookingCode: order.bookingCode,
        message: buildAdminFollowUpMessage(order),
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { sent: false, error: `Webhook status ${response.status}` };
    }

    return { sent: true };
  } catch (error) {
    return {
      sent: false,
      error: error instanceof Error ? error.message : "Unknown webhook error",
    };
  } finally {
    clearTimeout(timeout);
  }
}
