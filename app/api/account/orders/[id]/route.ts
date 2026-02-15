import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const customer = await prisma.customer.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });
  if (!customer) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  }

  const { id } = await params;

  const order = await prisma.order.findFirst({
    where: { id, customerId: customer.id },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      subtotal: true,
      total: true,
      couponCode: true,
      couponDiscount: true,
      shippingAddressId: true,
      createdAt: true,
      updatedAt: true,
      items: {
        select: {
          id: true,
          quantity: true,
          price: true,
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              basePrice: true,
              originalPrice: true,
              images: { take: 1, select: { url: true } },
            },
          },
          variant: {
            select: {
              id: true,
              colorName: true,
              colorCode: true,
              price: true,
              originalPrice: true,
              images: { take: 1, select: { url: true } },
            },
          },
        },
      },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Fetch shipping address separately (no relation defined in schema)
  let shippingAddress = null;
  if (order.shippingAddressId) {
    shippingAddress = await prisma.address.findUnique({
      where: { id: order.shippingAddressId },
      select: {
        id: true,
        name: true,
        phone: true,
        line1: true,
        locality: true,
        city: true,
        state: true,
        pincode: true,
        landmark: true,
        type: true,
      },
    });
  }

  return NextResponse.json({ ...order, shippingAddress });
}
