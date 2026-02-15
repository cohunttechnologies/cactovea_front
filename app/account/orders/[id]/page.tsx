"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  ArrowLeft, Package, Truck, MapPin, CreditCard,
  Banknote, Loader2, CheckCircle2, Clock, XCircle,
  Copy, Check,
} from "lucide-react";

type OrderDetail = {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentId: string | null;
  subtotal: string | null;
  total: string;
  couponCode: string | null;
  couponDiscount: string | null;
  shippingAddressId: string | null;
  createdAt: string;
  updatedAt: string;
  items: {
    id: string;
    quantity: number;
    price: string;
    product: {
      id: string;
      name: string;
      slug: string;
      basePrice: string;
      originalPrice: string | null;
      images: { url: string }[];
    };
    variant: {
      id: string;
      colorName: string;
      colorCode: string | null;
      price: string | null;
      originalPrice: string | null;
      images: { url: string }[];
    } | null;
  }[];
  shippingAddress: {
    id: string;
    name: string;
    phone: string;
    line1: string;
    locality: string | null;
    city: string;
    state: string;
    pincode: string;
    landmark: string | null;
    type: string;
  } | null;
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: typeof Package }> = {
  PENDING: { label: "Order Placed", color: "text-yellow-600", bg: "bg-yellow-50 border-yellow-200", icon: Clock },
  AWAITING_PAYMENT: { label: "Awaiting Payment", color: "text-orange-600", bg: "bg-orange-50 border-orange-200", icon: Clock },
  PAID: { label: "Payment Confirmed", color: "text-blue-600", bg: "bg-blue-50 border-blue-200", icon: CheckCircle2 },
  SHIPPED: { label: "Shipped", color: "text-purple-600", bg: "bg-purple-50 border-purple-200", icon: Truck },
  DELIVERED: { label: "Delivered", color: "text-green-600", bg: "bg-green-50 border-green-200", icon: CheckCircle2 },
  CANCELLED: { label: "Cancelled", color: "text-red-600", bg: "bg-red-50 border-red-200", icon: XCircle },
};

const STEPS = ["PENDING", "PAID", "SHIPPED", "DELIVERED"];

function formatPrice(amount: string | number) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [orderId, setOrderId] = useState<string>("");

  useEffect(() => {
    params.then((p) => setOrderId(p.id));
  }, [params]);

  useEffect(() => {
    if (!orderId) return;
    async function fetchOrder() {
      try {
        const res = await fetch(`/api/account/orders/${orderId}`);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data.error || "Failed to load order");
          return;
        }
        const data = await res.json();
        setOrder(data);
      } catch {
        setError("Something went wrong");
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [orderId]);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/");
    }
  }, [authStatus, router]);

  const copyOrderNumber = () => {
    if (!order) return;
    navigator.clipboard.writeText(order.orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const statusConfig = order ? (STATUS_CONFIG[order.status] || STATUS_CONFIG.PENDING) : STATUS_CONFIG.PENDING;
  const StatusIcon = statusConfig.icon;

  // Calculate progress for the timeline
  const currentStepIndex = order ? STEPS.indexOf(order.status) : 0;
  const isCancelled = order?.status === "CANCELLED";

  const subtotal = order ? Number(order.subtotal || order.total) : 0;
  const total = order ? Number(order.total) : 0;
  const shipping = total - subtotal + Number(order?.couponDiscount || 0);
  const couponDiscount = order ? Number(order.couponDiscount || 0) : 0;

  if (loading || authStatus === "loading") {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </div>
      </>
    );
  }

  if (error || !order) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAFA] gap-4">
          <Package className="w-12 h-12 text-gray-300" />
          <p className="text-gray-500">{error || "Order not found"}</p>
          <Link
            href="/account?tab=orders"
            className="text-sm font-medium text-[#1A1A1A] underline hover:no-underline"
          >
            Back to Orders
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#FAFAFA]">
        <div className="max-w-4xl mx-auto px-4 py-8">

          {/* Back Button */}
          <Link
            href="/account?tab=orders"
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#1A1A1A] transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Orders
          </Link>

          {/* Order Header */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-xl font-serif font-medium text-[#1A1A1A]">
                    Order #{order.orderNumber.slice(-8).toUpperCase()}
                  </h1>
                  <button
                    onClick={copyOrderNumber}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                    title="Copy full order ID"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-sm text-gray-500">
                  Placed on {formatDateTime(order.createdAt)}
                </p>
              </div>
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium ${statusConfig.bg} ${statusConfig.color}`}>
                <StatusIcon className="w-4 h-4" />
                {statusConfig.label}
              </div>
            </div>

            {/* Order Timeline */}
            {!isCancelled && (
              <div className="mt-8">
                <div className="flex items-center justify-between relative">
                  {/* Progress line */}
                  <div className="absolute left-0 right-0 top-4 h-0.5 bg-gray-200" />
                  <div
                    className="absolute left-0 top-4 h-0.5 bg-[#1A1A1A] transition-all duration-500"
                    style={{ width: `${Math.max(0, currentStepIndex) / (STEPS.length - 1) * 100}%` }}
                  />

                  {STEPS.map((step, i) => {
                    const isActive = i <= currentStepIndex;
                    const isCurrent = i === currentStepIndex;
                    const stepLabels: Record<string, string> = {
                      PENDING: "Placed",
                      PAID: "Confirmed",
                      SHIPPED: "Shipped",
                      DELIVERED: "Delivered",
                    };
                    return (
                      <div key={step} className="relative flex flex-col items-center z-10">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all
                            ${isActive
                              ? "bg-[#1A1A1A] border-[#1A1A1A] text-white"
                              : "bg-white border-gray-300 text-gray-400"
                            }
                            ${isCurrent ? "ring-4 ring-gray-100" : ""}`}
                        >
                          {isActive ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <span className="text-xs font-medium">{i + 1}</span>
                          )}
                        </div>
                        <span className={`text-xs mt-2 font-medium ${isActive ? "text-[#1A1A1A]" : "text-gray-400"}`}>
                          {stepLabels[step]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

            {/* Left: Items */}
            <div className="lg:col-span-2 space-y-4">

              {/* Items Card */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="text-base font-medium text-[#1A1A1A] mb-4 flex items-center gap-2">
                  <Package className="w-4 h-4 text-gray-400" />
                  Items ({order.items.length})
                </h2>
                <div className="divide-y divide-gray-50">
                  {order.items.map((item) => {
                    const image = item.variant?.images?.[0]?.url || item.product.images?.[0]?.url;
                    const itemPrice = Number(item.price);
                    const originalPrice = item.variant?.originalPrice
                      ? Number(item.variant.originalPrice)
                      : item.product.originalPrice
                        ? Number(item.product.originalPrice)
                        : null;

                    return (
                      <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                        <Link href={`/${item.product.slug}`} className="shrink-0">
                          <div className="w-20 h-20 rounded-xl bg-gray-50 overflow-hidden">
                            {image ? (
                              <img src={image} alt={item.product.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="w-6 h-6 text-gray-300" />
                              </div>
                            )}
                          </div>
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link href={`/${item.product.slug}`} className="hover:underline">
                            <h3 className="text-sm font-medium text-[#1A1A1A] line-clamp-2">
                              {item.product.name}
                            </h3>
                          </Link>
                          {item.variant && (
                            <div className="flex items-center gap-2 mt-1">
                              {item.variant.colorCode && (
                                <span
                                  className="w-3 h-3 rounded-full border border-gray-200 inline-block"
                                  style={{ backgroundColor: item.variant.colorCode }}
                                />
                              )}
                              <span className="text-xs text-gray-500">{item.variant.colorName}</span>
                            </div>
                          )}
                          <p className="text-xs text-gray-500 mt-1">Qty: {item.quantity}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-medium text-[#1A1A1A]">
                            {formatPrice(itemPrice * item.quantity)}
                          </p>
                          {originalPrice && originalPrice > itemPrice && (
                            <p className="text-xs text-gray-400 line-through">
                              {formatPrice(originalPrice * item.quantity)}
                            </p>
                          )}
                          {item.quantity > 1 && (
                            <p className="text-[10px] text-gray-400 mt-0.5">
                              {formatPrice(itemPrice)} each
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Summary, Payment, Address */}
            <div className="space-y-4">

              {/* Price Summary */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="text-base font-medium text-[#1A1A1A] mb-4">Price Details</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Subtotal ({order.items.reduce((a, i) => a + i.quantity, 0)} items)</span>
                    <span className="text-[#1A1A1A]">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Shipping</span>
                    <span className={shipping <= 0 ? "text-green-600 font-medium" : "text-[#1A1A1A]"}>
                      {shipping <= 0 ? "Free" : formatPrice(shipping)}
                    </span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        Coupon{order.couponCode ? ` (${order.couponCode})` : ""}
                      </span>
                      <span className="text-green-600 font-medium">-{formatPrice(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="border-t border-gray-100 pt-3 flex justify-between">
                    <span className="font-medium text-[#1A1A1A]">Total</span>
                    <span className="font-semibold text-lg text-[#1A1A1A]">{formatPrice(total)}</span>
                  </div>
                </div>
              </div>

              {/* Payment Details */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="text-base font-medium text-[#1A1A1A] mb-4 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-gray-400" />
                  Payment
                </h2>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${order.paymentMethod === "COD" ? "bg-amber-50" : "bg-blue-50"}`}>
                      {order.paymentMethod === "COD" ? (
                        <Banknote className="w-5 h-5 text-amber-600" />
                      ) : (
                        <CreditCard className="w-5 h-5 text-blue-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-[#1A1A1A]">
                        {order.paymentMethod === "COD" ? "Cash on Delivery" : "Paid Online"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {order.paymentMethod === "COD"
                          ? "Pay when you receive your order"
                          : order.paymentId
                            ? `Transaction: ${order.paymentId}`
                            : "Payment pending"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery Address */}
              {order.shippingAddress && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                  <h2 className="text-base font-medium text-[#1A1A1A] mb-4 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    Delivery Address
                  </h2>
                  <div className="text-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="font-medium text-[#1A1A1A]">{order.shippingAddress.name}</p>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 uppercase">
                        {order.shippingAddress.type}
                      </span>
                    </div>
                    <p className="text-gray-600 leading-relaxed">
                      {order.shippingAddress.line1}
                      {order.shippingAddress.locality && `, ${order.shippingAddress.locality}`}
                    </p>
                    <p className="text-gray-600">
                      {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                    </p>
                    {order.shippingAddress.landmark && (
                      <p className="text-gray-400 text-xs mt-1">Landmark: {order.shippingAddress.landmark}</p>
                    )}
                    <p className="text-gray-500 mt-2 flex items-center gap-1">
                      Phone: {order.shippingAddress.phone}
                    </p>
                  </div>
                </div>
              )}

              {/* Order Info */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="text-base font-medium text-[#1A1A1A] mb-4">Order Info</h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Order ID</span>
                    <span className="text-[#1A1A1A] font-mono text-xs">{order.orderNumber.slice(-8).toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Placed</span>
                    <span className="text-[#1A1A1A]">{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Last Updated</span>
                    <span className="text-[#1A1A1A]">{formatDate(order.updatedAt)}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
      <Footer />
    </>
  );
}
