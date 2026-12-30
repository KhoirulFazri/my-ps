"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { User, History, LogOut, Gamepad2 } from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/profile", label: "Profil Saya", icon: User },
  { href: "/profile/history", label: "Riwayat Pesanan", icon: History },
  { href: "/order", label: "Buat Pesanan Baru", icon: Gamepad2 },
];

export function ProfileSidebar() {
  const pathname = usePathname();

  return (
    <aside className="glass-card h-fit p-3">
      <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
        {LINKS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/30"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => void signOut({ callbackUrl: "/" })}
          className="flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/10"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </nav>
    </aside>
  );
}
