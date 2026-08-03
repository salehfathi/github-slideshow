"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/CartContext";

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalPrice } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <p className="font-mono text-sm text-muted mb-4">NO FRAMES LOADED</p>
        <h1 className="font-display text-2xl mb-8">Your cart is empty.</h1>
        <Link
          href="/"
          className="inline-block font-mono text-sm px-6 py-3 border border-border hover:border-safelight hover:text-safelight transition-colors"
        >
          BACK TO THE CATALOG
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="font-display text-3xl mb-8">Your Cart</h1>

      <div className="flex flex-col divide-y divide-border border-y border-border">
        {items.map((item) => (
          <div key={item.productId} className="flex items-center gap-4 py-4">
            <div className="relative w-20 h-20 flex-shrink-0 border border-border">
              <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
            </div>
            <div className="flex-1">
              <p className="font-display text-lg">{item.name}</p>
              <p className="font-mono text-sm text-safelight">${item.price.toFixed(2)}</p>
            </div>
            <div className="flex items-center border border-border font-mono text-sm">
              <button
                className="px-2.5 py-1 hover:text-safelight"
                onClick={() => updateQuantity(item.productId, item.quantity - 1)}
              >
                −
              </button>
              <span className="px-3">{item.quantity}</span>
              <button
                className="px-2.5 py-1 hover:text-safelight"
                onClick={() => updateQuantity(item.productId, item.quantity + 1)}
              >
                +
              </button>
            </div>
            <button
              onClick={() => removeItem(item.productId)}
              className="font-mono text-xs text-muted hover:text-filmred transition-colors"
            >
              REMOVE
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between mt-8">
        <span className="font-mono text-sm text-muted">SUBTOTAL</span>
        <span className="font-mono text-xl text-safelight">${totalPrice.toFixed(2)}</span>
      </div>

      <Link
        href="/checkout"
        className="mt-6 block text-center font-mono text-sm px-6 py-3 bg-safelight text-darkroom hover:bg-ink transition-colors"
      >
        PROCEED TO CHECKOUT
      </Link>
    </div>
  );
}
