import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await prisma.product.findMany({ orderBy: { frameNo: "asc" } });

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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
