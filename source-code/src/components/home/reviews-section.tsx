"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Star, MessageSquarePlus, X, CheckCircle2 } from "lucide-react";
import { cn, formatDateID } from "@/lib/utils";

export interface PublicReview {
  id: number;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
  console?: { id: number; name: string; series: string } | null;
}

interface ReviewSummary {
  total: number;
  average: number;
  distribution: { rating: number; count: number; percent: number }[];
}

export function ReviewsSection({
  initialReviews,
  initialSummary,
  consoles,
}: {
  initialReviews: PublicReview[];
  initialSummary: ReviewSummary;
  consoles: { id: number; name: string }[];
}) {
  const { data: session } = useSession();
  const [reviews, setReviews] = useState<PublicReview[]>(initialReviews);
  const [summary, setSummary] = useState<ReviewSummary>(initialSummary);
  const [modalOpen, setModalOpen] = useState(false);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [authorName, setAuthorName] = useState("");
  const [consoleId, setConsoleId] = useState<string>("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim() || session?.user?.name || "",
          consoleId: consoleId ? Number(consoleId) : null,
          rating,
          comment,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Gagal mengirim ulasan.");
        return;
      }

      // Refresh full review summary from API
      const listRes = await fetch("/api/reviews");
      if (listRes.ok) {
        const refreshed = await listRes.json();
        setReviews(refreshed.data);
        setSummary(refreshed.summary);
      }

      setSuccess(true);
      setComment("");
      setTimeout(() => {
        setModalOpen(false);
        setSuccess(false);
      }, 1200);
    } catch {
      setError("Terjadi kesalahan jaringan. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-card p-6 sm:p-10">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Summary Column */}
            <div className="space-y-5 lg:col-span-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                  Ulasan Pelanggan
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                  Beri Rating untuk MyPS
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Pengalaman nyata dari para gamer yang telah menyewa konsol di MyPS.
                </p>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-obsidian-950/70 p-5">
                <div className="text-center">
                  <p className="font-mono text-4xl font-extrabold text-white">
                    {summary.average > 0 ? summary.average.toFixed(1) : "5.0"}
                  </p>
                  <div className="mt-1 flex items-center justify-center gap-0.5 text-amber-400">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "h-4 w-4",
                          star <= Math.round(summary.average || 5)
                            ? "fill-amber-400"
                            : "text-slate-600"
                        )}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {summary.total} ulasan
                  </p>
                </div>

                <div className="flex-1 space-y-1.5 border-l border-white/10 pl-4">
                  {summary.distribution.map((row) => (
                    <div key={row.rating} className="flex items-center gap-2 text-xs">
                      <span className="w-3 font-mono text-slate-300">{row.rating}</span>
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500"
                          style={{ width: `${row.percent}%` }}
                        />
                      </div>
                      <span className="w-8 text-right font-mono text-slate-400">
                        {row.percent}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAuthorName(session?.user?.name || "");
                  setModalOpen(true);
                }}
                className="btn-primary w-full sm:w-auto"
              >
                <MessageSquarePlus className="h-4 w-4" />
                Tulis Ulasan Kamu
              </button>
            </div>

            {/* Review Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {reviews.slice(0, 4).map((rev) => (
                <article
                  key={rev.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-obsidian-950/60 p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={cn(
                              "h-3.5 w-3.5",
                              star <= rev.rating
                                ? "fill-amber-400"
                                : "text-slate-700"
                            )}
                          />
                        ))}
                      </div>
                      {rev.console && (
                        <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
                          {rev.console.series}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600 text-[11px] font-bold uppercase text-white">
                        {rev.authorName.slice(0, 2)}
                      </span>
                      <span className="text-xs font-semibold text-white">
                        {rev.authorName}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      {formatDateID(rev.createdAt)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Write Review Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="glass-card w-full max-w-md p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Tulis Ulasan</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg bg-white/5 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {success ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                <p className="mt-3 text-base font-semibold text-white">
                  Terima kasih atas ulasan Anda!
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-400">
                    Rating Kamu
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 transition hover:scale-110"
                      >
                        <Star
                          className={cn(
                            "h-7 w-7",
                            star <= (hoverRating || rating)
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-600"
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-400">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Contoh: Bagas Pratama"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-400">
                    Unit yang Disewa (Opsional)
                  </label>
                  <select
                    value={consoleId}
                    onChange={(e) => setConsoleId(e.target.value)}
                    className="input-field"
                  >
                    <option value="" className="bg-obsidian-900">
                      Umum / Layanan MyPS
                    </option>
                    {consoles.map((c) => (
                      <option key={c.id} value={c.id} className="bg-obsidian-900">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-400">
                    Pengalaman Kamu
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={8}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Ceritakan kondisi konsol, kecepatan antar, atau pelayanan kami..."
                    className="input-field"
                  />
                </div>

                {error && (
                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                    {error}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="btn-secondary"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary"
                  >
                    {submitting ? "Mengirim..." : "Kirim Ulasan"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
