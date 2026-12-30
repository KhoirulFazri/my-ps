import type {
  ConsolePlatform,
  PaymentStatus,
  TransactionStatus,
} from "@prisma/client";
import {
  PAYMENT_STATUS_META,
  PLATFORM_META,
  STATUS_META,
} from "@/lib/constants";
import { PlatformLogo } from "@/components/ui/brand-icons";
import { cn } from "@/lib/utils";

export function OrderStatusBadge({
  status,
  className,
}: {
  status: TransactionStatus;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        meta.badgeClass,
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  const meta = PAYMENT_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        meta.badgeClass,
        className
      )}
    >
      {meta.label}
    </span>
  );
}

export function PlatformBadge({
  platform,
  className,
}: {
  platform: ConsolePlatform;
  className?: string;
}) {
  const meta = PLATFORM_META[platform];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide",
        meta.badgeClass,
        className
      )}
    >
      <PlatformLogo platform={platform} className="h-3.5 w-3.5 shrink-0" />
      {meta.label}
    </span>
  );
}
