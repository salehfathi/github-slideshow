"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useCart } from "./CartContext";

export default function Navbar() {
  const { data: session, status } = useSession();
  const { totalCount } = useCart();

  return (
    <header className="border-b border-border bg-darkroom/90 backdrop-blur sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="font-display text-xl tracking-wide text-ink">
          APERTURE <span className="text-safelight">&amp; CO.</span>
        </Link>

        <nav className="flex items-center gap-6 font-mono text-sm text-muted">
          <Link href="/" className="hover:text-ink transition-colors">
            SHOP
          </Link>
          <Link href="/cart" className="hover:text-ink transition-colors">
            CART {totalCount > 0 && <span className="text-safelight">({totalCount})</span>}
          </Link>

          {status === "authenticated" ? (
            <>
              <Link href="/orders" className="hover:text-ink transition-colors">
                ORDERS
              </Link>
              <Link href="/admin" className="hover:text-ink transition-colors">
                ADMIN
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="hover:text-filmred transition-colors"
              >
                LOG OUT
              </button>
            </>
          ) : (
            <Link href="/login" className="hover:text-ink transition-colors">
              LOG IN
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
