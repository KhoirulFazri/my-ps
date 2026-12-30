"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  XCircle,
  Save,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

interface ProfileData {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  role: "USER" | "ADMIN";
  provider: string;
}

interface SummaryData {
  completed: number;
  inProgress: number;
  unpaid: number;
  cancelled: number;
  total: number;
}

export function ProfileClient({
  initialUser,
  summary,
}: {
  initialUser: ProfileData;
  summary: SummaryData;
}) {
  const { update } = useSession();
  const [name, setName] = useState(initialUser.name);
  const [phone, setPhone] = useState(initialUser.phone || "");
  const [address, setAddress] = useState(initialUser.address || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          address,
          ...(newPassword
            ? { currentPassword, newPassword }
            : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: json.error || "Gagal menyimpan profil." });
        return;
      }

      await update({ name });
      setCurrentPassword("");
      setNewPassword("");
      setFeedback({ type: "ok", text: "Profil berhasil diperbarui!" });
    } catch {
      setFeedback({ type: "err", text: "Terjadi kesalahan jaringan." });
    } finally {
      setSaving(false);
    }
  };

  const STAT_CARDS = [
    {
      label: "Selesai",
      value: summary.completed,
      icon: CheckCircle2,
      color: "text-emerald-400 bg-emerald-500/15 border-emerald-500/20",
    },
    {
      label: "Diproses / Aktif",
      value: summary.inProgress,
      icon: Clock,
      color: "text-cyan-400 bg-cyan-500/15 border-cyan-500/20",
    },
    {
      label: "Belum Bayar",
      value: summary.unpaid,
      icon: CreditCard,
      color: "text-amber-400 bg-amber-500/15 border-amber-500/20",
    },
    {
      label: "Dibatalkan",
      value: summary.cancelled,
      icon: XCircle,
      color: "text-rose-400 bg-rose-500/15 border-rose-500/20",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Cover + Profile Header (Upgraded Design/Profile.png) */}
      <div className="glass-card overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-blue-600/40 via-violet-600/35 to-cyan-500/30" />
        <div className="flex flex-col justify-between gap-4 px-6 pb-6 sm:flex-row sm:items-end">
          <div className="-mt-10 flex items-end gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-obsidian-900 bg-gradient-to-br from-blue-500 to-violet-600 text-2xl font-extrabold uppercase text-white shadow-xl">
              {name.slice(0, 2)}
            </div>
            <div className="pb-1">
              <h1 className="text-xl font-bold text-white">{name}</h1>
              <p className="text-xs text-slate-400">
                {initialUser.email} {phone ? `• ${phone}` : ""}
              </p>
            </div>
          </div>

          <Link href="/profile/history" className="btn-secondary text-xs">
            Lihat Riwayat ({summary.total})
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Pesanan Saya Summary Tiles */}
      <div className="glass-card p-6">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-300">
          Ringkasan Pesanan Saya
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STAT_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-xl border border-white/10 bg-obsidian-950/70 p-4 text-center"
              >
                <div
                  className={`mx-auto flex h-10 w-10 items-center justify-center rounded-xl border ${card.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-3 font-mono text-2xl font-extrabold text-white">
                  {card.value}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">{card.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Profile Form */}
      <form onSubmit={handleSave} className="glass-card p-6">
        <h2 className="border-b border-white/10 pb-3 text-base font-bold text-white">
          Pengaturan Akun & Keamanan
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Nomor WhatsApp
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Alamat Utama Pengantaran
            </label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Alamat lengkap di Purwokerto..."
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2 border-t border-white/10 pt-4">
            <p className="text-xs font-semibold text-slate-300">
              Ubah Password (Kosongkan jika tidak ingin mengubah)
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Password Saat Ini
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Password Baru (min. 8 karakter)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field"
            />
          </div>
        </div>

        {feedback && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
              feedback.type === "ok"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/30 bg-rose-500/10 text-rose-300"
            }`}
          >
            {feedback.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            {feedback.text}
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
}
