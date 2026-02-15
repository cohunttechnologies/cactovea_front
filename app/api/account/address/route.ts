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

  const body = await request.json();
  const { name, phone, pincode, locality, line1, city, state, landmark, alternatePhone, type, isDefault } = body;

  if (!name || !phone || !pincode || !line1 || !city || !state) {
    return NextResponse.json({ error: "Please fill all required fields" }, { status: 400 });
  }

  // If marking as default, unset other defaults
  if (isDefault) {
    await prisma.address.updateMany({
      where: { customerId: customer.id, isDefault: true },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.create({
    data: {
      customerId: customer.id,
      name: name.trim(),
      phone: phone.trim(),
      pincode: pincode.trim(),
      locality: locality?.trim() || null,
      line1: line1.trim(),
      city: city.trim(),
      state,
      landmark: landmark?.trim() || null,
      alternatePhone: alternatePhone?.trim() || null,
      type: type || "HOME",
      isDefault: isDefault || false,
    },
  });

  return NextResponse.json(address, { status: 201 });
}

export async function PUT(request: Request) {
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

  const body = await request.json();
  const { addressId, name, phone, pincode, locality, line1, city, state, landmark, alternatePhone, type, isDefault } = body;

  if (!addressId || !name || !phone || !pincode || !line1 || !city || !state) {
    return NextResponse.json({ error: "Please fill all required fields" }, { status: 400 });
  }

  // Verify address belongs to customer
  const existing = await prisma.address.findFirst({
    where: { id: addressId, customerId: customer.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }

  if (isDefault) {
    await prisma.address.updateMany({
      where: { customerId: customer.id, isDefault: true, id: { not: addressId } },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.update({
    where: { id: addressId },
    data: {
      name: name.trim(),
      phone: phone.trim(),
      pincode: pincode.trim(),
      locality: locality?.trim() || null,
      line1: line1.trim(),
      city: city.trim(),
      state,
      landmark: landmark?.trim() || null,
      alternatePhone: alternatePhone?.trim() || null,
      type: type || "HOME",
      isDefault: isDefault || false,
    },
  });

  return NextResponse.json(address);
}

export async function DELETE(request: Request) {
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
  const addressId = searchParams.get("id");

  if (!addressId) {
    return NextResponse.json({ error: "Address ID required" }, { status: 400 });
  }

  const existing = await prisma.address.findFirst({
    where: { id: addressId, customerId: customer.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }

  await prisma.address.delete({ where: { id: addressId } });

  return NextResponse.json({ success: true });
}
