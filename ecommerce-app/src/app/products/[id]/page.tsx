import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import AddToCartBar from "@/components/AddToCartBar";
import StarRating from "@/components/StarRating";
import ReviewForm from "@/components/ReviewForm";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: { id: string } }) {
  const [product, session] = await Promise.all([
    prisma.product.findUnique({
      where: { id: params.id },
      include: {
        reviews: {
          orderBy: { createdAt: "desc" },
          include: { user: { select: { name: true, email: true } } },
        },
      },
    }),
    getServerSession(authOptions),
  ]);
  if (!product) notFound();

  const avgRating =
    product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
      : null;

  const myReview = session?.user?.id
    ? product.reviews.find((r) => r.userId === session.user.id)
    : undefined;

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <div className="grid md:grid-cols-2 gap-12">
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

          {avgRating !== null && (
            <div className="flex items-center gap-2 mb-4">
              <StarRating rating={avgRating} />
              <span className="font-mono text-xs text-muted">
                {avgRating.toFixed(1)} ({product.reviews.length} review
                {product.reviews.length === 1 ? "" : "s"})
              </span>
            </div>
          )}

          <p className="font-mono text-2xl text-safelight mb-6">${product.price.toFixed(2)}</p>
          <p className="text-muted leading-relaxed mb-8">{product.description}</p>

          <AddToCartBar product={product} />
        </div>
      </div>

      <div className="mt-16 max-w-2xl">
        <h2 className="font-display text-2xl mb-6">Reviews</h2>

        {session?.user?.id ? (
          <div className="mb-8">
            <ReviewForm
              productId={product.id}
              initialRating={myReview?.rating}
              initialComment={myReview?.comment}
            />
          </div>
        ) : (
          <p className="font-mono text-sm text-muted mb-8">
            <Link href={`/login?callbackUrl=/products/${product.id}`} className="text-safelight hover:text-ink">
              Log in
            </Link>{" "}
            to leave a review.
          </p>
        )}

        {product.reviews.length === 0 ? (
          <p className="font-mono text-sm text-muted">No reviews yet — be the first to develop one.</p>
        ) : (
          <div className="flex flex-col divide-y divide-border border-y border-border">
            {product.reviews.map((review) => (
              <div key={review.id} className="py-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-sm">
                    {review.user.name || review.user.email.split("@")[0]}
                  </span>
                  <span className="font-mono text-xs text-muted">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <StarRating rating={review.rating} size="text-xs" />
                {review.comment && (
                  <p className="text-muted text-sm mt-2 leading-relaxed">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
