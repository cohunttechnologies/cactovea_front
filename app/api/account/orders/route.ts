import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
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

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "5")));
  const search = searchParams.get("search")?.trim() || "";
  const dateFrom = searchParams.get("dateFrom") || "";
  const dateTo = searchParams.get("dateTo") || "";
  const status = searchParams.get("status") || "";

  // Build where clause
  const where: Record<string, unknown> = { customerId: customer.id };

  // Status filter
  if (status) {
    where.status = status;
  }

  // Date range filter
  if (dateFrom || dateTo) {
    const createdAt: Record<string, Date> = {};
    if (dateFrom) createdAt.gte = new Date(dateFrom);
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      createdAt.lte = to;
    }
    where.createdAt = createdAt;
  }

  // Search filter — search by orderNumber or product name
  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: "insensitive" } },
      {
        items: {
          some: {
            product: {
              name: { contains: search, mode: "insensitive" },
            },
          },
        },
      },
    ];
  }

  // Get total count for pagination
  const totalOrders = await prisma.order.count({ where: where as any });
  const totalPages = Math.max(1, Math.ceil(totalOrders / limit));
  const skip = (page - 1) * limit;

  // Fetch orders
  const orders = await prisma.order.findMany({
    where: where as any,
    orderBy: { createdAt: "desc" },
    skip,
    take: limit,
    select: {
      id: true,
      orderNumber: true,
      status: true,
      total: true,
      paymentMethod: true,
      createdAt: true,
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
              images: { take: 1, select: { url: true } },
            },
          },
        },
      },
      returnRequests: {
        take: 1,
        orderBy: { createdAt: "desc" as const },
        select: { id: true, type: true, status: true },
      },
    },
  });

  return NextResponse.json({
    orders,
    pagination: {
      page,
      limit,
      totalOrders,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  });
}
