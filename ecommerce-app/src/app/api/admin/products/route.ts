import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "You must be logged in to manage products." }, { status: 401 });
  }

  const body = (await req.json()) as {
    name: string;
    description: string;
    price: number;
    category: string;
    imageUrl?: string;
    stock: number;
  };

  if (
    !body.name ||
    !body.description ||
    !body.category ||
    !Number.isFinite(body.price) ||
    body.price <= 0
  ) {
    return NextResponse.json(
      { error: "Name, description, category and a positive price are required." },
      { status: 400 }
    );
  }

  const maxFrame = await prisma.product.aggregate({ _max: { frameNo: true } });
  const frameNo = (maxFrame._max.frameNo ?? 0) + 1;

  const product = await prisma.product.create({
    data: {
      name: body.name,
      description: body.description,
      price: body.price,
      category: body.category,
      stock: Number.isFinite(body.stock) && body.stock >= 0 ? body.stock : 20,
      frameNo,
      imageUrl: body.imageUrl?.trim() || `https://picsum.photos/seed/frame${frameNo}/800/800`,
    },
  });

  return NextResponse.json(product);
}
