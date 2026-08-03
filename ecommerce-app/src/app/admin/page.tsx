import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminProductForm from "@/components/AdminProductForm";
import DeleteProductButton from "@/components/DeleteProductButton";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-2xl mb-4">Log in to manage the catalog.</h1>
        <Link
          href="/login?callbackUrl=/admin"
          className="inline-block font-mono text-sm px-6 py-3 bg-safelight text-darkroom hover:bg-ink transition-colors"
        >
          LOG IN
        </Link>
      </div>
    );
  }

  const products = await prisma.product.findMany({ orderBy: { frameNo: "asc" } });

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <h1 className="font-display text-3xl mb-2">Manage Catalog</h1>
      <p className="text-muted mb-8 font-mono text-xs">
        Signed in as {session.user.email} — any logged-in account can manage products in this demo.
      </p>

      <div className="mb-12">
        <h2 className="font-display text-xl mb-4">Add a Product</h2>
        <AdminProductForm />
      </div>

      <div>
        <h2 className="font-display text-xl mb-4">Existing Products ({products.length})</h2>
        <div className="flex flex-col divide-y divide-border border-y border-border">
          {products.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-4 py-3 font-mono text-sm">
              <div className="flex-1">
                <span className="text-muted mr-2">#{String(p.frameNo).padStart(2, "0")}</span>
                {p.name}
                <span className="text-muted ml-2">
                  · {p.category} · ${p.price.toFixed(2)} · {p.stock} in stock
                </span>
              </div>
              <DeleteProductButton productId={p.id} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
