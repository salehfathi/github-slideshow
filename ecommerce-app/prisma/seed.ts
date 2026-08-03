import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const products = [
  {
    frameNo: 1,
    name: "Meridian TL-2 SLR",
    description:
      "A fully mechanical 35mm SLR with a bright viewfinder and a 50mm f/1.8 lens. No batteries required to shoot, only for the light meter.",
    price: 249,
    category: "Cameras",
    imageUrl: "https://picsum.photos/seed/tl2/800/800",
    stock: 12,
  },
  {
    frameNo: 2,
    name: "Aperture Compact 35",
    description:
      "Pocketable point-and-shoot with a fixed 38mm lens. Loads in seconds, ready before the moment passes.",
    price: 129,
    category: "Cameras",
    imageUrl: "https://picsum.photos/seed/compact35/800/800",
    stock: 20,
  },
  {
    frameNo: 3,
    name: "Contact Sheet 6x7 Medium Format",
    description:
      "Big negatives, bigger detail. A waist-level finder and a leaf shutter built for landscapes and portraits alike.",
    price: 610,
    category: "Cameras",
    imageUrl: "https://picsum.photos/seed/6x7/800/800",
    stock: 6,
  },
  {
    frameNo: 4,
    name: "Iso 400 Colour Film (5-pack)",
    description:
      "A dependable everyday colour negative stock. Fine grain, forgiving exposure latitude, five rolls to a box.",
    price: 42,
    category: "Film",
    imageUrl: "https://picsum.photos/seed/iso400/800/800",
    stock: 80,
  },
  {
    frameNo: 5,
    name: "Iso 3200 Push Film (3-pack)",
    description:
      "Fast black-and-white stock built for low light. Push-processes cleanly to 6400 with heavy, character-filled grain.",
    price: 33,
    category: "Film",
    imageUrl: "https://picsum.photos/seed/iso3200/800/800",
    stock: 55,
  },
  {
    frameNo: 6,
    name: "Darkroom Starter Kit",
    description:
      "Developer, stop bath, fixer, a changing bag and a reel tank. Everything needed to process your first roll at home.",
    price: 88,
    category: "Darkroom",
    imageUrl: "https://picsum.photos/seed/darkroom/800/800",
    stock: 15,
  },
  {
    frameNo: 7,
    name: "Loupe & Light Table",
    description:
      "A 4x loupe and an LED light table for editing contact sheets the old way, one frame at a time.",
    price: 54,
    category: "Darkroom",
    imageUrl: "https://picsum.photos/seed/loupe/800/800",
    stock: 25,
  },
  {
    frameNo: 8,
    name: "Leather Half-Case",
    description:
      "Hand-stitched leather half-case with a quick-release tripod plate. Shaped for the TL-2 and compatible SLRs.",
    price: 76,
    category: "Accessories",
    imageUrl: "https://picsum.photos/seed/halfcase/800/800",
    stock: 30,
  },
  {
    frameNo: 9,
    name: "Selenium Handheld Light Meter",
    description:
      "No battery, no drift. A selenium-cell meter that has read light accurately for sixty years and counting.",
    price: 95,
    category: "Accessories",
    imageUrl: "https://picsum.photos/seed/meter/800/800",
    stock: 18,
  },
];

const demoReviews = [
  { frameNo: 1, rating: 5, comment: "Rock solid. Meter is dead-on and the shutter sounds incredible." },
  { frameNo: 2, rating: 4, comment: "Perfect for tossing in a bag. Wish the lens was a touch faster." },
  { frameNo: 4, rating: 5, comment: "My go-to stock for everyday shooting. Never disappoints." },
  { frameNo: 6, rating: 4, comment: "Great starter kit — the changing bag is a bit small for two hands." },
];

async function main() {
  const productIdsByFrameNo = new Map<number, string>();

  for (const p of products) {
    const product = await prisma.product.upsert({
      where: { frameNo: p.frameNo },
      update: p,
      create: p,
    });
    productIdsByFrameNo.set(p.frameNo, product.id);
  }
  console.log(`Seeded ${products.length} products.`);

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@aperture.co" },
    update: { password: await bcrypt.hash("demo1234", 10), name: "Demo Shopper" },
    create: {
      email: "demo@aperture.co",
      password: await bcrypt.hash("demo1234", 10),
      name: "Demo Shopper",
    },
  });
  console.log("Seeded demo login: demo@aperture.co / demo1234");

  for (const r of demoReviews) {
    const productId = productIdsByFrameNo.get(r.frameNo);
    if (!productId) continue;
    await prisma.review.upsert({
      where: { userId_productId: { userId: demoUser.id, productId } },
      update: { rating: r.rating, comment: r.comment },
      create: { userId: demoUser.id, productId, rating: r.rating, comment: r.comment },
    });
  }
  console.log(`Seeded ${demoReviews.length} sample reviews.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
