import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import SearchFilterBar from "@/components/SearchFilterBar";

export const dynamic = "force-dynamic";

function average(nums: number[]) {
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: { q?: string; category?: string };
}) {
  const q = searchParams.q?.trim();
  const category = searchParams.category?.trim();

  const [rawProducts, categoryRows] = await Promise.all([
    prisma.product.findMany({
      where: {
        ...(category ? { category } : {}),
        ...(q ? { name: { contains: q } } : {}),
      },
      orderBy: { frameNo: "asc" },
      include: { reviews: { select: { rating: true } } },
    }),
    prisma.product.findMany({
      distinct: ["category"],
      select: { category: true },
      orderBy: { category: "asc" },
    }),
  ]);

  const categories = categoryRows.map((c) => c.category);

  const products = rawProducts.map(({ reviews, ...rest }) => ({
    ...rest,
    avgRating: average(reviews.map((r) => r.rating)),
    reviewCount: reviews.length,
  }));

  return (
    <div>
      <section className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="font-mono text-xs text-safelight tracking-widest mb-4">
              ROLL 001 — DEVELOPED IN-HOUSE
            </p>
            <h1 className="font-display text-4xl md:text-5xl leading-tight mb-6">
              Gear for people who still shoot on film.
            </h1>
            <p className="text-muted max-w-md">
              Mechanical cameras, hand-loaded stock, and everything you need
              for the darkroom. Every frame below is real inventory — pick one
              to develop.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-1 sprocket-edge p-1 bg-surface2 border border-border">
            {products.slice(0, 6).map((p) => (
              <div key={p.id} className="aspect-square bg-surface flex items-center justify-center">
                <span className="font-mono text-[10px] text-muted">
                  {String(p.frameNo).padStart(2, "0")}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="text-2xl">The Catalog</h2>
          <span className="font-mono text-xs text-muted">{products.length} FRAMES SHOT</span>
        </div>
        <SearchFilterBar categories={categories} activeCategory={category} q={q} />

        {products.length === 0 ? (
          <p className="font-mono text-sm text-muted py-16 text-center">
            No frames match that search.
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
