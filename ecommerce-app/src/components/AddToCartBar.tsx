"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartContext";

type Product = {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  stock: number;
};

export default function AddToCartBar({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const { addItem } = useCart();
  const router = useRouter();

  function handleAdd() {
    addItem(
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
      },
      quantity
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 font-mono text-sm">
        <span className="text-muted">QTY</span>
        <div className="flex items-center border border-border">
          <button
            className="px-3 py-1.5 hover:text-safelight"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            −
          </button>
          <span className="px-4">{quantity}</span>
          <button
            className="px-3 py-1.5 hover:text-safelight"
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
          >
            +
          </button>
        </div>
        <span className="text-muted">{product.stock} in stock</span>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleAdd}
          className="font-mono text-sm px-6 py-3 bg-safelight text-darkroom hover:bg-ink transition-colors"
        >
          {justAdded ? "ADDED ✓" : "ADD TO CART"}
        </button>
        <button
          onClick={() => {
            handleAdd();
            router.push("/cart");
          }}
          className="font-mono text-sm px-6 py-3 border border-border hover:border-safelight hover:text-safelight transition-colors"
        >
          BUY NOW
        </button>
      </div>
    </div>
  );
}
