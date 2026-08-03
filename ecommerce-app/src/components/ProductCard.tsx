"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "./CartContext";
import StarRating from "./StarRating";

type Product = {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  category: string;
  frameNo: number;
  avgRating?: number | null;
  reviewCount?: number;
};

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();

  return (
    <div className="group flex flex-col bg-surface border border-border overflow-hidden">
      <div className="h-1.5 sprocket-edge bg-surface2" />

      <Link href={`/products/${product.id}`} className="block relative aspect-square overflow-hidden">
        <span className="absolute top-2 left-2 z-10 font-mono text-xs text-safelight bg-darkroom/80 px-2 py-1">
          FRAME {String(product.frameNo).padStart(2, "0")}
        </span>
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
        />
      </Link>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <p className="font-mono text-xs text-muted uppercase tracking-wider">{product.category}</p>
        <Link href={`/products/${product.id}`} className="font-display text-lg leading-snug hover:text-safelight transition-colors">
          {product.name}
        </Link>
        {typeof product.reviewCount === "number" && product.reviewCount > 0 && (
          <div className="flex items-center gap-1.5">
            <StarRating rating={product.avgRating ?? 0} size="text-xs" />
            <span className="font-mono text-[11px] text-muted">({product.reviewCount})</span>
          </div>
        )}
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-mono text-safelight">${product.price.toFixed(2)}</span>
          <button
            onClick={() =>
              addItem({
                productId: product.id,
                name: product.name,
                price: product.price,
                imageUrl: product.imageUrl,
              })
            }
            className="font-mono text-xs border border-border px-3 py-1.5 hover:border-safelight hover:text-safelight transition-colors"
          >
            ADD +
          </button>
        </div>
      </div>

      <div className="h-1.5 sprocket-edge bg-surface2" />
    </div>
  );
}
