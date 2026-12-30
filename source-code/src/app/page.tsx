import Link from "next/link";
import { ArrowRight } from "lucide-react";
import db from "@/lib/db";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { HeroSection } from "@/components/home/hero-section";
import { ConsoleShowcase } from "@/components/home/console-showcase";
import { PromoBanner } from "@/components/home/promo-banner";
import { WhyMyPS } from "@/components/home/why-myps";
import { ReviewsSection } from "@/components/home/reviews-section";
import { FaqSection } from "@/components/home/faq-section";

export const dynamic = "force-dynamic";

async function loadLandingData() {
  try {
    const now = new Date();
    const [consoles, promos, reviews] = await Promise.all([
      db.console.findMany({
        where: { isActive: true },
        orderBy: [{ featured: "desc" }, { stock: "desc" }, { pricePerDay: "asc" }],
      }),
      db.promoCode.findMany({
        where: {
          isActive: true,
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      db.review.findMany({
        orderBy: { createdAt: "desc" },
        take: 20,
        include: {
          console: { select: { id: true, name: true, series: true } },
        },
      }),
    ]);

    const total = reviews.length;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const average = total > 0 ? Number((sum / total).toFixed(1)) : 0;
    const distribution = [5, 4, 3, 2, 1].map((star) => {
      const count = reviews.filter((r) => r.rating === star).length;
      const percent = total > 0 ? Math.round((count / total) * 100) : 0;
      return { rating: star, count, percent };
    });

    return {
      consoles,
      promos,
      reviews: reviews.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      })),
      summary: { total, average, distribution },
    };
  } catch (error) {
    console.warn("Landing page fallback (database unavailable):", error);
    return {
      consoles: [],
      promos: [],
      reviews: [],
      summary: {
        total: 0,
        average: 0,
        distribution: [5, 4, 3, 2, 1].map((rating) => ({
          rating,
          count: 0,
          percent: 0,
        })),
      },
    };
  }
}

export default async function HomePage() {
  const { consoles, promos, reviews, summary } = await loadLandingData();

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <HeroSection
          consoles={consoles.map((c) => ({
            id: c.id,
            slug: c.slug,
            name: c.name,
            platform: c.platform,
            series: c.series,
            pricePerDay: c.pricePerDay,
            stock: c.stock,
          }))}
        />

        {/* Catalog Preview */}
        <section className="py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
                  Katalog Konsol
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                  Pilih Konsol Favoritmu
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Stok diperbarui secara real-time langsung dari gudang MyPS.
                </p>
              </div>
              <Link
                href="/catalog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Lihat Semua Unit
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <ConsoleShowcase consoles={consoles} limit={6} />
          </div>
        </section>

        <PromoBanner promos={promos} />
        <WhyMyPS />
        <ReviewsSection
          initialReviews={reviews}
          initialSummary={summary}
          consoles={consoles.map((c) => ({ id: c.id, name: c.name }))}
        />
        <FaqSection />
      </main>
      <Footer />
    </>
  );
}
