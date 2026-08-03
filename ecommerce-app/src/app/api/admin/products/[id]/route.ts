import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "You must be logged in to manage products." }, { status: 401 });
  }

  try {
    await prisma.product.delete({ where: { id: params.id } });
  } catch {
    return NextResponse.json(
      { error: "Couldn't delete this product — it may already have orders tied to it." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
