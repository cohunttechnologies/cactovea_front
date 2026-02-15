import { NextResponse } from "next/server";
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

async function checkOrderStatus(merchantOrderId: string) {
  const accessToken = await getAccessToken();

  const res = await fetch(
    `${STATUS_BASE_URL}/checkout/v2/order/${merchantOrderId}/status`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `O-Bearer ${accessToken}`,
      },
    }
  );

  return res.json();
}

// Handle redirect from PhonePe (GET)
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const merchantOrderId = searchParams.get("merchantOrderId");
  const orderId = searchParams.get("orderId");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (!merchantOrderId || !orderId) {
    return NextResponse.redirect(`${appUrl}/checkout?error=invalid`);
  }

  try {
    const data = await checkOrderStatus(merchantOrderId);

    if (data.state === "COMPLETED") {
      const transactionId =
        data.paymentDetails?.[0]?.transactionId || merchantOrderId;

      // Only set paymentId — status stays PENDING (admin will confirm)
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentId: transactionId,
        },
      });
      return NextResponse.redirect(`${appUrl}/account?tab=orders&payment=success`);
    }

    // Payment failed — cancel order
    await prisma.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
    });
    return NextResponse.redirect(`${appUrl}/checkout?error=payment_failed`);
  } catch {
    return NextResponse.redirect(`${appUrl}/checkout?error=verification_failed`);
  }
}

// Handle S2S callback from PhonePe (POST)
export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const merchantOrderId = searchParams.get("merchantOrderId");
  const orderId = searchParams.get("orderId");

  if (!merchantOrderId || !orderId) {
    return NextResponse.json({ success: false });
  }

  try {
    const data = await checkOrderStatus(merchantOrderId);

    if (data.state === "COMPLETED") {
      const transactionId =
        data.paymentDetails?.[0]?.transactionId || merchantOrderId;

      // Only set paymentId — status stays PENDING (admin will confirm)
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentId: transactionId,
        },
      });
    } else if (data.state === "FAILED") {
      await prisma.order.update({
        where: { id: orderId },
        data: { status: "CANCELLED" },
      });
    }
  } catch {
    // Log error in production
  }

  return NextResponse.json({ success: true });
}
