import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/db";

const PHONEPE_CLIENT_ID = process.env.PHONEPE_CLIENT_ID!;
const PHONEPE_CLIENT_SECRET = process.env.PHONEPE_CLIENT_SECRET!;
const PHONEPE_CLIENT_VERSION = process.env.PHONEPE_CLIENT_VERSION || "1";
const PHONEPE_ENV = process.env.PHONEPE_ENV || "SANDBOX";

const AUTH_URL =
  PHONEPE_ENV === "PRODUCTION"
    ? "https://api.phonepe.com/apis/identity-manager/v1/oauth/token"
    : "https://api-preprod.phonepe.com/apis/pg-sandbox/v1/oauth/token";

const STATUS_BASE_URL =
  PHONEPE_ENV === "PRODUCTION"
    ? "https://api.phonepe.com/apis/pg"
    : "https://api-preprod.phonepe.com/apis/pg-sandbox";

async function getAccessToken(): Promise<string> {
  const res = await fetch(AUTH_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: PHONEPE_CLIENT_ID,
      client_secret: PHONEPE_CLIENT_SECRET,
      client_version: PHONEPE_CLIENT_VERSION,
      grant_type: "client_credentials",
    }),
  });

  if (!res.ok) {
    throw new Error(`PhonePe auth failed: ${res.status}`);
  }

  const data = await res.json();
  return data.access_token;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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
      select: { id: true, status: true, paymentMethod: true, paymentId: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Only applicable for PENDING online orders where callback never fired
    // paymentId starts with "ORDER_" = merchantOrderId (unverified)
    // paymentId not starting with "ORDER_" = real transactionId from PhonePe (already verified)
    const isUnconfirmed =
      order.status === "PENDING" &&
      order.paymentMethod === "ONLINE" &&
      order.paymentId?.startsWith("ORDER_");

    if (!isUnconfirmed) {
      return NextResponse.json({ status: "NOT_APPLICABLE" });
    }

    const accessToken = await getAccessToken();

    const statusRes = await fetch(
      `${STATUS_BASE_URL}/checkout/v2/order/${order.paymentId}/status`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `O-Bearer ${accessToken}`,
        },
      }
    );

    const data = await statusRes.json();

    if (data.state === "COMPLETED") {
      const transactionId =
        data.paymentDetails?.[0]?.transactionId || order.paymentId;

      await prisma.order.update({
        where: { id: order.id },
        data: { paymentId: transactionId },
      });

      return NextResponse.json({ status: "COMPLETED" });
    }

    if (data.state === "FAILED" || data.state === "CANCELLED") {
      await prisma.$transaction([
        prisma.order.update({
          where: { id: order.id },
          data: { status: "CANCELLED" },
        }),
        prisma.orderStatusHistory.create({
          data: {
            orderId: order.id,
            status: "CANCELLED",
            note: "Payment verification failed",
          },
        }),
      ]);

      return NextResponse.json({ status: "FAILED" });
    }

    return NextResponse.json({ status: "PENDING" });
  } catch {
    return NextResponse.json({ status: "ERROR" });
  }
}
