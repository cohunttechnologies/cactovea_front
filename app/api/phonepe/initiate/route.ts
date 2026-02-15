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

const PAY_URL =
  PHONEPE_ENV === "PRODUCTION"
    ? "https://api.phonepe.com/apis/pg/checkout/v2/pay"
    : "https://api-preprod.phonepe.com/apis/pg-sandbox/checkout/v2/pay";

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
    const text = await res.text();
    throw new Error(`PhonePe auth failed: ${res.status} ${text}`);
  }

  const data = await res.json();
  return data.access_token;
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orderId } = await request.json();
  if (!orderId) {
    return NextResponse.json({ error: "orderId required" }, { status: 400 });
  }

  const customer = await prisma.customer.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });
  if (!customer) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  }

  const order = await prisma.order.findFirst({
    where: { id: orderId, customerId: customer.id, status: "PENDING", paymentMethod: "ONLINE" },
    select: { id: true, orderNumber: true, total: true },
  });
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const merchantOrderId = `ORDER_${order.orderNumber}_${Date.now()}`;
  const amountInPaise = Math.round(Number(order.total) * 100);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  try {
    const accessToken = await getAccessToken();

    const res = await fetch(PAY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `O-Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        merchantOrderId,
        amount: amountInPaise,
        expireAfter: 1200,
        paymentFlow: {
          type: "PG_CHECKOUT",
          merchantUrls: {
            redirectUrl: `${appUrl}/api/phonepe/callback?merchantOrderId=${merchantOrderId}&orderId=${orderId}`,
          },
        },
      }),
    });

    const data = await res.json();

    if (data.redirectUrl) {
      // Store merchant order ID on order for status verification later
      await prisma.order.update({
        where: { id: orderId },
        data: { paymentId: merchantOrderId },
      });

      return NextResponse.json({ redirectUrl: data.redirectUrl });
    }

    return NextResponse.json(
      { error: data.message || "Payment initiation failed" },
      { status: 400 }
    );
  } catch (err) {
    console.error("PhonePe initiate error:", err);
    return NextResponse.json(
      { error: "Payment service unavailable" },
      { status: 500 }
    );
  }
}
