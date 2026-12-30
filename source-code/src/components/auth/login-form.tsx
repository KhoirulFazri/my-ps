"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, AlertCircle, ArrowRight, Sparkles } from "lucide-react";

export function LoginForm({
  googleEnabled,
  callbackUrl,
}: {
  googleEnabled: boolean;
  callbackUrl?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Email atau password tidak sesuai.");
        return;
      }

      // Check session to redirect admin vs regular user cleanly
      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();
      const target =
        callbackUrl ||
        (session?.user?.role === "ADMIN" ? "/admin/dashboard" : "/profile");
      router.push(target);
      router.refresh();
    } catch {
      setError("Gagal masuk. Periksa koneksi Anda.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card w-full max-w-md p-7 shadow-2xl sm:p-8">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold text-white">Masuk ke MyPS</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Masuk untuk cek riwayat sewa dan percepat proses checkout.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-400">
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="input-field pl-10"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-400">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field pl-10"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
          {loading ? "Memverifikasi..." : "Masuk"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {googleEnabled && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
            <div className="h-px flex-1 bg-white/10" />
            <span>atau</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: callbackUrl || "/profile" })}
            className="btn-secondary w-full"
          >
            Masuk dengan Google
          </button>
        </>
      )}

      {/* Quick demo helper */}
      <div className="mt-6 rounded-xl border border-white/10 bg-obsidian-950/70 p-3.5">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
          <Sparkles className="h-3.5 w-3.5" />
          Akun Demo (Seed)
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setEmail("gamer@myps.id");
              setPassword("user1234");
            }}
            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-left text-[11px] text-slate-300 hover:bg-white/10"
          >
            <span className="block font-semibold text-white">User Demo</span>
            gamer@myps.id
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail("admin@myps.id");
              setPassword("admin123");
            }}
            className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-2.5 py-1.5 text-left text-[11px] text-amber-200 hover:bg-amber-500/20"
          >
            <span className="block font-semibold text-amber-300">Admin Demo</span>
            admin@myps.id
          </button>
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-slate-400">
        Belum punya akun?{" "}
        <Link href="/register" className="font-semibold text-cyan-400 hover:text-cyan-300">
          Daftar sekarang
        </Link>
      </p>
    </div>
  );
}
