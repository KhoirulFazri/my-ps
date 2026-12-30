import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ href = "/", compact = false, className }: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2.5 group", className)}
    >
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-indigo-600 to-violet-600 text-white shadow-glow transition group-hover:scale-105">
        <Gamepad2 className="h-5 w-5" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-cyan-400 ring-2 ring-obsidian-950" />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-extrabold tracking-tight text-white">
            MY<span className="text-cyan-400">.</span>PS
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
            Console Rental
          </span>
        </div>
      )}
    </Link>
  );
}
