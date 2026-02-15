import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session?.user?.email) {
    return NextResponse.json({ inWishlist: false });
  }

  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");

  if (!productId) {
    return NextResponse.json({ error: "productId required" }, { status: 400 });
  }

  const customer = await prisma.customer.findUnique({
    where: { email: session.user.email },
    select: { id: true, wishlist: { select: { id: true } } },
  });

  if (!customer?.wishlist) {
    return NextResponse.json({ inWishlist: false });
  }

  // Look up product by slug (mock IDs = slugs) or by direct ID
  const product = await prisma.product.findFirst({
    where: { OR: [{ slug: productId }, { id: productId }] },
    select: { id: true },
  });

  if (!product) {
    return NextResponse.json({ inWishlist: false });
  }

  const item = await prisma.wishlistItem.findUnique({
    where: {
      wishlistId_productId: {
        wishlistId: customer.wishlist.id,
        productId: product.id,
      },
    },
  });

  return NextResponse.json({ inWishlist: !!item });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { productId } = body;

  if (!productId) {
    return NextResponse.json({ error: "productId required" }, { status: 400 });
  }

  const customer = await prisma.customer.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });

  if (!customer) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  }

  // Look up product by slug or direct ID
  const product = await prisma.product.findFirst({
    where: { OR: [{ slug: productId }, { id: productId }] },
    select: { id: true },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  // Upsert wishlist (create if doesn't exist)
  const wishlist = await prisma.wishlist.upsert({
    where: { customerId: customer.id },
    create: { customerId: customer.id },
    update: {},
    select: { id: true },
  });

  // Add item (ignore if already exists)
  await prisma.wishlistItem.upsert({
    where: {
      wishlistId_productId: {
        wishlistId: wishlist.id,
        productId: product.id,
      },
    },
    create: {
      wishlistId: wishlist.id,
      productId: product.id,
    },
    update: {},
  });

  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const session = await getServerSession();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");

  if (!productId) {
    return NextResponse.json({ error: "productId required" }, { status: 400 });
  }

  const customer = await prisma.customer.findUnique({
    where: { email: session.user.email },
    select: { id: true, wishlist: { select: { id: true } } },
  });

  if (!customer?.wishlist) {
    return NextResponse.json({ success: true });
  }

  // Look up product by slug or direct ID
  const product = await prisma.product.findFirst({
    where: { OR: [{ slug: productId }, { id: productId }] },
    select: { id: true },
  });

  if (!product) {
    return NextResponse.json({ success: true });
  }

  await prisma.wishlistItem.deleteMany({
    where: {
      wishlistId: customer.wishlist.id,
      productId: product.id,
    },
  });

  return NextResponse.json({ success: true });
}
