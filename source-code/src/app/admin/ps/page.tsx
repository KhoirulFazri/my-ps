"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Minus,
  Star,
  AlertCircle,
} from "lucide-react";
import type { ConsolePlatform } from "@prisma/client";
import { PlatformBadge } from "@/components/ui/status-badge";
import { PLATFORM_META } from "@/lib/constants";
import { formatRupiah } from "@/lib/utils";

interface ConsoleRow {
  id: number;
  slug: string;
  name: string;
  platform: ConsolePlatform;
  series: string;
  description: string;
  specs: string[];
  includedGames: string[];
  pricePerDay: number;
  stock: number;
  imageUrl: string | null;
  featured: boolean;
  isActive: boolean;
}

const EMPTY_FORM = {
  name: "",
  platform: "PLAYSTATION" as ConsolePlatform,
  series: "",
  description: "",
  specsText: "2x Wireless Controller\nKabel HDMI & Power",
  gamesText: "EA Sports FC 25, GTA V, eFootball 2025",
  pricePerDay: 120000,
  stock: 3,
  featured: false,
  isActive: true,
};

export default function AdminConsolesPage() {
  const [consoles, setConsoles] = useState<ConsoleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState<string>("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ConsoleRow | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadConsoles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        includeInactive: "true",
        limit: "50",
      });
      if (search.trim()) params.set("search", search.trim());
      if (platformFilter !== "ALL") params.set("platform", platformFilter);

      const res = await fetch(`/api/consoles?${params.toString()}`);
      const json = await res.json();
      if (res.ok) setConsoles(json.data || []);
    } finally {
      setLoading(false);
    }
  }, [search, platformFilter]);

  useEffect(() => {
    void loadConsoles();
  }, [loadConsoles]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (item: ConsoleRow) => {
    setEditing(item);
    setForm({
      name: item.name,
      platform: item.platform,
      series: item.series,
      description: item.description,
      specsText: item.specs.join("\n"),
      gamesText: item.includedGames.join(", "),
      pricePerDay: item.pricePerDay,
      stock: item.stock,
      featured: item.featured,
      isActive: item.isActive,
    });
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name: form.name,
      platform: form.platform,
      series: form.series,
      description: form.description,
      specs: form.specsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      includedGames: form.gamesText
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean),
      pricePerDay: Number(form.pricePerDay),
      stock: Number(form.stock),
      featured: form.featured,
      isActive: form.isActive,
    };

    try {
      const url = editing ? `/api/consoles/${editing.id}` : "/api/consoles";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Gagal menyimpan konsol.");
        return;
      }
      setModalOpen(false);
      await loadConsoles();
    } catch {
      setError("Kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  };

  const adjustStock = async (item: ConsoleRow, delta: number) => {
    const nextStock = Math.max(0, item.stock + delta);
    const res = await fetch(`/api/consoles/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: nextStock }),
    });
    if (res.ok) {
      setConsoles((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, stock: nextStock } : c))
      );
    }
  };

  const handleDelete = async (item: ConsoleRow) => {
    if (
      !confirm(
        `Hapus atau arsipkan "${item.name}"? (Jika sudah punya riwayat transaksi, unit akan diarsipkan).`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/consoles/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      await loadConsoles();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Manajemen Konsol & Stok</h1>
          <p className="text-xs text-slate-400">
            Kelola katalog PlayStation, Xbox, Nintendo, harga sewa harian, dan ketersediaan stok
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Tambah Konsol
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama konsol atau seri..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
          className="input-field sm:w-52"
        >
          <option value="ALL" className="bg-obsidian-900">Semua Platform</option>
          {(Object.keys(PLATFORM_META) as ConsolePlatform[]).map((p) => (
            <option key={p} value={p} className="bg-obsidian-900">
              {PLATFORM_META[p].label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden p-4 sm:p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                <th className="pb-3 pr-4">Unit Konsol</th>
                <th className="pb-3 pr-4">Platform</th>
                <th className="pb-3 pr-4 text-right">Harga/Hari</th>
                <th className="pb-3 pr-4 text-center">Stok</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Memuat data konsol...
                  </td>
                </tr>
              ) : consoles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Belum ada konsol ditemukan.
                  </td>
                </tr>
              ) : (
                consoles.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">{item.name}</span>
                        {item.featured && (
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        )}
                      </div>
                      <p className="text-xs text-slate-400">
                        {item.series} • {item.includedGames.length} game
                      </p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <PlatformBadge platform={item.platform} />
                    </td>
                    <td className="py-3.5 pr-4 text-right font-mono font-semibold text-cyan-300">
                      {formatRupiah(item.pricePerDay)}
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void adjustStock(item, -1)}
                          className="rounded-lg border border-white/10 bg-white/5 p-1 text-slate-300 hover:bg-white/15"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span
                          className={`min-w-[2.25rem] text-center font-mono text-sm font-bold ${
                            item.stock <= 2 ? "text-amber-300" : "text-white"
                          }`}
                        >
                          {item.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => void adjustStock(item, 1)}
                          className="rounded-lg border border-white/10 bg-white/5 p-1 text-slate-300 hover:bg-white/15"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.isActive
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-slate-500/20 text-slate-400"
                        }`}
                      >
                        {item.isActive ? "Aktif" : "Arsip"}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/15 hover:text-white"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                          title="Hapus / Arsipkan"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="glass-card max-h-[90vh] w-full max-w-xl overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white">
                {editing ? "Edit Unit Konsol" : "Tambah Unit Konsol Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg bg-white/5 p-1.5 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs text-slate-400">Nama Unit *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Contoh: PlayStation 5 Pro 2TB"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">Platform *</label>
                  <select
                    value={form.platform}
                    onChange={(e) =>
                      setForm({ ...form, platform: e.target.value as ConsolePlatform })
                    }
                    className="input-field"
                  >
                    {(Object.keys(PLATFORM_META) as ConsolePlatform[]).map((p) => (
                      <option key={p} value={p} className="bg-obsidian-900">
                        {PLATFORM_META[p].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">Seri *</label>
                  <input
                    type="text"
                    required
                    value={form.series}
                    onChange={(e) => setForm({ ...form, series: e.target.value })}
                    placeholder="PS5 / PS4 Pro / Xbox Series X"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Harga Sewa per Hari (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min={10000}
                    step={5000}
                    value={form.pricePerDay}
                    onChange={(e) =>
                      setForm({ ...form, pricePerDay: Number(e.target.value) })
                    }
                    className="input-field font-mono"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">Stok *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: Number(e.target.value) })
                    }
                    className="input-field font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs text-slate-400">Deskripsi *</label>
                  <textarea
                    rows={2}
                    required
                    minLength={10}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Spesifikasi (1 per baris)
                  </label>
                  <textarea
                    rows={3}
                    value={form.specsText}
                    onChange={(e) => setForm({ ...form, specsText: e.target.value })}
                    className="input-field text-xs"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Game Terinstall (pisah koma)
                  </label>
                  <textarea
                    rows={3}
                    value={form.gamesText}
                    onChange={(e) => setForm({ ...form, gamesText: e.target.value })}
                    className="input-field text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs text-slate-300">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="rounded border-white/20 bg-obsidian-950"
                  />
                  Tampilkan di Unggulan (Featured)
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="rounded border-white/20 bg-obsidian-950"
                  />
                  Aktif di Katalog
                </label>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  Batal
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Tambah Konsol"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
