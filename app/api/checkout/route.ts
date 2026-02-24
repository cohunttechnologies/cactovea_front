import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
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

  const { addressId, paymentMethod = "COD" } = await request.json();
  if (!addressId) {
    return NextResponse.json({ error: "Please select a shipping address" }, { status: 400 });
  }
  if (!["COD", "ONLINE"].includes(paymentMethod)) {
    return NextResponse.json({ error: "Invalid payment method" }, { status: 400 });
  }

  // Validate address belongs to customer
  const address = await prisma.address.findFirst({
    where: { id: addressId, customerId: customer.id },
  });
  if (!address) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }

  // Fetch cart with items and prices
  const cart = await prisma.cart.findUnique({
    where: { customerId: customer.id },
    select: {
      id: true,
      items: {
        select: {
          id: true,
          quantity: true,
          productId: true,
          variantId: true,
          product: {
            select: { basePrice: true },
          },
          variant: {
            select: { price: true },
          },
        },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  // Calculate totals
  const orderItems = cart.items.map((item) => {
    const price = item.variant?.price ?? item.product.basePrice;
    return {
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      price,
    };
  });

  const subtotal = orderItems.reduce(
    (acc, item) => acc + Number(item.price) * item.quantity,
    0
  );
  const shipping = subtotal >= 2499 ? 0 : 99;
  const total = subtotal + shipping;

  // Create order and clear cart in a transaction
  const order = await prisma.$transaction(async (tx) => {
    const newOrder = await tx.order.create({
      data: {
        customerId: customer.id,
        status: "PENDING",
        paymentMethod,
        subtotal,
        total,
        shippingAddressId: addressId,
        items: { create: orderItems },
        statusHistory: { create: { status: "PENDING" } },
      },
      select: { id: true, orderNumber: true },
    });

    // Clear cart items
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return newOrder;
  });

  // Create admin notification for new order (non-blocking)
  try {
    await prisma.notification.create({
      data: {
        type: 'NEW_ORDER',
        title: 'New Order Received',
        body: `Order #${order.orderNumber.slice(-8).toUpperCase()} — ₹${total.toLocaleString('en-IN')}`,
        link: `/dashboard/orders/${order.id}`,
      },
    });
  } catch { /* non-critical */ }

  return NextResponse.json({
    orderId: order.id,
    orderNumber: order.orderNumber,
  });
}
