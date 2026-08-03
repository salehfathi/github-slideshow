"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCart } from "@/components/CartContext";

export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const { items, totalPrice, clear } = useCart();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  if (status === "loading") {
    return <div className="max-w-2xl mx-auto px-6 py-24 text-center text-muted">Loading…</div>;
  }

  if (status === "unauthenticated") {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-2xl mb-4">Log in to check out.</h1>
        <p className="text-muted mb-8">Your cart will be waiting once you&apos;re signed in.</p>
        <Link
          href="/login?callbackUrl=/checkout"
          className="inline-block font-mono text-sm px-6 py-3 bg-safelight text-darkroom hover:bg-ink transition-colors"
        >
          LOG IN
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-2xl mb-4">Your cart is empty.</h1>
        <Link href="/" className="font-mono text-sm text-safelight hover:text-ink">
          Back to the catalog
        </Link>
      </div>
    );
  }

  async function placeOrder() {
    setPlacing(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Something went wrong placing the order.");
      }
      clear();
      router.push("/orders");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <h1 className="font-display text-3xl mb-2">Checkout</h1>
      <p className="text-muted mb-8">
        Signed in as <span className="text-ink">{session?.user?.email}</span>
      </p>

      <div className="flex flex-col divide-y divide-border border-y border-border mb-8">
        {items.map((item) => (
          <div key={item.productId} className="flex items-center justify-between py-3 font-mono text-sm">
            <span>
              {item.name} <span className="text-muted">× {item.quantity}</span>
            </span>
            <span className="text-safelight">${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between mb-8">
        <span className="font-mono text-sm text-muted">TOTAL</span>
        <span className="font-mono text-2xl text-safelight">${totalPrice.toFixed(2)}</span>
      </div>

      {error && <p className="text-filmred font-mono text-sm mb-4">{error}</p>}

      <button
        onClick={placeOrder}
        disabled={placing}
        className="w-full font-mono text-sm px-6 py-3 bg-safelight text-darkroom hover:bg-ink transition-colors disabled:opacity-50"
      >
        {placing ? "PLACING ORDER…" : "PLACE ORDER"}
      </button>
      <p className="font-mono text-xs text-muted text-center mt-4">
        This is a learning project — no real payment is processed.
      </p>
    </div>
  );
}
