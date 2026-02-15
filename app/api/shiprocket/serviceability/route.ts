import { NextResponse } from "next/server";

const SHIPROCKET_BASE = "https://apiv2.shiprocket.in/v1/external";

let cachedToken: string | null = null;
let tokenExpiry: number = 0;

async function getShiprocketToken(): Promise<string> {
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;

  if (!email || !password) {
    throw new Error("Shiprocket credentials not configured");
  }

  const res = await fetch(`${SHIPROCKET_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    throw new Error(`Shiprocket auth failed: ${res.status}`);
  }

  const data = await res.json();
  cachedToken = data.token;
  // Cache for 9 days (Shiprocket tokens last 10 days)
  tokenExpiry = Date.now() + 9 * 24 * 60 * 60 * 1000;

  return cachedToken!;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const deliveryPostcode = searchParams.get("delivery_postcode");
  const weight = searchParams.get("weight") || "0.5";

  if (!deliveryPostcode || !/^\d{6}$/.test(deliveryPostcode)) {
    return NextResponse.json(
      { error: "Valid 6-digit delivery_postcode is required" },
      { status: 400 }
    );
  }

  const pickupPostcode = process.env.SHIPROCKET_PICKUP_PINCODE;
  if (!pickupPostcode) {
    return NextResponse.json(
      { error: "Pickup pincode not configured" },
      { status: 500 }
    );
  }

  try {
    const token = await getShiprocketToken();

    const params = new URLSearchParams({
      pickup_postcode: pickupPostcode,
      delivery_postcode: deliveryPostcode,
      weight,
      cod: "0",
    });

    const res = await fetch(
      `${SHIPROCKET_BASE}/courier/serviceability/?${params}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { serviceable: false, estimatedDays: null, etd: null, courierName: null },
      );
    }

    const data = await res.json();
    const couriers = data?.data?.available_courier_companies;

    if (!couriers || couriers.length === 0) {
      return NextResponse.json({
        serviceable: false,
        estimatedDays: null,
        etd: null,
        courierName: null,
      });
    }

    // Pick the fastest courier
    const fastest = couriers.reduce(
      (best: any, c: any) =>
        c.estimated_delivery_days < best.estimated_delivery_days ? c : best,
      couriers[0]
    );

    return NextResponse.json({
      serviceable: true,
      estimatedDays: fastest.estimated_delivery_days,
      etd: fastest.etd, // e.g. "2026-02-14"
      courierName: fastest.courier_name,
    });
  } catch (err: any) {
    console.error("Shiprocket serviceability error:", err.message);
    return NextResponse.json(
      { serviceable: false, estimatedDays: null, etd: null, courierName: null },
    );
  }
}
