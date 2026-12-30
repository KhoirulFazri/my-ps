import type { ConsolePlatform, PaymentMethod } from "@prisma/client";
import { Tv, Banknote } from "lucide-react";
import { cn } from "@/lib/utils";

export function PlatformLogo({
  platform,
  className = "h-5 w-5",
}: {
  platform: ConsolePlatform;
  className?: string;
}) {
  switch (platform) {
    case "PLAYSTATION":
      // Classic PlayStation PS emblem silhouette
      return (
        <svg
          viewBox="0 0 32 24"
          fill="currentColor"
          className={cn("text-blue-400", className)}
          aria-hidden="true"
        >
          <path d="M12.4 2.1v19.8l3.7 1.3V7.3c0-.8.3-1.3.9-1.1.7.2.9.9.9 1.7v6.6c2.6 1.3 4.7.1 4.7-3.4 0-3.3-1.2-5-4.7-6.3-1.6-.6-3.9-1.4-5.5-2.7zM1.5 17.6c-1.4.9-1.2 2.4.9 3.1 2.2.7 4.7.8 7.1.3.5-.1 1-.3 1.5-.5v-2.4l-2 .7c-1.1.4-2.3.4-2.8.1-.5-.3-.3-.9.7-1.3l4.1-1.5v-2.6l-5.7 2c-1.5.5-2.8 1.2-3.8 2.1zm16.1-1.2v2.4l6.2 2.2c2.1.7 4.9.5 6.4-.5 1.4-.9 1.1-2.3-.9-3-2.1-.7-4.8-.8-7.4-.2l-4.3 1.2v-2.1zm4.6 3.5c1.1-.3 2.4-.2 3 .1.6.3.4.8-.6 1.1-1.1.3-2.3.3-3.1-.1l-2.3-.8 3-.3z" />
        </svg>
      );

    case "XBOX":
      // Classic Xbox sphere with intersecting curved X
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={cn("text-emerald-400", className)}
          aria-hidden="true"
        >
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm4.82 3.12a8.25 8.25 0 0 1 2.52 2.66c-1.82-1.45-4.18-.28-5.73 1.2a22.1 22.1 0 0 1 4.2 6.84 8.25 8.25 0 0 1-1.33 1.72 19.6 19.6 0 0 0-4.48-6.43 19.6 19.6 0 0 0-4.48 6.43 8.25 8.25 0 0 1-1.33-1.72 22.1 22.1 0 0 1 4.2-6.84C8.84 7.5 6.48 6.33 4.66 7.78a8.25 8.25 0 0 1 2.52-2.66C9.15 4.2 11 5.65 12 6.62c1-.97 2.85-2.42 4.82-1.5z" />
        </svg>
      );

    case "NINTENDO":
      // Classic Nintendo Switch split Joy-Con mark
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={cn("text-rose-400", className)}
          aria-hidden="true"
        >
          <path d="M10.5 3H7a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h3.5a.5.5 0 0 0 .5-.5v-17a.5.5 0 0 0-.5-.5zM9 19H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2v14zM7 7.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM17 3h-3.5a.5.5 0 0 0-.5.5v17a.5.5 0 0 0 .5.5H17a4 4 0 0 0 4-4V7a4 4 0 0 0-4-4zm0 11a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
        </svg>
      );

    case "ACCESSORY":
      return <Tv className={cn("text-amber-400", className)} aria-hidden="true" />;
  }
}

export function PlayStationSymbols({ className }: { className?: string }) {
  return (
    <div className={cn("inline-flex items-center gap-1.5 opacity-80", className)} aria-hidden="true">
      {/* Triangle */}
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="8,2 14,13 2,13" />
      </svg>
      {/* Circle */}
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-rose-400" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="8" cy="8" r="5.5" />
      </svg>
      {/* Cross */}
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-blue-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1="3.5" y1="3.5" x2="12.5" y2="12.5" />
        <line x1="12.5" y1="3.5" x2="3.5" y2="12.5" />
      </svg>
      {/* Square */}
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-pink-400" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="10" height="10" rx="1" />
      </svg>
    </div>
  );
}

export function PaymentLogo({
  channel,
  size = "md",
  className,
}: {
  channel: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const heightClass =
    size === "sm"
      ? "h-6 px-2 text-[10px]"
      : size === "lg"
      ? "h-10 px-3.5 text-sm"
      : "h-7 px-2.5 text-xs";

  const key = channel.toUpperCase();

  if (key === "QRIS") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg bg-white font-black tracking-tight text-slate-900 shadow-sm ring-1 ring-black/10",
          heightClass,
          className
        )}
      >
        <svg viewBox="0 0 18 18" className="h-3.5 w-3.5 text-red-600 shrink-0" fill="currentColor" aria-hidden="true">
          <path d="M1 1h6v6H1V1zm2 2v2h2V3H3zm8-2h6v6h-6V1zm2 2v2h2V3h-2zM1 11h6v6H1v-6zm2 2v2h2v-2H3zm8-2h2v2h-2v-2zm2 2h2v2h-2v-2zm2-2h2v2h-2v-2zm-4 4h2v2h-2v-2zm4 0h2v2h-2v-2z" />
        </svg>
        <span>
          QR<span className="text-red-600">IS</span>
        </span>
      </span>
    );
  }

  if (key === "BCA") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-lg bg-[#0060AF] font-extrabold italic tracking-wide text-white shadow-sm",
          heightClass,
          className
        )}
      >
        <svg viewBox="0 0 14 14" className="h-3 w-3 shrink-0" fill="currentColor" aria-hidden="true">
          <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M4 7c1.5-2 4.5-2 6 0-1.5 2-4.5 2-6 0z" />
        </svg>
        BCA
      </span>
    );
  }

  if (key === "BRI") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-lg bg-[#00529C] font-extrabold tracking-wide text-white shadow-sm",
          heightClass,
          className
        )}
      >
        <span className="h-2 w-2 rounded-xs bg-[#F37021]" />
        BRI
      </span>
    );
  }

  if (key === "MANDIRI") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-lg bg-[#003D79] font-bold tracking-tight text-white shadow-sm",
          heightClass,
          className
        )}
      >
        <span className="h-1.5 w-3 rounded-full bg-[#FFB800]" />
        mandiri
      </span>
    );
  }

  if (key === "BNI") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-lg bg-[#006677] font-extrabold tracking-wide text-white shadow-sm",
          heightClass,
          className
        )}
      >
        <span className="font-black text-[#F15A22]">46</span>
        BNI
      </span>
    );
  }

  if (key === "GOPAY") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-lg bg-[#00AED6] font-extrabold tracking-tight text-white shadow-sm",
          heightClass,
          className
        )}
      >
        <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-[9px] font-black text-[#00AED6]">
          G
        </span>
        gopay
      </span>
    );
  }

  if (key === "OVO") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-lg bg-[#4C3494] font-extrabold tracking-widest text-white shadow-sm",
          heightClass,
          className
        )}
      >
        OVO
      </span>
    );
  }

  if (key === "DANA") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-lg bg-[#118EEA] font-extrabold tracking-wide text-white shadow-sm",
          heightClass,
          className
        )}
      >
        <span className="h-2.5 w-2.5 rounded-full border-2 border-white" />
        DANA
      </span>
    );
  }

  if (key === "SHOPEEPAY") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-lg bg-[#EE4D2D] font-bold tracking-tight text-white shadow-sm",
          heightClass,
          className
        )}
      >
        <span className="flex h-3.5 w-3.5 items-center justify-center rounded bg-white text-[9px] font-black text-[#EE4D2D]">
          S
        </span>
        ShopeePay
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-lg bg-emerald-600 font-bold text-white shadow-sm",
        heightClass,
        className
      )}
    >
      <Banknote className="h-3.5 w-3.5 shrink-0" />
      Tunai / COD
    </span>
  );
}

export function PaymentMethodGroupLogos({ method }: { method: PaymentMethod }) {
  switch (method) {
    case "QRIS":
      return <PaymentLogo channel="QRIS" size="sm" />;
    case "BANK_TRANSFER":
      return (
        <div className="flex flex-wrap items-center gap-1">
          <PaymentLogo channel="BCA" size="sm" />
          <PaymentLogo channel="BRI" size="sm" />
          <PaymentLogo channel="Mandiri" size="sm" />
          <PaymentLogo channel="BNI" size="sm" />
        </div>
      );
    case "EWALLET":
      return (
        <div className="flex flex-wrap items-center gap-1">
          <PaymentLogo channel="GoPay" size="sm" />
          <PaymentLogo channel="OVO" size="sm" />
          <PaymentLogo channel="DANA" size="sm" />
          <PaymentLogo channel="ShopeePay" size="sm" />
        </div>
      );
    case "CASH":
      return <PaymentLogo channel="Tunai" size="sm" />;
  }
}

const ALL_PAYMENT_CHANNELS = [
  "QRIS",
  "BCA",
  "BRI",
  "Mandiri",
  "BNI",
  "GoPay",
  "OVO",
  "DANA",
  "ShopeePay",
  "Tunai",
];

export function PaymentMethodsStrip({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {ALL_PAYMENT_CHANNELS.map((ch) => (
        <PaymentLogo key={ch} channel={ch} size="sm" />
      ))}
    </div>
  );
}
