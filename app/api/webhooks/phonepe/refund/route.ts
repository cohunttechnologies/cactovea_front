import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const PHONEPE_CLIENT_ID = process.env.PHONEPE_CLIENT_ID!;
const PHONEPE_CLIENT_SECRET = process.env.PHONEPE_CLIENT_SECRET!;
const PHONEPE_CLIENT_VERSION = process.env.PHONEPE_CLIENT_VERSION || "1";
const PHONEPE_ENV = process.env.PHONEPE_ENV || "SANDBOX";

const AUTH_URL =
  PHONEPE_ENV === "PRODUCTION"
    ? "https://api.phonepe.com/apis/identity-manager/v1/oauth/token"
    : "https://api-preprod.phonepe.com/apis/pg-sandbox/v1/oauth/token";

const BASE_URL =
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
  const data = await res.json();
  return data.access_token;
}

async function verifyRefundWithPhonePe(merchantRefundId: string) {
  const accessToken = await getAccessToken();
  const res = await fetch(
    `${BASE_URL}/payments/v2/refund/${merchantRefundId}/status`,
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

export async function POST(request: Request) {
  try {
    // Parse PhonePe callback body
    let body: Record<string, unknown> = {};
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      body = await request.json();
    } else {
      // Some PhonePe callbacks are form-encoded or plain text
      const text = await request.text();
      try {
        body = JSON.parse(text);
      } catch {
        body = Object.fromEntries(new URLSearchParams(text));
      }
    }

    // Extract merchantRefundId from callback payload
    const merchantRefundId = String(
      body.merchantRefundId || body.refundId || ""
    );

    if (!merchantRefundId) {
      return NextResponse.json({ success: false, error: "Missing refund ID" });
    }

    // Verify refund status directly with PhonePe (don't trust callback body alone)
    const verification = await verifyRefundWithPhonePe(merchantRefundId);
    const state: string = verification.state || "";

    // Only act on terminal states
    if (state !== "COMPLETED" && state !== "FAILED") {
      return NextResponse.json({ success: true });
    }

    const newStatus = state === "COMPLETED" ? "COMPLETED" : "FAILED";

    // 1. Check cancel refund
    const cancelOrder = await prisma.order.findFirst({
      where: { cancelRefundId: merchantRefundId },
      select: { id: true },
    });
    if (cancelOrder) {
      await prisma.order.update({
        where: { id: cancelOrder.id },
        data: { cancelRefundStatus: newStatus },
      });
      return NextResponse.json({ success: true });
    }

    // 2. Check reject refund
    const rejectOrder = await prisma.order.findFirst({
      where: { rejectRefundId: merchantRefundId },
      select: { id: true },
    });
    if (rejectOrder) {
      await prisma.order.update({
        where: { id: rejectOrder.id },
        data: { rejectRefundStatus: newStatus },
      });
      return NextResponse.json({ success: true });
    }

    // 3. Check return request refund
    const returnReq = await prisma.returnRequest.findFirst({
      where: { refundId: merchantRefundId },
      select: { id: true },
    });
    if (returnReq) {
      await prisma.returnRequest.update({
        where: { id: returnReq.id },
        data: { refundStatus: newStatus },
      });
      return NextResponse.json({ success: true });
    }

    // merchantRefundId not found in DB — still return 200 to PhonePe
    return NextResponse.json({ success: true });
  } catch {
    // Always return 200 so PhonePe doesn't retry indefinitely
    return NextResponse.json({ success: true });
  }
}
