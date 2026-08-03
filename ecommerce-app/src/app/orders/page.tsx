import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-2xl mb-4">Log in to see your orders.</h1>
        <Link
          href="/login?callbackUrl=/orders"
          className="inline-block font-mono text-sm px-6 py-3 bg-safelight text-darkroom hover:bg-ink transition-colors"
        >
          LOG IN
        </Link>
      </div>
    );
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });

  if (orders.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <p className="font-mono text-sm text-muted mb-4">NOTHING DEVELOPED YET</p>
        <h1 className="font-display text-2xl mb-8">You haven&apos;t placed an order.</h1>
        <Link
          href="/"
          className="inline-block font-mono text-sm px-6 py-3 border border-border hover:border-safelight hover:text-safelight transition-colors"
        >
          BROWSE THE CATALOG
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="font-display text-3xl mb-8">Order History</h1>

      <div className="flex flex-col gap-6">
        {orders.map((order) => (
          <div key={order.id} className="border border-border p-5">
            <div className="flex items-center justify-between mb-4 font-mono text-xs text-muted">
              <span>ORDER #{order.id.slice(-8).toUpperCase()}</span>
              <span>{new Date(order.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex flex-col divide-y divide-border">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between py-2 font-mono text-sm">
                  <span>
                    {item.product.name} <span className="text-muted">× {item.quantity}</span>
                  </span>
                  <span className="text-safelight">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-3 pt-3 border-t border-border font-mono text-sm">
              <span className="text-muted">TOTAL</span>
              <span className="text-safelight">${order.total.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
