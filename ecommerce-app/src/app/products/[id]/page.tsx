import { prisma } from "@/lib/prisma";
import Image from "next/image";
import { notFound } from "next/navigation";
import AddToCartBar from "@/components/AddToCartBar";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({ where: { id: params.id } });
  if (!product) notFound();

  return (
    <div className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-12">
      <div className="relative aspect-square border border-border bg-surface">
        <span className="absolute top-3 left-3 z-10 font-mono text-xs text-safelight bg-darkroom/80 px-2 py-1">
          FRAME {String(product.frameNo).padStart(2, "0")}
        </span>
        <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
      </div>

      <div>
        <p className="font-mono text-xs text-muted uppercase tracking-widest mb-3">
          {product.category}
        </p>
        <h1 className="font-display text-3xl mb-4">{product.name}</h1>
        <p className="font-mono text-2xl text-safelight mb-6">${product.price.toFixed(2)}</p>
        <p className="text-muted leading-relaxed mb-8">{product.description}</p>

        <AddToCartBar product={product} />
      </div>
    </div>
  );
}
