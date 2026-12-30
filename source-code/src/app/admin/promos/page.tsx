"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, X, Ticket, AlertCircle } from "lucide-react";
import type { DiscountType } from "@prisma/client";
import { formatRupiah } from "@/lib/utils";

interface PromoRow {
  id: number;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minOrder: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: string | null;
}

export default function AdminPromosPage() {
  const [promos, setPromos] = useState<PromoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("PERCENT");
  const [discountValue, setDiscountValue] = useState(10);
  const [minOrder, setMinOrder] = useState(100000);
  const [maxDiscount, setMaxDiscount] = useState("50000");
  const [usageLimit, setUsageLimit] = useState("100");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadPromos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/promos?scope=admin");
      const json = await res.json();
      if (res.ok) setPromos(json.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPromos();
  }, [loadPromos]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/promos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.toUpperCase(),
          description,
          discountType,
          discountValue: Number(discountValue),
          minOrder: Number(minOrder),
          maxDiscount: maxDiscount ? Number(maxDiscount) : null,
          usageLimit: usageLimit ? Number(usageLimit) : null,
          isActive: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Gagal membuat kode promo.");
        return;
      }
      setModalOpen(false);
      setCode("");
      setDescription("");
      await loadPromos();
    } catch {
      setError("Kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (promo: PromoRow) => {
    const res = await fetch(`/api/promos/${promo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !promo.isActive }),
    });
    if (res.ok) {
      setPromos((prev) =>
        prev.map((p) => (p.id === promo.id ? { ...p, isActive: !p.isActive } : p))
      );
    }
  };

  const handleDelete = async (promo: PromoRow) => {
    if (!confirm(`Hapus kode promo ${promo.code}?`)) return;
    const res = await fetch(`/api/promos/${promo.id}`, { method: "DELETE" });
    if (res.ok) await loadPromos();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Manajemen Kode Promo</h1>
          <p className="text-xs text-slate-400">
            Atur voucher diskon persentase atau nominal tetap untuk kampanye rental
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError("");
            setModalOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" />
          Buat Promo Baru
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="glass-card col-span-full py-10 text-center text-slate-400">
            Memuat daftar promo...
          </div>
        ) : promos.length === 0 ? (
          <div className="glass-card col-span-full py-10 text-center text-slate-400">
            Belum ada kode promo.
          </div>
        ) : (
          promos.map((promo) => (
            <div key={promo.id} className="glass-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-amber-400" />
                    <span className="font-mono text-base font-extrabold text-white">
                      {promo.code}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void toggleActive(promo)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      promo.isActive
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-slate-500/20 text-slate-400"
                    }`}
                  >
                    {promo.isActive ? "Aktif" : "Nonaktif"}
                  </button>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {promo.description}
                </p>

                <div className="mt-3 space-y-1 rounded-xl bg-obsidian-950/70 p-3 text-xs text-slate-400">
                  <p>
                    Diskon:{" "}
                    <strong className="text-amber-300">
                      {promo.discountType === "PERCENT"
                        ? `${promo.discountValue}%`
                        : formatRupiah(promo.discountValue)}
                    </strong>
                    {promo.maxDiscount
                      ? ` (maks. ${formatRupiah(promo.maxDiscount)})`
                      : ""}
                  </p>
                  <p>Min. Order: {formatRupiah(promo.minOrder)}</p>
                  <p>
                    Pemakaian: {promo.usedCount} /{" "}
                    {promo.usageLimit ?? "∞"}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex justify-end border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={() => void handleDelete(promo)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="glass-card w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white">Buat Kode Promo</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg bg-white/5 p-1.5 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Kode Promo *</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="LIBURAN20"
                  className="input-field font-mono uppercase"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Deskripsi *</label>
                <input
                  type="text"
                  required
                  minLength={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Diskon 20% khusus akhir pekan"
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Tipe Diskon</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as DiscountType)}
                    className="input-field"
                  >
                    <option value="PERCENT" className="bg-obsidian-900">Persentase (%)</option>
                    <option value="FIXED" className="bg-obsidian-900">Nominal (Rp)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Nilai Diskon *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                    className="input-field font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Min. Order</label>
                  <input
                    type="number"
                    min={0}
                    value={minOrder}
                    onChange={(e) => setMinOrder(Number(e.target.value))}
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Maks. Diskon</label>
                  <input
                    type="number"
                    min={0}
                    value={maxDiscount}
                    onChange={(e) => setMaxDiscount(e.target.value)}
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Kuota</label>
                  <input
                    type="number"
                    min={1}
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(e.target.value)}
                    className="input-field font-mono"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  Batal
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? "Menyimpan..." : "Simpan Promo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
