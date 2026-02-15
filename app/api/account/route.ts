import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await getServerSession();

  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const customer = await prisma.customer.findUnique({
    where: { email: session.user.email },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      image: true,
      createdAt: true,
      orders: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          total: true,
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
        },
      },
      wishlist: {
        select: {
          items: {
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              createdAt: true,
              product: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  basePrice: true,
                  originalPrice: true,
                  images: { take: 1, select: { url: true } },
                  variants: {
                    select: {
                      id: true,
                      colorName: true,
                      colorCode: true,
                      price: true,
                      originalPrice: true,
                      stock: true,
                      images: { take: 1, select: { url: true } },
                    },
                  },
                },
              },
            },
          },
        },
      },
      addresses: {
        orderBy: { createdAt: "desc" },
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
          alternatePhone: true,
          type: true,
          isDefault: true,
        },
      },
    },
  });

  if (!customer) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  }

  return NextResponse.json(customer);
}

export async function PUT(request: Request) {
  const session = await getServerSession();

  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { name, phone } = body;

  const updated = await prisma.customer.update({
    where: { email: session.user.email },
    data: {
      ...(name !== undefined && { name: name.trim() }),
      ...(phone !== undefined && { phone: phone.trim() || null }),
    },
    select: { id: true, name: true, email: true, phone: true },
  });

  return NextResponse.json(updated);
}
