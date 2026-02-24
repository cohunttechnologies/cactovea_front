import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/db";

// POST: Customer submits a return or exchange request
export async function POST(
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

  const { id: orderId } = await params;
  const body = await request.json();

  const {
    type,           // "RETURN" | "EXCHANGE"
    reason,         // defective | damaged | wrong_item | not_as_described | size_issue | other
    description,
    items,          // [{ orderItemId, quantity, reason? }]
    // Exchange only
    exchangeProductId,
    exchangeVariantId,
    // Return refund (only for online paid)
    bankAccountName,
    bankAccountNumber,
    bankIfscCode,
    bankName,
  } = body;

  // Validate type
  if (!["RETURN", "EXCHANGE"].includes(type)) {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }
  if (!reason) {
    return NextResponse.json({ error: "Reason is required" }, { status: 400 });
  }
  if (!items || items.length === 0) {
    return NextResponse.json({ error: "Select at least one item" }, { status: 400 });
  }

  // Fetch the order
  const order = await prisma.order.findFirst({
    where: { id: orderId, customerId: customer.id },
    select: {
      id: true,
      status: true,
      paymentMethod: true,
      paymentId: true,
      total: true,
      createdAt: true,
      items: {
        select: {
          id: true,
          quantity: true,
          price: true,
          product: { select: { hasReturnPolicy: true, returnPeriod: true } },
        },
      },
      returnRequests: { select: { id: true, status: true } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Order must be delivered
  if (order.status !== "DELIVERED") {
    return NextResponse.json(
      { error: "Return/exchange is only available for delivered orders" },
      { status: 400 }
    );
  }

  // Check if an active return request already exists
  const activeReturn = order.returnRequests.find(
    (r) => !["CLOSED", "REFUNDED", "COMPLETED"].includes(r.status)
  );
  if (activeReturn) {
    return NextResponse.json(
      { error: "A return/exchange request is already active for this order" },
      { status: 400 }
    );
  }

  // Validate return period for each item
  for (const reqItem of items) {
    const orderItem = order.items.find((i) => i.id === reqItem.orderItemId);
    if (!orderItem) {
      return NextResponse.json({ error: "Invalid order item" }, { status: 400 });
    }
    if (!orderItem.product.hasReturnPolicy) {
      return NextResponse.json(
        { error: "One or more items are not eligible for return/exchange" },
        { status: 400 }
      );
    }
    if (orderItem.product.returnPeriod) {
      const deliveryDate = new Date(order.createdAt); // approximation
      const deadlineDays = orderItem.product.returnPeriod;
      const daysSince = Math.floor(
        (Date.now() - deliveryDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (daysSince > deadlineDays) {
        return NextResponse.json(
          { error: `Return period of ${deadlineDays} days has expired` },
          { status: 400 }
        );
      }
    }
    if (reqItem.quantity <= 0 || reqItem.quantity > orderItem.quantity) {
      return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
    }
  }

  // Exchange: exchangeProductId required
  if (type === "EXCHANGE" && !exchangeProductId) {
    return NextResponse.json(
      { error: "Please select the product you want in exchange" },
      { status: 400 }
    );
  }

  const isOnlinePaid = order.paymentMethod === "ONLINE" && !!order.paymentId;

  // Determine refund method for RETURN requests
  let refundMethod: string | null = null;
  let refundBankDetails: {
    bankAccountName?: string;
    bankAccountNumber?: string;
    bankIfscCode?: string;
    bankName?: string;
  } = {};

  if (type === "RETURN") {
    if (isOnlinePaid) {
      // Online paid → refund to original method, no bank details needed
      refundMethod = "ORIGINAL";
    } else {
      // COD → bank transfer, bank details required
      if (!bankAccountName || !bankAccountNumber || !bankIfscCode || !bankName) {
        return NextResponse.json(
          { error: "Bank details are required for COD order refund" },
          { status: 400 }
        );
      }
      refundMethod = "BANK_TRANSFER";
      refundBankDetails = { bankAccountName, bankAccountNumber, bankIfscCode, bankName };
    }
  }

  // Calculate refund amount (sum of returned items)
  const refundAmount = items.reduce((sum: number, reqItem: { orderItemId: string; quantity: number }) => {
    const orderItem = order.items.find((i) => i.id === reqItem.orderItemId);
    return sum + (orderItem ? Number(orderItem.price) * reqItem.quantity : 0);
  }, 0);

  // Create ReturnRequest
  const returnRequest = await prisma.returnRequest.create({
    data: {
      orderId,
      customerId: customer.id,
      type,
      status: "OPEN",
      reason,
      description: description || null,
      exchangeProductId: type === "EXCHANGE" ? exchangeProductId : null,
      exchangeVariantId: type === "EXCHANGE" ? (exchangeVariantId || null) : null,
      refundMethod: type === "RETURN" ? refundMethod : null,
      refundAmount: type === "RETURN" ? refundAmount : null,
      refundStatus: type === "RETURN" ? "PENDING" : null,
      ...refundBankDetails,
      items: {
        create: items.map((i: { orderItemId: string; quantity: number; reason?: string }) => ({
          orderItemId: i.orderItemId,
          quantity: i.quantity,
          reason: i.reason || null,
        })),
      },
      statusHistory: {
        create: { status: "OPEN" },
      },
    },
  });

  return NextResponse.json({ success: true, returnRequestId: returnRequest.id });
}

// PATCH: Customer cancels their own return/exchange request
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

  const { id: orderId } = await params;
  const { returnRequestId } = await request.json();

  if (!returnRequestId) {
    return NextResponse.json({ error: "Return request ID required" }, { status: 400 });
  }

  // Verify the return request belongs to this customer's order
  const returnReq = await prisma.returnRequest.findFirst({
    where: { id: returnRequestId, customerId: customer.id, orderId },
    select: { id: true, status: true },
  });

  if (!returnReq) {
    return NextResponse.json({ error: "Return request not found" }, { status: 404 });
  }

  // Only allow cancellation while OPEN or PICKUP_SCHEDULED
  if (!["OPEN", "PICKUP_SCHEDULED"].includes(returnReq.status)) {
    return NextResponse.json(
      { error: "This request can no longer be cancelled" },
      { status: 400 }
    );
  }

  await prisma.$transaction([
    prisma.returnRequest.update({
      where: { id: returnRequestId },
      data: { status: "CLOSED", adminNote: "Cancelled by customer" },
    }),
    prisma.returnStatusHistory.create({
      data: { returnRequestId, status: "CLOSED", note: "Cancelled by customer" },
    }),
  ]);

  return NextResponse.json({ success: true });
}
