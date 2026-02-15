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
      paymentMethod: true,
      paymentId: true,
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
      returnRequests: {
        select: {
          id: true,
          type: true,
          status: true,
          reason: true,
          description: true,
          adminNote: true,
          refundAmount: true,
          refundMethod: true,
          refundId: true,
          refundStatus: true,
          bankAccountName: true,
          bankAccountNumber: true,
          bankIfscCode: true,
          bankName: true,
          pickupDate: true,
          pickupAwb: true,
          receivedDate: true,
          exchangeProductId: true,
          exchangeProduct: {
            select: { id: true, name: true, slug: true, images: { take: 1, select: { url: true } } },
          },
          exchangeVariantId: true,
          exchangeVariant: {
            select: { id: true, colorName: true, colorCode: true },
          },
          exchangeShipmentId: true,
          priceDifference: true,
          items: {
            select: {
              id: true,
              quantity: true,
              reason: true,
              orderItem: {
                select: {
                  id: true,
                  product: { select: { name: true, images: { take: 1, select: { url: true } } } },
                  variant: { select: { colorName: true } },
                },
              },
            },
          },
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: "desc" as const },
      },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Fetch shipping address separately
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

// PATCH: Customer cancel order OR submit bank details for return
export async function PATCH(
  request: Request,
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
  const body = await request.json();
  const { action } = body;

  // Action: cancel order
  if (action === "cancel") {
    const order = await prisma.order.findFirst({
      where: { id, customerId: customer.id },
      select: { id: true, status: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Customer can only cancel PENDING or CONFIRMED orders
    if (!["PENDING", "CONFIRMED"].includes(order.status)) {
      return NextResponse.json(
        { error: "Order cannot be cancelled at this stage" },
        { status: 400 }
      );
    }

    await prisma.order.update({
      where: { id },
      data: { status: "CANCELLED" },
    });

    return NextResponse.json({ success: true, status: "CANCELLED" });
  }

  // Action: submit bank details for COD return refund
  if (action === "submit_bank_details") {
    const { returnRequestId, bankAccountName, bankAccountNumber, bankIfscCode, bankName } = body;

    if (!returnRequestId || !bankAccountName || !bankAccountNumber || !bankIfscCode || !bankName) {
      return NextResponse.json({ error: "All bank details are required" }, { status: 400 });
    }

    // Verify the return request belongs to this customer's order
    const returnRequest = await prisma.returnRequest.findFirst({
      where: {
        id: returnRequestId,
        customerId: customer.id,
        order: { id },
        refundMethod: "BANK_TRANSFER",
      },
    });

    if (!returnRequest) {
      return NextResponse.json({ error: "Return request not found" }, { status: 404 });
    }

    await prisma.returnRequest.update({
      where: { id: returnRequestId },
      data: {
        bankAccountName,
        bankAccountNumber,
        bankIfscCode,
        bankName,
      },
    });

    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
