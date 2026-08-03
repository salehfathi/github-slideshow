import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "You must be logged in to leave a review." }, { status: 401 });
  }

  const { productId, rating, comment } = (await req.json()) as {
    productId: string;
    rating: number;
    comment: string;
  };

  if (!productId || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: "A product and a 1-5 star rating are required." },
      { status: 400 }
    );
  }

  const review = await prisma.review.upsert({
    where: { userId_productId: { userId: session.user.id, productId } },
    update: { rating, comment },
    create: { userId: session.user.id, productId, rating, comment },
  });

  return NextResponse.json(review);
}
