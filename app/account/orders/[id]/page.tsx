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
  Copy, Check, AlertCircle, RotateCcw, ArrowLeftRight,
  Phone, Building2,
} from "lucide-react";

type ReturnItemData = {
  id: string;
  quantity: number;
  reason: string | null;
  orderItem: {
    id: string;
    product: { name: string; images: { url: string }[] };
    variant: { colorName: string } | null;
  };
};

type ReturnRequestData = {
  id: string;
  type: string;
  status: string;
  reason: string;
  description: string | null;
  adminNote: string | null;
  refundAmount: string | null;
  refundMethod: string | null;
  refundId: string | null;
  refundStatus: string | null;
  bankAccountName: string | null;
  bankAccountNumber: string | null;
  bankIfscCode: string | null;
  bankName: string | null;
  pickupDate: string | null;
  pickupAwb: string | null;
  receivedDate: string | null;
  exchangeProduct: { id: string; name: string; slug: string; images: { url: string }[] } | null;
  exchangeVariant: { id: string; colorName: string; colorCode: string | null } | null;
  exchangeShipmentId: string | null;
  priceDifference: string | null;
  items: ReturnItemData[];
  createdAt: string;
  updatedAt: string;
};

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
  returnRequests: ReturnRequestData[];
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
  CONFIRMED: { label: "Confirmed", color: "text-blue-600", bg: "bg-blue-50 border-blue-200", icon: CheckCircle2 },
  PROCESSING: { label: "Processing", color: "text-indigo-600", bg: "bg-indigo-50 border-indigo-200", icon: Package },
  READY_TO_SHIP: { label: "Ready to Ship", color: "text-cyan-600", bg: "bg-cyan-50 border-cyan-200", icon: Package },
  SHIPPED: { label: "Shipped", color: "text-purple-600", bg: "bg-purple-50 border-purple-200", icon: Truck },
  DELIVERED: { label: "Delivered", color: "text-green-600", bg: "bg-green-50 border-green-200", icon: CheckCircle2 },
  CANCELLED: { label: "Cancelled", color: "text-red-600", bg: "bg-red-50 border-red-200", icon: XCircle },
  REJECTED: { label: "Rejected", color: "text-red-600", bg: "bg-red-50 border-red-200", icon: XCircle },
};

const STEPS = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];
const STEP_LABELS: Record<string, string> = {
  PENDING: "Placed",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
};

const RETURN_STEPS_RETURN = ["OPEN", "PICKUP_SCHEDULED", "PICKED_UP", "RECEIVED", "REFUNDED"];
const RETURN_STEPS_EXCHANGE = ["OPEN", "PICKUP_SCHEDULED", "PICKED_UP", "RECEIVED", "NEW_SHIPPED", "COMPLETED"];
const RETURN_STEP_LABELS: Record<string, string> = {
  OPEN: "Request Open",
  PICKUP_SCHEDULED: "Pickup Scheduled",
  PICKED_UP: "Picked Up",
  RECEIVED: "Received",
  REFUNDED: "Refunded",
  NEW_SHIPPED: "New Item Shipped",
  COMPLETED: "Completed",
  CLOSED: "Closed",
};

const REASON_LABELS: Record<string, string> = {
  defective: "Product Defective",
  damaged: "Product Damaged",
  wrong_item: "Wrong Item Received",
  not_as_described: "Not as Described",
  size_issue: "Size Issue",
  other: "Other",
};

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
  const [cancelling, setCancelling] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  // Bank details form state
  const [bankForm, setBankForm] = useState({ bankAccountName: "", bankAccountNumber: "", bankAccountNumberConfirm: "", bankIfscCode: "", bankName: "" });
  const [bankSaving, setBankSaving] = useState(false);
  const [bankError, setBankError] = useState("");
  const [bankSuccess, setBankSuccess] = useState(false);

  useEffect(() => {
    params.then((p) => setOrderId(p.id));
  }, [params]);

  const fetchOrder = async () => {
    if (!orderId) return;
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
  };

  useEffect(() => {
    fetchOrder();
  // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const handleCancelOrder = async () => {
    if (!order) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/account/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      if (res.ok) {
        setOrder((prev) => prev ? { ...prev, status: "CANCELLED" } : prev);
        setShowCancelConfirm(false);
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "Failed to cancel order");
      }
    } catch {
      alert("Something went wrong");
    } finally {
      setCancelling(false);
    }
  };

  const handleBankDetailsSubmit = async (returnRequestId: string) => {
    setBankError("");
    if (!bankForm.bankAccountName || !bankForm.bankAccountNumber || !bankForm.bankIfscCode || !bankForm.bankName) {
      setBankError("Please fill all fields");
      return;
    }
    if (bankForm.bankAccountNumber !== bankForm.bankAccountNumberConfirm) {
      setBankError("Account numbers do not match");
      return;
    }
    setBankSaving(true);
    try {
      const res = await fetch(`/api/account/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_bank_details",
          returnRequestId,
          bankAccountName: bankForm.bankAccountName,
          bankAccountNumber: bankForm.bankAccountNumber,
          bankIfscCode: bankForm.bankIfscCode,
          bankName: bankForm.bankName,
        }),
      });
      if (res.ok) {
        setBankSuccess(true);
        fetchOrder();
      } else {
        const data = await res.json().catch(() => ({}));
        setBankError(data.error || "Failed to save");
      }
    } catch {
      setBankError("Something went wrong");
    } finally {
      setBankSaving(false);
    }
  };

  const statusConfig = order ? (STATUS_CONFIG[order.status] || STATUS_CONFIG.PENDING) : STATUS_CONFIG.PENDING;
  const StatusIcon = statusConfig.icon;
  const currentStepIndex = order ? STEPS.indexOf(order.status) : 0;
  const isCancelled = order?.status === "CANCELLED";
  const isRejected = order?.status === "REJECTED";
  const canCancel = order && ["PENDING", "CONFIRMED"].includes(order.status);

  const subtotal = order ? Number(order.subtotal || order.total) : 0;
  const total = order ? Number(order.total) : 0;
  const shipping = total - subtotal + Number(order?.couponDiscount || 0);
  const couponDiscount = order ? Number(order.couponDiscount || 0) : 0;

  // Payment badge
  const getPaymentInfo = () => {
    if (!order) return { label: "", className: "", detail: "" };
    if (order.paymentMethod === "COD") {
      return { label: "Cash on Delivery", className: "text-amber-600 bg-amber-50", detail: "Pay when you receive your order" };
    }
    if (order.paymentId) {
      return { label: "Paid Online", className: "text-green-600 bg-green-50", detail: `Transaction: ${order.paymentId}` };
    }
    return { label: "Awaiting Payment", className: "text-orange-600 bg-orange-50", detail: "Payment pending" };
  };

  const paymentInfo = getPaymentInfo();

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
          <Link href="/account?tab=orders" className="text-sm font-medium text-[#1A1A1A] underline hover:no-underline">
            Back to Orders
          </Link>
        </div>
      </>
    );
  }

  const activeReturn = order.returnRequests.find(
    (r) => !["CLOSED", "REFUNDED", "COMPLETED"].includes(r.status)
  );
  const allReturns = order.returnRequests;

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#FAFAFA]">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Link href="/account?tab=orders" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#1A1A1A] transition-colors mb-6">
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
                  <button onClick={copyOrderNumber} className="text-gray-400 hover:text-gray-600 transition-colors" title="Copy full order ID">
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-sm text-gray-500">Placed on {formatDateTime(order.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium ${statusConfig.bg} ${statusConfig.color}`}>
                  <StatusIcon className="w-4 h-4" />
                  {statusConfig.label}
                </div>
                <span className={`text-xs font-medium px-3 py-1.5 rounded-full ${paymentInfo.className}`}>
                  {order.paymentMethod === "COD" ? "COD" : order.paymentId ? "Paid" : "Unpaid"}
                </span>
              </div>
            </div>

            {/* Cancel Button */}
            {canCancel && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                {!showCancelConfirm ? (
                  <button
                    onClick={() => setShowCancelConfirm(true)}
                    className="text-sm text-red-500 hover:text-red-600 font-medium border border-red-200 px-4 py-2 rounded-xl hover:bg-red-50 transition-colors"
                  >
                    Cancel Order
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <p className="text-sm text-gray-600">Are you sure you want to cancel this order?</p>
                    <button
                      onClick={handleCancelOrder}
                      disabled={cancelling}
                      className="text-sm bg-red-500 text-white px-4 py-2 rounded-xl hover:bg-red-600 transition-colors disabled:opacity-60"
                    >
                      {cancelling ? "Cancelling..." : "Yes, Cancel"}
                    </button>
                    <button
                      onClick={() => setShowCancelConfirm(false)}
                      className="text-sm border border-gray-200 px-4 py-2 rounded-xl hover:bg-gray-50 transition-colors"
                    >
                      No, Keep Order
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Order Timeline */}
            {!isCancelled && !isRejected && (
              <div className="mt-8">
                <div className="flex items-center justify-between relative">
                  <div className="absolute left-0 right-0 top-4 h-0.5 bg-gray-200" />
                  <div
                    className="absolute left-0 top-4 h-0.5 bg-[#1A1A1A] transition-all duration-500"
                    style={{ width: `${Math.max(0, currentStepIndex) / (STEPS.length - 1) * 100}%` }}
                  />
                  {STEPS.map((step, i) => {
                    const isActive = i <= currentStepIndex;
                    const isCurrent = i === currentStepIndex;
                    return (
                      <div key={step} className="relative flex flex-col items-center z-10">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all
                          ${isActive ? "bg-[#1A1A1A] border-[#1A1A1A] text-white" : "bg-white border-gray-300 text-gray-400"}
                          ${isCurrent ? "ring-4 ring-gray-100" : ""}`}
                        >
                          {isActive ? <Check className="w-4 h-4" /> : <span className="text-xs font-medium">{i + 1}</span>}
                        </div>
                        <span className={`text-xs mt-2 font-medium ${isActive ? "text-[#1A1A1A]" : "text-gray-400"}`}>
                          {STEP_LABELS[step]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Return/Exchange Cards */}
          {allReturns.length > 0 && (
            <div className="space-y-4 mb-4">
              {allReturns.map((ret) => {
                const isReturn = ret.type === "RETURN";
                const steps = isReturn ? RETURN_STEPS_RETURN : RETURN_STEPS_EXCHANGE;
                const currentReturnStep = ret.status === "CLOSED" ? -1 : steps.indexOf(ret.status);
                const isClosed = ret.status === "CLOSED";
                const needsBankDetails = isReturn && ret.refundMethod === "BANK_TRANSFER" && !ret.bankAccountNumber && !isClosed;

                return (
                  <div key={ret.id} className="bg-white rounded-2xl border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        {isReturn ? (
                          <RotateCcw className="w-5 h-5 text-orange-500" />
                        ) : (
                          <ArrowLeftRight className="w-5 h-5 text-blue-500" />
                        )}
                        <h2 className="text-base font-medium text-[#1A1A1A]">
                          {isReturn ? "Return Request" : "Exchange Request"}
                        </h2>
                      </div>
                      <span className={`text-xs font-medium px-3 py-1 rounded-full ${
                        isClosed ? "text-gray-500 bg-gray-100" :
                        ret.status === "REFUNDED" || ret.status === "COMPLETED" ? "text-green-600 bg-green-50" :
                        "text-orange-600 bg-orange-50"
                      }`}>
                        {RETURN_STEP_LABELS[ret.status] || ret.status}
                      </span>
                    </div>

                    {/* Reason & Items */}
                    <div className="space-y-3 text-sm mb-4">
                      <div>
                        <span className="text-gray-500">Reason: </span>
                        <span className="text-[#1A1A1A]">{REASON_LABELS[ret.reason] || ret.reason}</span>
                      </div>
                      {ret.description && (
                        <div>
                          <span className="text-gray-500">Details: </span>
                          <span className="text-[#1A1A1A]">{ret.description}</span>
                        </div>
                      )}

                      {/* Items being returned */}
                      <div className="space-y-2">
                        <span className="text-gray-500 text-xs font-medium">Returning:</span>
                        {ret.items.map((item) => (
                          <div key={item.id} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
                            {item.orderItem.product.images[0] && (
                              <img src={item.orderItem.product.images[0].url} alt="" className="w-10 h-10 rounded object-cover" />
                            )}
                            <div>
                              <p className="text-xs font-medium text-[#1A1A1A]">{item.orderItem.product.name}</p>
                              {item.orderItem.variant && (
                                <p className="text-[10px] text-gray-500">{item.orderItem.variant.colorName}</p>
                              )}
                              <p className="text-[10px] text-gray-500">Qty: {item.quantity}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Exchange details */}
                      {!isReturn && ret.exchangeProduct && (
                        <div className="space-y-2">
                          <span className="text-gray-500 text-xs font-medium">You&apos;ll receive:</span>
                          <div className="flex items-center gap-2 bg-blue-50 rounded-lg p-2">
                            {ret.exchangeProduct.images[0] && (
                              <img src={ret.exchangeProduct.images[0].url} alt="" className="w-10 h-10 rounded object-cover" />
                            )}
                            <div>
                              <p className="text-xs font-medium text-[#1A1A1A]">{ret.exchangeProduct.name}</p>
                              {ret.exchangeVariant && (
                                <p className="text-[10px] text-gray-500">{ret.exchangeVariant.colorName}</p>
                              )}
                            </div>
                          </div>
                          {ret.priceDifference && Number(ret.priceDifference) !== 0 && (
                            <p className="text-xs text-gray-500">
                              Price difference: {Number(ret.priceDifference) > 0 ? `+${formatPrice(ret.priceDifference)}` : formatPrice(ret.priceDifference)}
                            </p>
                          )}
                          {ret.exchangeShipmentId && (
                            <p className="text-xs text-gray-500">New item tracking: {ret.exchangeShipmentId}</p>
                          )}
                        </div>
                      )}

                      {/* Refund info for returns */}
                      {isReturn && ret.refundAmount && (
                        <div className="bg-gray-50 rounded-lg p-3 space-y-1">
                          <div className="flex justify-between">
                            <span className="text-gray-500 text-xs">Refund Amount</span>
                            <span className="text-sm font-medium">{formatPrice(ret.refundAmount)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500 text-xs">Method</span>
                            <span className="text-xs">{ret.refundMethod === "ORIGINAL" ? "Original Payment Method" : "Bank Transfer"}</span>
                          </div>
                          {ret.refundStatus && (
                            <div className="flex justify-between">
                              <span className="text-gray-500 text-xs">Refund Status</span>
                              <span className={`text-xs font-medium ${
                                ret.refundStatus === "COMPLETED" ? "text-green-600" :
                                ret.refundStatus === "FAILED" ? "text-red-600" :
                                "text-orange-600"
                              }`}>{ret.refundStatus}</span>
                            </div>
                          )}
                          {ret.refundId && (
                            <div className="flex justify-between">
                              <span className="text-gray-500 text-xs">Refund ID</span>
                              <span className="text-xs font-mono">{ret.refundId}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Pickup details */}
                      {ret.pickupDate && (
                        <p className="text-xs text-gray-500">Pickup date: {formatDate(ret.pickupDate)}</p>
                      )}
                      {ret.pickupAwb && (
                        <p className="text-xs text-gray-500">Return tracking: {ret.pickupAwb}</p>
                      )}

                      {/* Admin note (for closed) */}
                      {isClosed && ret.adminNote && (
                        <div className="bg-red-50 rounded-lg p-3 flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                          <p className="text-xs text-red-600">{ret.adminNote}</p>
                        </div>
                      )}
                    </div>

                    {/* Return Status Timeline */}
                    {!isClosed && (
                      <div className="border-t border-gray-100 pt-4">
                        <p className="text-xs font-medium text-gray-500 mb-3">Status Timeline</p>
                        <div className="space-y-2">
                          {steps.map((step, i) => {
                            const isDone = i <= currentReturnStep;
                            const isCurrent = i === currentReturnStep;
                            return (
                              <div key={step} className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 shrink-0
                                  ${isDone ? "bg-[#1A1A1A] border-[#1A1A1A]" : "border-gray-300"}
                                  ${isCurrent ? "ring-2 ring-gray-200" : ""}`}
                                >
                                  {isDone && <Check className="w-3 h-3 text-white" />}
                                </div>
                                <span className={`text-xs ${isDone ? "text-[#1A1A1A] font-medium" : "text-gray-400"}`}>
                                  {RETURN_STEP_LABELS[step]}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Bank Details Form (COD return) */}
                    {needsBankDetails && !bankSuccess && (
                      <div className="border-t border-gray-100 pt-4 mt-4">
                        <div className="flex items-center gap-2 mb-3">
                          <Building2 className="w-4 h-4 text-gray-400" />
                          <h3 className="text-sm font-medium text-[#1A1A1A]">Bank Details for Refund</h3>
                        </div>
                        <p className="text-xs text-gray-500 mb-3">Please provide your bank details so we can transfer your refund.</p>
                        {bankError && (
                          <div className="bg-red-50 text-red-600 px-3 py-2 rounded-lg text-xs mb-3">{bankError}</div>
                        )}
                        <div className="space-y-3">
                          <input
                            type="text"
                            placeholder="Account Holder Name"
                            value={bankForm.bankAccountName}
                            onChange={(e) => setBankForm({ ...bankForm, bankAccountName: e.target.value })}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082]"
                          />
                          <input
                            type="text"
                            placeholder="Account Number"
                            value={bankForm.bankAccountNumber}
                            onChange={(e) => setBankForm({ ...bankForm, bankAccountNumber: e.target.value.replace(/\D/g, "") })}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082]"
                          />
                          <input
                            type="text"
                            placeholder="Confirm Account Number"
                            value={bankForm.bankAccountNumberConfirm}
                            onChange={(e) => setBankForm({ ...bankForm, bankAccountNumberConfirm: e.target.value.replace(/\D/g, "") })}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082]"
                          />
                          <input
                            type="text"
                            placeholder="IFSC Code"
                            value={bankForm.bankIfscCode}
                            onChange={(e) => setBankForm({ ...bankForm, bankIfscCode: e.target.value.toUpperCase() })}
                            maxLength={11}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082]"
                          />
                          <input
                            type="text"
                            placeholder="Bank Name"
                            value={bankForm.bankName}
                            onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082]"
                          />
                          <button
                            onClick={() => handleBankDetailsSubmit(ret.id)}
                            disabled={bankSaving}
                            className="w-full py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-60"
                          >
                            {bankSaving ? "Saving..." : "Save Bank Details"}
                          </button>
                        </div>
                      </div>
                    )}
                    {bankSuccess && needsBankDetails && (
                      <div className="border-t border-gray-100 pt-4 mt-4">
                        <div className="bg-green-50 text-green-600 px-3 py-2 rounded-lg text-xs flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" />
                          Bank details saved successfully!
                        </div>
                      </div>
                    )}

                    {/* Bank details display (already submitted) */}
                    {ret.bankAccountNumber && ret.refundMethod === "BANK_TRANSFER" && (
                      <div className="border-t border-gray-100 pt-4 mt-4">
                        <div className="bg-gray-50 rounded-lg p-3 space-y-1 text-xs">
                          <p className="font-medium text-[#1A1A1A] mb-1">Bank Details Submitted</p>
                          <p className="text-gray-500">Account: {ret.bankName} (****{ret.bankAccountNumber.slice(-4)})</p>
                          <p className="text-gray-500">IFSC: {ret.bankIfscCode}</p>
                          <p className="text-gray-500">Name: {ret.bankAccountName}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Left: Items */}
            <div className="lg:col-span-2 space-y-4">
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
                            <h3 className="text-sm font-medium text-[#1A1A1A] line-clamp-2">{item.product.name}</h3>
                          </Link>
                          {item.variant && (
                            <div className="flex items-center gap-2 mt-1">
                              {item.variant.colorCode && (
                                <span className="w-3 h-3 rounded-full border border-gray-200 inline-block" style={{ backgroundColor: item.variant.colorCode }} />
                              )}
                              <span className="text-xs text-gray-500">{item.variant.colorName}</span>
                            </div>
                          )}
                          <p className="text-xs text-gray-500 mt-1">Qty: {item.quantity}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-medium text-[#1A1A1A]">{formatPrice(itemPrice * item.quantity)}</p>
                          {originalPrice && originalPrice > itemPrice && (
                            <p className="text-xs text-gray-400 line-through">{formatPrice(originalPrice * item.quantity)}</p>
                          )}
                          {item.quantity > 1 && (
                            <p className="text-[10px] text-gray-400 mt-0.5">{formatPrice(itemPrice)} each</p>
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
                      <span className="text-gray-500">Coupon{order.couponCode ? ` (${order.couponCode})` : ""}</span>
                      <span className="text-green-600 font-medium">-{formatPrice(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="border-t border-gray-100 pt-3 flex justify-between">
                    <span className="font-medium text-[#1A1A1A]">Total</span>
                    <span className="font-semibold text-lg text-[#1A1A1A]">{formatPrice(total)}</span>
                  </div>
                </div>
              </div>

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
                      <p className="font-medium text-[#1A1A1A]">{paymentInfo.label}</p>
                      <p className="text-xs text-gray-500">{paymentInfo.detail}</p>
                    </div>
                  </div>
                </div>
              </div>

              {order.shippingAddress && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                  <h2 className="text-base font-medium text-[#1A1A1A] mb-4 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    Delivery Address
                  </h2>
                  <div className="text-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="font-medium text-[#1A1A1A]">{order.shippingAddress.name}</p>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 uppercase">{order.shippingAddress.type}</span>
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
                    <p className="text-gray-500 mt-2 flex items-center gap-1">Phone: {order.shippingAddress.phone}</p>
                  </div>
                </div>
              )}

              {/* Help Card */}
              {order.status === "DELIVERED" && allReturns.length === 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                  <h2 className="text-base font-medium text-[#1A1A1A] mb-2 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    Need Help?
                  </h2>
                  <p className="text-sm text-gray-500">
                    If you have any issues with your order, please contact our support team and we&apos;ll assist you with returns or exchanges.
                  </p>
                  <a href="mailto:support@cactovea.com" className="inline-block mt-3 text-sm font-medium text-[#1A1A1A] underline hover:no-underline">
                    support@cactovea.com
                  </a>
                </div>
              )}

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
