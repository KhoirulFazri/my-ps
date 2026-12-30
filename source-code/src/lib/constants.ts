import type {
  ConsolePlatform,
  DeliveryMethod,
  GuaranteeType,
  PaymentMethod,
  PaymentStatus,
  TransactionStatus,
} from "@prisma/client";

export const DELIVERY_FEE = 15000;
export const ADMIN_FEE_RATE = 0.01;
export const MIN_RENTAL_DAYS = 1;
export const MAX_RENTAL_DAYS = 30;

export const STORE_CONFIG = {
  name: process.env.NEXT_PUBLIC_STORE_NAME || "MyPS Console Rental",
  whatsapp: process.env.NEXT_PUBLIC_STORE_WHATSAPP || "6280000000000",
  address:
    process.env.NEXT_PUBLIC_STORE_ADDRESS ||
    "Purwokerto, Jawa Tengah (Alamat Simulasi)",
  email: process.env.NEXT_PUBLIC_STORE_EMAIL || "demo@myps.example",
  repoUrl: "https://github.com/KhoirulFazri/my-ps",
  hours: "Setiap Hari, 09:00 - 22:00 WIB (Simulasi)",
};

export const PLATFORM_META: Record<
  ConsolePlatform,
  { label: string; shortLabel: string; accent: string; badgeClass: string }
> = {
  PLAYSTATION: {
    label: "PlayStation",
    shortLabel: "PS",
    accent: "#2563EB",
    badgeClass: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  },
  XBOX: {
    label: "Xbox",
    shortLabel: "Xbox",
    accent: "#10B981",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  NINTENDO: {
    label: "Nintendo",
    shortLabel: "Switch",
    accent: "#EF4444",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
  ACCESSORY: {
    label: "Paket & Aksesori",
    shortLabel: "Bundle",
    accent: "#F59E0B",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
};

export const STATUS_META: Record<
  TransactionStatus,
  { label: string; description: string; badgeClass: string; stepIndex: number }
> = {
  PENDING: {
    label: "Menunggu Konfirmasi",
    description: "Pesanan diterima dan menunggu verifikasi admin.",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    stepIndex: 0,
  },
  CONFIRMED: {
    label: "Dikonfirmasi",
    description: "Pesanan disetujui dan unit sedang disiapkan.",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    stepIndex: 1,
  },
  IN_DELIVERY: {
    label: "Diantar / Siap Diambil",
    description: "Unit dalam perjalanan kurir atau siap pickup di store.",
    badgeClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
    stepIndex: 2,
  },
  ACTIVE: {
    label: "Sedang Disewa",
    description: "Konsol sedang digunakan oleh penyewa.",
    badgeClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    stepIndex: 3,
  },
  COMPLETED: {
    label: "Selesai",
    description: "Unit telah dikembalikan dengan baik.",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    stepIndex: 4,
  },
  CANCELLED: {
    label: "Dibatalkan",
    description: "Pesanan dibatalkan sebelum pengantaran.",
    badgeClass: "bg-slate-500/20 text-slate-300 border-slate-500/30",
    stepIndex: -1,
  },
  REJECTED: {
    label: "Ditolak",
    description: "Pesanan ditolak oleh admin.",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    stepIndex: -1,
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; badgeClass: string }
> = {
  UNPAID: {
    label: "Belum Dibayar",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  PAID: {
    label: "Lunas",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  REFUNDED: {
    label: "Dana Dikembalikan",
    badgeClass: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  },
};

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  DELIVERY: "Antar ke Lokasi (Kurir MyPS)",
  PICKUP: "Ambil Sendiri di Store",
};

export const GUARANTEE_OPTIONS: { value: GuaranteeType; label: string; hint: string }[] = [
  { value: "KTP", label: "KTP (Kartu Tanda Penduduk)", hint: "Wajib asli & masih berlaku" },
  { value: "SIM", label: "SIM (Surat Izin Mengemudi)", hint: "SIM A atau SIM C asli" },
  { value: "KTM", label: "KTM (Kartu Tanda Mahasiswa)", hint: "Disertai foto KTP digital" },
  { value: "KK", label: "Kartu Keluarga (KK)", hint: "Asli atau verifikasi domisili" },
  { value: "PASSPORT", label: "Paspor", hint: "Asli & masih berlaku" },
];

export const PAYMENT_OPTIONS: {
  method: PaymentMethod;
  title: string;
  subtitle: string;
  channels: { id: string; label: string; accountInfo: string }[];
}[] = [
  {
    method: "QRIS",
    title: "QRIS Instan",
    subtitle: "Simulasi pembayaran scan QR semua bank & e-wallet",
    channels: [
      { id: "QRIS", label: "QRIS All Payment", accountInfo: "Simulasi QRIS — Projek Akademik MyPS (tanpa transaksi nyata)" },
    ],
  },
  {
    method: "BANK_TRANSFER",
    title: "Transfer Bank",
    subtitle: "Simulasi transfer antar bank / virtual account",
    channels: [
      { id: "BCA", label: "Bank BCA", accountInfo: "Simulasi VA BCA 0000-0000-00 a.n. MyPS Demo" },
      { id: "BRI", label: "Bank BRI", accountInfo: "Simulasi VA BRI 0000-0000-00 a.n. MyPS Demo" },
      { id: "Mandiri", label: "Bank Mandiri", accountInfo: "Simulasi VA Mandiri 0000-0000-00 a.n. MyPS Demo" },
      { id: "BNI", label: "Bank BNI", accountInfo: "Simulasi VA BNI 0000-0000-00 a.n. MyPS Demo" },
    ],
  },
  {
    method: "EWALLET",
    title: "E-Wallet",
    subtitle: "Simulasi pembayaran via dompet digital",
    channels: [
      { id: "GoPay", label: "GoPay", accountInfo: "Simulasi GoPay 0800-0000-0000 a.n. MyPS Demo" },
      { id: "OVO", label: "OVO", accountInfo: "Simulasi OVO 0800-0000-0000 a.n. MyPS Demo" },
      { id: "DANA", label: "DANA", accountInfo: "Simulasi DANA 0800-0000-0000 a.n. MyPS Demo" },
      { id: "ShopeePay", label: "ShopeePay", accountInfo: "Simulasi ShopeePay 0800-0000-0000 a.n. MyPS Demo" },
    ],
  },
  {
    method: "CASH",
    title: "Bayar di Tempat (COD / Store)",
    subtitle: "Bayar tunai saat unit diantar atau diambil",
    channels: [
      { id: "Tunai", label: "Tunai saat Serah Terima", accountInfo: "Simulasi pembayaran tunai saat serah terima unit" },
    ],
  },
];
