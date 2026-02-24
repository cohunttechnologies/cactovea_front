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
  Phone, Building2, X,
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

type ReturnStatusHistoryEntry = {
  id: string;
  status: string;
  changedAt: string;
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
  statusHistory: ReturnStatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
};

type OrderDetail = {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentId: string | null;
  cancelStatus: string | null;
  cancelRequestedAt: string | null;
  cancelReason: string | null;
  cancelRefundMethod: string | null;
  cancelRefundStatus: string | null;
  cancelRefundId: string | null;
  subtotal: string | null;
  total: string;
  couponCode: string | null;
  couponDiscount: string | null;
  shippingAddressId: string | null;
  createdAt: string;
  updatedAt: string;
  rejectReason: string | null;
  rejectRefundStatus: string | null;
  rejectRefundId: string | null;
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
      hasReturnPolicy: boolean;
      returnPeriod: number | null;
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
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Payment verification state
  const [paymentVerifyStatus, setPaymentVerifyStatus] = useState<
    "idle" | "checking" | "COMPLETED" | "PENDING" | "FAILED" | "ERROR" | "NOT_APPLICABLE"
  >("idle");

  // Cancel flow state
  const [cancelStep, setCancelStep] = useState<1 | 2>(1);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelBankError, setCancelBankError] = useState("");

  // Return/Exchange modal state
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [returnType, setReturnType] = useState<"RETURN" | "EXCHANGE">("RETURN");
  const [returnStep, setReturnStep] = useState<1 | 2 | 3>(1);
  const [returnReason, setReturnReason] = useState("");
  const [returnDescription, setReturnDescription] = useState("");
  const [returnItems, setReturnItems] = useState<{ orderItemId: string; quantity: number }[]>([]);
  const [returnBankForm, setReturnBankForm] = useState({ bankAccountName: "", bankAccountNumber: "", bankAccountNumberConfirm: "", bankIfscCode: "", bankName: "" });
  const [returnError, setReturnError] = useState("");
  const [returnSubmitting, setReturnSubmitting] = useState(false);
  const [returnSuccess, setReturnSuccess] = useState(false);

  // Bank details form state (for existing return requests)
  const [bankForm, setBankForm] = useState({ bankAccountName: "", bankAccountNumber: "", bankAccountNumberConfirm: "", bankIfscCode: "", bankName: "" });
  const [bankSaving, setBankSaving] = useState(false);
  const [bankError, setBankError] = useState("");
  const [bankSuccess, setBankSuccess] = useState(false);

  // Cancel return request state
  const [cancelReturnId, setCancelReturnId] = useState<string | null>(null);
  const [cancelReturnSubmitting, setCancelReturnSubmitting] = useState(false);
  const [cancelReturnError, setCancelReturnError] = useState("");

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

  // Auto-verify payment for unconfirmed online orders (callback never fired)
  useEffect(() => {
    if (!order) return;
    const isUnconfirmed =
      order.status === "PENDING" &&
      order.paymentMethod === "ONLINE" &&
      order.paymentId?.startsWith("ORDER_");
    if (!isUnconfirmed) return;

    setPaymentVerifyStatus("checking");
    fetch(`/api/account/orders/${order.id}/verify-payment`)
      .then((res) => res.json())
      .then((data) => {
        setPaymentVerifyStatus(data.status ?? "ERROR");
        if (data.status === "COMPLETED") {
          fetchOrder();
        }
      })
      .catch(() => setPaymentVerifyStatus("ERROR"));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order?.id, order?.status, order?.paymentId]);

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

  const isCodOrder = order?.paymentMethod === "COD";
  const isOnlinePaid = order?.paymentMethod === "ONLINE" && !!order?.paymentId;

  const openCancelModal = () => {
    setCancelStep(1);
    setCancelReason("");
    setCancelBankError("");
    setShowCancelModal(true);
  };

  // Both COD and Online paid = 2 steps (reason → confirm)
  const cancelTotalSteps = 2;

  const handleCancelOrder = async () => {
    if (!order) return;
    setCancelling(true);
    setCancelBankError("");
    try {
      const res = await fetch(`/api/account/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel", reason: cancelReason }),
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data.status === "REQUESTED") {
          // Online paid order — request submitted, awaiting admin approval
          setOrder((prev) => prev ? { ...prev, cancelStatus: "REQUESTED", cancelReason: cancelReason } : prev);
        } else {
          setOrder((prev) => prev ? { ...prev, status: "CANCELLED" } : prev);
        }
        setShowCancelModal(false);
      } else {
        const data = await res.json().catch(() => ({}));
        setCancelBankError(data.error || "Failed to cancel order");
      }
    } catch {
      setCancelBankError("Something went wrong. Please try again.");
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

  const handleCancelReturn = async () => {
    if (!cancelReturnId || !orderId) return;
    setCancelReturnSubmitting(true);
    setCancelReturnError("");
    try {
      const res = await fetch(`/api/account/orders/${orderId}/return`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ returnRequestId: cancelReturnId }),
      });
      if (res.ok) {
        setCancelReturnId(null);
        fetchOrder();
      } else {
        const data = await res.json().catch(() => ({}));
        setCancelReturnError(data.error || "Failed to cancel request");
      }
    } catch {
      setCancelReturnError("Something went wrong. Please try again.");
    } finally {
      setCancelReturnSubmitting(false);
    }
  };

  // Return/Exchange helpers
  const openReturnModal = (type: "RETURN" | "EXCHANGE") => {
    setReturnType(type);
    setReturnStep(1);
    setReturnReason("");
    setReturnDescription("");
    setReturnItems([]);
    setReturnBankForm({ bankAccountName: "", bankAccountNumber: "", bankAccountNumberConfirm: "", bankIfscCode: "", bankName: "" });
    setReturnError("");
    setReturnSuccess(false);
    setShowReturnModal(true);
  };

  const toggleReturnItem = (orderItemId: string, maxQty: number) => {
    setReturnItems((prev) => {
      const exists = prev.find((i) => i.orderItemId === orderItemId);
      if (exists) return prev.filter((i) => i.orderItemId !== orderItemId);
      return [...prev, { orderItemId, quantity: 1 }];
    });
    void maxQty;
  };

  const setReturnItemQty = (orderItemId: string, qty: number) => {
    setReturnItems((prev) => prev.map((i) => i.orderItemId === orderItemId ? { ...i, quantity: qty } : i));
  };

  const returnTotalSteps = (): number => {
    if (returnType === "RETURN" && isCodOrder) return 3; // items → reason → bank details
    return 2; // items → reason (online paid: no bank details, exchange: no bank details)
  };

  const handleReturnSubmit = async () => {
    if (!order) return;
    if (returnType === "RETURN" && isCodOrder) {
      if (!returnBankForm.bankAccountName || !returnBankForm.bankAccountNumber || !returnBankForm.bankIfscCode || !returnBankForm.bankName) {
        setReturnError("Please fill all bank details"); return;
      }
      if (returnBankForm.bankAccountNumber !== returnBankForm.bankAccountNumberConfirm) {
        setReturnError("Account numbers do not match"); return;
      }
    }
    setReturnSubmitting(true);
    setReturnError("");
    try {
      const body: Record<string, unknown> = {
        type: returnType,
        reason: returnReason,
        description: returnDescription || undefined,
        items: returnItems,
        ...(returnType === "RETURN" && isCodOrder ? {
          bankAccountName: returnBankForm.bankAccountName,
          bankAccountNumber: returnBankForm.bankAccountNumber,
          bankIfscCode: returnBankForm.bankIfscCode,
          bankName: returnBankForm.bankName,
        } : {}),
      };
      const res = await fetch(`/api/account/orders/${order.id}/return`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setReturnSuccess(true);
        fetchOrder();
      } else {
        const data = await res.json().catch(() => ({}));
        setReturnError(data.error || "Failed to submit request");
      }
    } catch {
      setReturnError("Something went wrong. Please try again.");
    } finally {
      setReturnSubmitting(false);
    }
  };

  const statusConfig = order ? (STATUS_CONFIG[order.status] || STATUS_CONFIG.PENDING) : STATUS_CONFIG.PENDING;
  const StatusIcon = statusConfig.icon;
  const currentStepIndex = order ? STEPS.indexOf(order.status) : 0;
  const isCancelled = order?.status === "CANCELLED";
  const isRejected = order?.status === "REJECTED";
  const canCancel = order &&
    ["PENDING", "CONFIRMED"].includes(order.status) &&
    order.cancelStatus !== "REQUESTED";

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
  const closedReturn = order.returnRequests.find((r) => r.status === "CLOSED");
  const allReturns = order.returnRequests;
  const hasActiveReturn = !!activeReturn;
  // Non-closed return (includes REFUNDED/COMPLETED) — drives timeline header display
  const visibleReturn = order.returnRequests.find((r) => r.status !== "CLOSED");
  const hasVisibleReturn = !!visibleReturn;

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#FAFAFA]">
        <div className="max-w-4xl mx-auto px-4 py-6">

          <Link href="/account?tab=orders" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#1A1A1A] transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Orders
          </Link>

          {/* ── HEADER CARD ── */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-3">

            {/* Top row: order # + badges + cancel */}
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-semibold text-[#1A1A1A]">
                    Order #{order.orderNumber.slice(-8).toUpperCase()}
                  </h1>
                  <button onClick={copyOrderNumber} className="text-gray-400 hover:text-gray-600 transition-colors" title="Copy full order ID">
                    {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(order.createdAt)}</p>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium ${statusConfig.bg} ${statusConfig.color}`}>
                  <StatusIcon className="w-3.5 h-3.5" />
                  {statusConfig.label}
                </div>
                <span className={`text-xs font-medium px-2.5 py-1.5 rounded-full ${paymentInfo.className}`}>
                  {order.paymentMethod === "COD" ? "COD" : order.paymentId ? "Paid" : "Unpaid"}
                </span>
                {canCancel && (
                  <button
                    onClick={openCancelModal}
                    className="text-xs text-red-500 hover:text-red-600 font-medium border border-red-200 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>

            {/* ── PAYMENT VERIFICATION BANNER ── */}
            {(order.status === "PENDING" && order.paymentMethod === "ONLINE" && order.paymentId?.startsWith("ORDER_")) ||
             (paymentVerifyStatus !== "idle" && paymentVerifyStatus !== "NOT_APPLICABLE") ? (
              <div className="mt-3">
                {paymentVerifyStatus === "checking" && (
                  <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
                    <Loader2 className="w-3.5 h-3.5 text-amber-500 animate-spin shrink-0" />
                    <p className="text-xs text-amber-700 font-medium">Verifying your payment...</p>
                  </div>
                )}
                {paymentVerifyStatus === "COMPLETED" && (
                  <div className="flex items-center gap-2.5 bg-green-50 border border-green-200 rounded-xl px-3 py-2.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" />
                    <p className="text-xs text-green-700 font-medium">Payment confirmed! Your order is being processed.</p>
                  </div>
                )}
                {paymentVerifyStatus === "PENDING" && (
                  <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
                    <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-amber-700 font-medium">Payment is being processed. This may take a few minutes.</p>
                      <p className="text-[11px] text-amber-600 mt-0.5">
                        If you have any concerns, contact{" "}
                        <a href="mailto:support@cactovea.com" className="underline">support@cactovea.com</a>
                      </p>
                    </div>
                  </div>
                )}
                {paymentVerifyStatus === "FAILED" && (
                  <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
                    <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-red-700 font-medium">Payment could not be verified. If amount was deducted, contact support.</p>
                      <p className="text-[11px] text-red-600 mt-0.5">
                        <a href="mailto:support@cactovea.com" className="underline">support@cactovea.com</a>
                      </p>
                    </div>
                  </div>
                )}
                {paymentVerifyStatus === "ERROR" && (
                  <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <p className="text-xs text-amber-700">
                      Could not verify payment status. If you were charged, please contact{" "}
                      <a href="mailto:support@cactovea.com" className="underline font-medium">support@cactovea.com</a>
                    </p>
                  </div>
                )}
              </div>
            ) : null}

            {/* ── CANCEL REQUEST BANNER ── */}
            {order.cancelStatus === "REQUESTED" && (
              <div className="mt-3 flex items-start gap-2.5 bg-orange-50 border border-orange-200 rounded-xl px-3 py-2.5">
                <Clock className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-orange-700 font-medium">Cancellation request submitted — awaiting admin approval.</p>
                  {order.cancelReason && (
                    <p className="text-[11px] text-orange-600 mt-0.5">Reason: {order.cancelReason}</p>
                  )}
                  <p className="text-[11px] text-orange-500 mt-0.5">
                    Your order has not been cancelled yet. We will notify you once the request is reviewed.
                  </p>
                </div>
              </div>
            )}
            {order.cancelStatus === "REJECTED" && (
              <div className="mt-3 flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
                <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-red-700 font-medium">Cancellation request was not approved.</p>
                  <p className="text-[11px] text-red-600 mt-0.5">
                    Your order is still active. Contact <a href="mailto:support@cactovea.com" className="underline">support@cactovea.com</a> for help.
                  </p>
                </div>
              </div>
            )}

            {/* ── TIMELINE ── */}
            {!isCancelled && !isRejected && (
              <div className="mt-5">

                {/* Return Timeline — when any non-closed return exists (including refunded/completed) */}
                {hasVisibleReturn && (() => {
                  const ret = visibleReturn!;
                  const isReturnType = ret.type === "RETURN";
                  const returnSteps = isReturnType ? RETURN_STEPS_RETURN : RETURN_STEPS_EXCHANGE;
                  const returnStepLabels: Record<string, string> = {
                    OPEN: "Request\nOpened", PICKUP_SCHEDULED: "Pickup\nScheduled",
                    PICKED_UP: "Picked\nUp", RECEIVED: "Received",
                    REFUNDED: "Refunded", NEW_SHIPPED: "New Item\nShipped", COMPLETED: "Completed",
                  };
                  const currentReturnIdx = returnSteps.indexOf(ret.status);
                  const returnColor = isReturnType ? "bg-orange-500 border-orange-500" : "bg-blue-500 border-blue-500";
                  const returnLineColor = isReturnType ? "bg-orange-500" : "bg-blue-500";
                  return (
                    <>
                      <div className="flex items-center gap-2 mb-3">
                        {isReturnType
                          ? <RotateCcw className="w-3.5 h-3.5 text-orange-500" />
                          : <ArrowLeftRight className="w-3.5 h-3.5 text-blue-500" />}
                        <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">
                          {isReturnType ? "Return" : "Exchange"} Status
                        </span>
                      </div>
                      <div className="flex items-start justify-between relative">
                        <div className="absolute left-0 right-0 top-3.5 h-0.5 bg-gray-200" />
                        <div
                          className={`absolute left-0 top-3.5 h-0.5 ${returnLineColor} transition-all duration-500`}
                          style={{ width: `${Math.max(0, currentReturnIdx) / (returnSteps.length - 1) * 100}%` }}
                        />
                        {returnSteps.map((step, i) => {
                          const isActive = i <= currentReturnIdx;
                          const isCurrent = i === currentReturnIdx;
                          const historyEntry = ret.statusHistory?.find(h => h.status === step);
                          return (
                            <div key={step} className="relative flex flex-col items-center z-10">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all
                                ${isActive ? `${returnColor} text-white` : "bg-white border-gray-300 text-gray-400"}
                                ${isCurrent ? "ring-4 ring-gray-100" : ""}`}
                              >
                                {isActive ? <Check className="w-3.5 h-3.5" /> : <span className="text-[10px] font-medium">{i + 1}</span>}
                              </div>
                              <span className={`text-[9px] mt-1.5 font-medium text-center leading-tight whitespace-pre-line max-w-[50px] ${isActive ? "text-[#1A1A1A]" : "text-gray-400"}`}>
                                {returnStepLabels[step] || step}
                              </span>
                              {historyEntry && (
                                <span className="text-[8px] text-gray-400 text-center mt-0.5 leading-tight max-w-[54px]">
                                  {new Date(historyEntry.changedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                                  <br />
                                  {new Date(historyEntry.changedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}

                {/* Order Timeline — only when all returns are closed (or no returns) */}
                {!hasVisibleReturn && (
                  <>
                    <div className="flex items-center justify-between relative">
                      <div className="absolute left-0 right-0 top-3.5 h-0.5 bg-gray-200" />
                      <div
                        className="absolute left-0 top-3.5 h-0.5 bg-[#1A1A1A] transition-all duration-500"
                        style={{ width: `${Math.max(0, currentStepIndex) / (STEPS.length - 1) * 100}%` }}
                      />
                      {STEPS.map((step, i) => {
                        const isActive = i <= currentStepIndex;
                        const isCurrent = i === currentStepIndex;
                        return (
                          <div key={step} className="relative flex flex-col items-center z-10">
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all
                              ${isActive ? "bg-[#1A1A1A] border-[#1A1A1A] text-white" : "bg-white border-gray-300 text-gray-400"}
                              ${isCurrent ? "ring-4 ring-gray-100" : ""}`}
                            >
                              {isActive ? <Check className="w-3.5 h-3.5" /> : <span className="text-[10px] font-medium">{i + 1}</span>}
                            </div>
                            <span className={`text-[10px] mt-1.5 font-medium ${isActive ? "text-[#1A1A1A]" : "text-gray-400"}`}>
                              {STEP_LABELS[step]}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Closed return log */}
                    {closedReturn && (
                      <div className="mt-4 flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5">
                        <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-red-600">
                            {closedReturn.adminNote === "Cancelled by customer"
                              ? `${closedReturn.type === "RETURN" ? "Return" : "Exchange"} Request Cancelled by You`
                              : `${closedReturn.type === "RETURN" ? "Return" : "Exchange"} Request Closed by Admin`}
                          </p>
                          <p className="text-[10px] text-red-400 mt-0.5">{formatDateTime(closedReturn.updatedAt)}</p>
                          {closedReturn.adminNote && closedReturn.adminNote !== "Cancelled by customer" && (
                            <p className="text-xs text-red-500 mt-0.5">Reason: {closedReturn.adminNote}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}

              </div>
            )}
          </div>

          {/* ── RETURN / EXCHANGE CARDS ── */}
          {allReturns.length > 0 && (
            <div className="space-y-3 mb-3">
              {allReturns.map((ret) => {
                const isReturn = ret.type === "RETURN";
                const isClosed = ret.status === "CLOSED";
                const needsBankDetails = isReturn && ret.refundMethod === "BANK_TRANSFER" && !ret.bankAccountNumber && !isClosed;

                return (
                  <div key={ret.id} className="bg-white rounded-2xl border border-gray-100 p-4">

                    {/* Header row */}
                    <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                      <div className="flex items-center gap-1.5">
                        {isReturn
                          ? <RotateCcw className="w-4 h-4 text-orange-500" />
                          : <ArrowLeftRight className="w-4 h-4 text-blue-500" />}
                        <span className="text-sm font-medium text-[#1A1A1A]">
                          {isReturn ? "Return Request" : "Exchange Request"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                          isClosed ? "text-gray-500 bg-gray-100" :
                          ret.status === "REFUNDED" || ret.status === "COMPLETED" ? "text-green-600 bg-green-50" :
                          "text-orange-600 bg-orange-50"
                        }`}>
                          {RETURN_STEP_LABELS[ret.status] || ret.status}
                        </span>
                        {["OPEN", "PICKUP_SCHEDULED"].includes(ret.status) && (
                          <button
                            onClick={() => { setCancelReturnId(ret.id); setCancelReturnError(""); }}
                            className="text-xs text-red-500 hover:text-red-600 font-medium border border-red-200 px-2.5 py-1 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Reason + description */}
                    <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs mb-3">
                      <span className="text-gray-500">Reason: <span className="text-[#1A1A1A] font-medium">{REASON_LABELS[ret.reason] || ret.reason}</span></span>
                      {ret.description && <span className="text-gray-400">{ret.description}</span>}
                    </div>

                    {/* Items — horizontal pill chips */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {ret.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2 py-1.5">
                          {item.orderItem.product.images[0] && (
                            <img src={item.orderItem.product.images[0].url} alt="" className="w-8 h-8 rounded object-cover shrink-0" />
                          )}
                          <div>
                            <p className="text-[10px] font-medium text-[#1A1A1A] max-w-[120px] truncate">{item.orderItem.product.name}</p>
                            <p className="text-[9px] text-gray-400">
                              {item.orderItem.variant ? `${item.orderItem.variant.colorName} · ` : ""}Qty {item.quantity}
                            </p>
                          </div>
                        </div>
                      ))}
                      {/* Exchange arrow + new product */}
                      {!isReturn && ret.exchangeProduct && (
                        <>
                          <div className="flex items-center self-center text-gray-300">
                            <ArrowLeftRight className="w-3 h-3" />
                          </div>
                          <div className="flex items-center gap-1.5 bg-blue-50 rounded-lg px-2 py-1.5">
                            {ret.exchangeProduct.images[0] && (
                              <img src={ret.exchangeProduct.images[0].url} alt="" className="w-8 h-8 rounded object-cover shrink-0" />
                            )}
                            <div>
                              <p className="text-[10px] font-medium text-[#1A1A1A] max-w-[120px] truncate">{ret.exchangeProduct.name}</p>
                              {ret.exchangeVariant && <p className="text-[9px] text-gray-400">{ret.exchangeVariant.colorName}</p>}
                            </div>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Refund info (compact row) */}
                    {isReturn && ret.refundAmount && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 bg-gray-50 rounded-lg px-3 py-2 mb-3 text-xs">
                        <span className="text-gray-500">Refund: <span className="text-[#1A1A1A] font-medium">{formatPrice(ret.refundAmount)}</span></span>
                        <span className="text-gray-400">via {ret.refundMethod === "ORIGINAL" ? "Original method" : "Bank transfer"}</span>
                        {ret.refundStatus && (
                          <span className={`font-medium ${
                            ret.refundStatus === "COMPLETED" ? "text-green-600" :
                            ret.refundStatus === "FAILED" ? "text-red-600" : "text-orange-600"
                          }`}>{ret.refundStatus}</span>
                        )}
                        {ret.refundId && <span className="text-gray-400 font-mono text-[10px]">ID: {ret.refundId}</span>}
                      </div>
                    )}

                    {/* Pickup / Tracking */}
                    {(ret.pickupDate || ret.pickupAwb || ret.exchangeShipmentId || (ret.priceDifference && Number(ret.priceDifference) !== 0)) && (
                      <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-gray-500 mb-3">
                        {ret.pickupDate && <span>Pickup: {formatDate(ret.pickupDate)}</span>}
                        {ret.pickupAwb && <span>Return tracking: <span className="font-mono">{ret.pickupAwb}</span></span>}
                        {ret.exchangeShipmentId && <span>New item tracking: <span className="font-mono">{ret.exchangeShipmentId}</span></span>}
                        {ret.priceDifference && Number(ret.priceDifference) !== 0 && (
                          <span>Price diff: {Number(ret.priceDifference) > 0 ? `+${formatPrice(ret.priceDifference)}` : formatPrice(ret.priceDifference)}</span>
                        )}
                      </div>
                    )}

                    {/* Admin note (closed by admin) */}
                    {isClosed && ret.adminNote && ret.adminNote !== "Cancelled by customer" && (
                      <div className="flex items-start gap-2 bg-red-50 rounded-lg px-3 py-2 mb-3">
                        <AlertCircle className="w-3.5 h-3.5 text-red-400 mt-0.5 shrink-0" />
                        <p className="text-xs text-red-600">{ret.adminNote}</p>
                      </div>
                    )}

                    {/* Closed log */}
                    {isClosed && (
                      <div className="flex items-center gap-2 border-t border-gray-100 pt-3">
                        <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                        <p className="text-xs font-medium text-red-500">
                          {ret.adminNote === "Cancelled by customer" ? "You cancelled this request" : "Request Closed by Admin"}
                        </p>
                        <span className="text-[10px] text-gray-400 ml-auto">{formatDateTime(ret.updatedAt)}</span>
                      </div>
                    )}

                    {/* Bank Details Form (COD return) */}
                    {needsBankDetails && !bankSuccess && (
                      <div className="border-t border-gray-100 pt-3 mt-3">
                        <div className="flex items-center gap-2 mb-2">
                          <Building2 className="w-3.5 h-3.5 text-gray-400" />
                          <h3 className="text-xs font-medium text-[#1A1A1A]">Bank Details for Refund</h3>
                        </div>
                        <p className="text-[11px] text-gray-500 mb-2">Provide your bank details so we can transfer your refund.</p>
                        {bankError && <div className="bg-red-50 text-red-600 px-3 py-2 rounded-lg text-xs mb-2">{bankError}</div>}
                        <div className="space-y-2">
                          <input type="text" placeholder="Account Holder Name" value={bankForm.bankAccountName} onChange={(e) => setBankForm({ ...bankForm, bankAccountName: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7C9082]" />
                          <input type="text" placeholder="Account Number" value={bankForm.bankAccountNumber} onChange={(e) => setBankForm({ ...bankForm, bankAccountNumber: e.target.value.replace(/\D/g, "") })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7C9082]" />
                          <input type="text" placeholder="Confirm Account Number" value={bankForm.bankAccountNumberConfirm} onChange={(e) => setBankForm({ ...bankForm, bankAccountNumberConfirm: e.target.value.replace(/\D/g, "") })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7C9082]" />
                          <input type="text" placeholder="IFSC Code" value={bankForm.bankIfscCode} onChange={(e) => setBankForm({ ...bankForm, bankIfscCode: e.target.value.toUpperCase() })} maxLength={11} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7C9082]" />
                          <input type="text" placeholder="Bank Name" value={bankForm.bankName} onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7C9082]" />
                          <button onClick={() => handleBankDetailsSubmit(ret.id)} disabled={bankSaving} className="w-full py-2 bg-[#1A1A1A] text-white text-xs font-medium rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-60">
                            {bankSaving ? "Saving..." : "Save Bank Details"}
                          </button>
                        </div>
                      </div>
                    )}
                    {bankSuccess && needsBankDetails && (
                      <div className="border-t border-gray-100 pt-3 mt-3">
                        <div className="bg-green-50 text-green-600 px-3 py-2 rounded-lg text-xs flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Bank details saved successfully!
                        </div>
                      </div>
                    )}

                    {/* Bank details already submitted */}
                    {ret.bankAccountNumber && ret.refundMethod === "BANK_TRANSFER" && (
                      <div className="border-t border-gray-100 pt-3 mt-3">
                        <p className="text-[11px] text-gray-500">
                          Bank: {ret.bankName} (****{ret.bankAccountNumber.slice(-4)}) · IFSC: {ret.bankIfscCode} · {ret.bankAccountName}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ── INFO CARDS ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">

              {/* Order Summary (Price + Payment merged) */}
              <div className="bg-white rounded-2xl border border-gray-100 p-4">
                <h2 className="text-sm font-semibold text-[#1A1A1A] mb-3">Order Summary</h2>
                <div className="space-y-2 text-xs">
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
                  <div className="border-t border-gray-100 pt-2 flex justify-between">
                    <span className="font-semibold text-[#1A1A1A] text-sm">Total</span>
                    <span className="font-bold text-[#1A1A1A] text-sm">{formatPrice(total)}</span>
                  </div>
                </div>
                {/* Payment */}
                <div className="border-t border-gray-100 mt-3 pt-3 flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${order.paymentMethod === "COD" ? "bg-amber-50" : "bg-blue-50"}`}>
                    {order.paymentMethod === "COD"
                      ? <Banknote className="w-3.5 h-3.5 text-amber-600" />
                      : <CreditCard className="w-3.5 h-3.5 text-blue-600" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#1A1A1A]">{paymentInfo.label}</p>
                    {order.paymentId && (
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        Transaction ID: <span className="font-mono break-all">{order.paymentId}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Rejection Refund Info — online paid order rejected */}
              {isRejected && isOnlinePaid && (
                <div className="bg-red-50 rounded-2xl border border-red-100 p-4">
                  <h2 className="text-sm font-semibold text-red-700 mb-2 flex items-center gap-1.5">
                    <XCircle className="w-3.5 h-3.5 text-red-500" />
                    Order Rejected — Refund
                  </h2>
                  <div className="space-y-1.5 text-xs">
                    {order.rejectReason && (
                      <div className="flex justify-between gap-2">
                        <span className="text-gray-500 shrink-0">Reason</span>
                        <span className="text-[#1A1A1A] text-right">{order.rejectReason}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-500">Refund Amount</span>
                      <span className="font-semibold text-[#1A1A1A]">{formatPrice(order.total)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Method</span>
                      <span className="text-[#1A1A1A]">Original Payment</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Status</span>
                      <span className={`font-medium ${
                        order.rejectRefundStatus === "COMPLETED" ? "text-green-600" :
                        order.rejectRefundStatus === "FAILED" ? "text-red-600" :
                        order.rejectRefundStatus === "PROCESSING" ? "text-amber-600" :
                        "text-gray-500"
                      }`}>
                        {order.rejectRefundStatus === "COMPLETED" ? "Refunded"
                          : order.rejectRefundStatus === "PROCESSING" ? "Processing (5–7 days)"
                          : order.rejectRefundStatus === "FAILED" ? "Failed — Contact Support"
                          : "Pending"}
                      </span>
                    </div>
                    {order.rejectRefundId && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Refund ID</span>
                        <span className="font-mono text-[10px] text-[#1A1A1A]">{order.rejectRefundId}</span>
                      </div>
                    )}
                  </div>
                  {(!order.rejectRefundStatus || order.rejectRefundStatus === "PROCESSING") && (
                    <p className="text-[10px] text-gray-500 mt-2">Refund will be credited to your original payment method within 5–7 business days.</p>
                  )}
                  {order.rejectRefundStatus === "FAILED" && (
                    <p className="text-[10px] text-red-600 mt-2">
                      Contact <a href="mailto:support@cactovea.com" className="underline">support@cactovea.com</a>
                    </p>
                  )}
                </div>
              )}

              {/* Cancellation Refund Info — approved online cancellation */}
              {isCancelled && order.cancelStatus === "APPROVED" && isOnlinePaid && (
                <div className={`rounded-2xl border p-4 ${
                  order.cancelRefundStatus === "COMPLETED"
                    ? "bg-green-50 border-green-100"
                    : order.cancelRefundStatus === "FAILED"
                    ? "bg-red-50 border-red-100"
                    : "bg-blue-50 border-blue-100"
                }`}>
                  <h2 className={`text-sm font-semibold mb-2 flex items-center gap-1.5 ${
                    order.cancelRefundStatus === "COMPLETED" ? "text-green-700"
                    : order.cancelRefundStatus === "FAILED" ? "text-red-700"
                    : "text-blue-700"
                  }`}>
                    {order.cancelRefundStatus === "COMPLETED"
                      ? <><CheckCircle2 className="w-3.5 h-3.5" /> Refund Completed</>
                      : order.cancelRefundStatus === "FAILED"
                      ? <><XCircle className="w-3.5 h-3.5" /> Refund Failed</>
                      : <><Clock className="w-3.5 h-3.5" /> Refund Initiated</>
                    }
                  </h2>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Amount</span>
                      <span className="font-semibold text-[#1A1A1A]">{formatPrice(order.total)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Method</span>
                      <span className="text-[#1A1A1A]">Original Payment (PhonePe)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Status</span>
                      <span className={`font-medium ${
                        order.cancelRefundStatus === "COMPLETED" ? "text-green-600"
                        : order.cancelRefundStatus === "FAILED" ? "text-red-600"
                        : "text-blue-600"
                      }`}>
                        {order.cancelRefundStatus === "COMPLETED" ? "Refunded"
                          : order.cancelRefundStatus === "FAILED" ? "Failed — Contact Support"
                          : "Processing (5–7 days)"}
                      </span>
                    </div>
                    {order.cancelRefundId && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Refund ID</span>
                        <span className="font-mono text-[10px] text-[#1A1A1A]">{order.cancelRefundId}</span>
                      </div>
                    )}
                  </div>
                  {order.cancelRefundStatus !== "COMPLETED" && order.cancelRefundStatus !== "FAILED" && (
                    <p className="text-[10px] text-gray-500 mt-2">
                      Refund will be credited to your original payment method within 5–7 business days.
                    </p>
                  )}
                  {order.cancelRefundStatus === "FAILED" && (
                    <p className="text-[10px] text-red-600 mt-2">
                      Contact <a href="mailto:support@cactovea.com" className="underline">support@cactovea.com</a> for help.
                    </p>
                  )}
                </div>
              )}

              {/* Rejection Info — COD order rejected */}
              {isRejected && isCodOrder && (
                <div className="bg-red-50 rounded-2xl border border-red-100 p-4">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <XCircle className="w-3.5 h-3.5 text-red-500" />
                    <h2 className="text-sm font-semibold text-red-700">Order Rejected</h2>
                  </div>
                  {order.rejectReason && <p className="text-xs text-gray-600 mb-1">Reason: {order.rejectReason}</p>}
                  <p className="text-xs text-gray-500">COD order — no payment was collected.</p>
                </div>
              )}

              {/* Delivery Address */}
              {order.shippingAddress && (
                <div className="bg-white rounded-2xl border border-gray-100 p-4">
                  <h2 className="text-sm font-semibold text-[#1A1A1A] mb-2 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    Delivery Address
                  </h2>
                  <div className="text-xs text-gray-600 space-y-0.5">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="font-medium text-[#1A1A1A]">{order.shippingAddress.name}</span>
                      <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500 uppercase">{order.shippingAddress.type}</span>
                    </div>
                    <p>{order.shippingAddress.line1}{order.shippingAddress.locality && `, ${order.shippingAddress.locality}`}</p>
                    <p>{order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}</p>
                    {order.shippingAddress.landmark && (
                      <p className="text-gray-400">Near: {order.shippingAddress.landmark}</p>
                    )}
                    <p className="text-gray-500 flex items-center gap-1 mt-1">
                      <Phone className="w-3 h-3" /> {order.shippingAddress.phone}
                    </p>
                  </div>
                </div>
              )}

              {/* Return / Exchange Buttons */}
              {order.status === "DELIVERED" && (() => {
                const eligibleItems = order.items.filter((i) => i.product.hasReturnPolicy);
                // Hide if any non-closed return exists (active, refunded, or completed)
                const anyNonClosedReturn = allReturns.find((r) => r.status !== "CLOSED");
                if (anyNonClosedReturn) return null;
                if (eligibleItems.length === 0) return (
                  <div className="bg-white rounded-2xl border border-gray-100 p-4">
                    <h2 className="text-sm font-semibold text-[#1A1A1A] mb-1 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      Need Help?
                    </h2>
                    <p className="text-xs text-gray-500 mb-2">Not eligible for returns or exchanges. Contact us for any issues.</p>
                    <a href="mailto:support@cactovea.com" className="text-xs font-medium text-[#1A1A1A] underline hover:no-underline">support@cactovea.com</a>
                  </div>
                );
                return (
                  <div className="bg-white rounded-2xl border border-gray-100 p-4">
                    <h2 className="text-sm font-semibold text-[#1A1A1A] mb-0.5 flex items-center gap-1.5">
                      <RotateCcw className="w-3.5 h-3.5 text-gray-400" />
                      Returns & Exchange
                    </h2>
                    <p className="text-[10px] text-gray-400 mb-3">
                      {eligibleItems[0].product.returnPeriod
                        ? `Eligible within ${eligibleItems[0].product.returnPeriod} days of delivery`
                        : "Eligible for return or exchange"}
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openReturnModal("RETURN")}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 border border-[#1A1A1A] text-[#1A1A1A] text-xs font-medium rounded-xl hover:bg-gray-50 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Return
                      </button>
                      <button
                        onClick={() => openReturnModal("EXCHANGE")}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-[#1A1A1A] text-white text-xs font-medium rounded-xl hover:bg-gray-800 transition-colors"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" /> Exchange
                      </button>
                    </div>
                  </div>
                );
              })()}

          </div>

          {/* ── ORDER ITEMS ── */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <h2 className="text-sm font-semibold text-[#1A1A1A] mb-3">
              Items ({order.items.reduce((a, i) => a + i.quantity, 0)})
            </h2>
            <div className="space-y-3">
              {order.items.map((item) => {
                const image = item.variant?.images?.[0]?.url || item.product.images?.[0]?.url;
                return (
                  <div key={item.id} className="flex gap-3 p-3 rounded-xl bg-gray-50">
                    {image && (
                      <img
                        src={image}
                        alt={item.product.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <Link href={`/${item.product.slug}`}>
                        <p className="text-sm font-medium text-[#1A1A1A] hover:underline leading-snug">
                          {item.product.name}
                        </p>
                      </Link>
                      {item.variant && (
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {item.variant.colorCode && (
                            <span
                              className="w-3 h-3 rounded-full border border-gray-200 shrink-0"
                              style={{ backgroundColor: item.variant.colorCode }}
                            />
                          )}
                          <p className="text-xs text-gray-500">{item.variant.colorName}</p>
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-400">Qty: {item.quantity}</span>
                        <span className="text-sm font-semibold text-[#1A1A1A]">
                          {formatPrice(item.price)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>

      {/* ── CANCEL ORDER MODAL ── */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">

            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="text-base font-semibold text-[#1A1A1A]">Cancel Order</h3>
                <p className="text-xs text-gray-400 mt-0.5">Step {cancelStep} of {cancelTotalSteps}</p>
              </div>
              <button onClick={() => setShowCancelModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-3">

              {/* ── STEP 1: Cancellation Reason ── */}
              {cancelStep === 1 && (
                <>
                  <p className="text-sm font-medium text-[#1A1A1A]">Why do you want to cancel?</p>
                  {["I changed my mind", "Ordered by mistake", "Found a better price elsewhere", "Delivery time too long", "Other"].map((r) => (
                    <label key={r} className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition-colors ${cancelReason === r ? "border-[#1A1A1A] bg-gray-50" : "border-gray-200 hover:border-gray-300"}`}>
                      <input type="radio" name="cancelReason" value={r} checked={cancelReason === r} onChange={() => setCancelReason(r)} className="h-4 w-4 text-[#1A1A1A] focus:ring-[#7C9082]" />
                      <span className="text-sm text-[#1A1A1A]">{r}</span>
                    </label>
                  ))}
                </>
              )}

              {/* ── STEP 2: Confirm ── */}
              {cancelStep === 2 && (
                <>
                  {isOnlinePaid ? (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-amber-700">Cancellation Request</p>
                        <p className="text-xs text-amber-600 mt-1">
                          Since your payment of <span className="font-semibold">{formatPrice(order!.total)}</span> was already processed, your cancellation request will be reviewed by our team. Once approved, the refund will be credited within 5–7 business days.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">No Refund Applicable</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Since this is a Cash on Delivery order and payment hasn&apos;t been made yet, no refund will be processed.
                        </p>
                      </div>
                    </div>
                  )}
                  {cancelReason && <p className="text-xs text-gray-400">Reason: {cancelReason}</p>}
                  {cancelBankError && (
                    <div className="bg-red-50 text-red-600 px-3 py-2 rounded-lg text-xs">{cancelBankError}</div>
                  )}
                </>
              )}

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center gap-3">
              <button
                onClick={() => {
                  if (cancelStep === 1) setShowCancelModal(false);
                  else setCancelStep(1);
                }}
                disabled={cancelling}
                className="text-sm border border-gray-200 px-4 py-2.5 rounded-xl hover:bg-gray-50 transition-colors"
              >
                {cancelStep === 1 ? "Keep Order" : "Back"}
              </button>

              {cancelStep < cancelTotalSteps ? (
                <button
                  onClick={() => setCancelStep(2)}
                  disabled={!cancelReason}
                  className="flex-1 py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-40"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleCancelOrder}
                  disabled={cancelling}
                  className="flex-1 py-2.5 bg-red-500 text-white text-sm font-medium rounded-xl hover:bg-red-600 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {cancelling ? <><Loader2 className="w-4 h-4 animate-spin" /> Cancelling...</> : "Confirm Cancellation"}
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* ── RETURN / EXCHANGE MODAL ── */}
      {showReturnModal && order && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden max-h-[90vh] flex flex-col">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
              <div>
                <h3 className="text-base font-semibold text-[#1A1A1A]">
                  {returnType === "RETURN" ? "Return Item" : "Exchange Item"}
                </h3>
                {!returnSuccess && (
                  <p className="text-xs text-gray-400 mt-0.5">Step {returnStep} of {returnTotalSteps()}</p>
                )}
              </div>
              <button onClick={() => setShowReturnModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-6 py-5 space-y-4">

              {/* Success */}
              {returnSuccess ? (
                <div className="text-center py-6 space-y-3">
                  <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7 text-green-500" />
                  </div>
                  <p className="text-base font-medium text-[#1A1A1A]">Request Submitted!</p>
                  <p className="text-sm text-gray-500">
                    Your {returnType === "RETURN" ? "return" : "exchange"} request has been submitted. Our team will contact you within 24–48 hours.
                  </p>
                  <button onClick={() => setShowReturnModal(false)} className="mt-2 px-6 py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors">
                    Done
                  </button>
                </div>
              ) : (
                <>
                  {/* ── STEP 1: Select Items ── */}
                  {returnStep === 1 && (
                    <>
                      <p className="text-sm font-medium text-[#1A1A1A]">Which item(s) do you want to {returnType === "RETURN" ? "return" : "exchange"}?</p>
                      {order.items.filter((i) => i.product.hasReturnPolicy).map((item) => {
                        const image = item.variant?.images?.[0]?.url || item.product.images?.[0]?.url;
                        const selected = returnItems.find((r) => r.orderItemId === item.id);
                        return (
                          <div key={item.id} className={`border rounded-xl p-3 transition-colors ${selected ? "border-[#1A1A1A] bg-gray-50" : "border-gray-200"}`}>
                            <label className="flex items-center gap-3 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={!!selected}
                                onChange={() => toggleReturnItem(item.id, item.quantity)}
                                className="h-4 w-4 rounded border-gray-300 text-[#1A1A1A] focus:ring-[#7C9082]"
                              />
                              {image && <img src={image} alt={item.product.name} className="w-12 h-12 rounded-lg object-cover shrink-0" />}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-[#1A1A1A] truncate">{item.product.name}</p>
                                {item.variant && <p className="text-xs text-gray-500">{item.variant.colorName}</p>}
                                <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                              </div>
                            </label>
                            {selected && item.quantity > 1 && (
                              <div className="mt-2 ml-7 flex items-center gap-2">
                                <span className="text-xs text-gray-500">Qty to {returnType === "RETURN" ? "return" : "exchange"}:</span>
                                <select
                                  value={selected.quantity}
                                  onChange={(e) => setReturnItemQty(item.id, Number(e.target.value))}
                                  className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#7C9082]"
                                >
                                  {Array.from({ length: item.quantity }, (_, i) => i + 1).map((q) => (
                                    <option key={q} value={q}>{q}</option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </>
                  )}

                  {/* ── STEP 2: Reason ── */}
                  {returnStep === 2 && (
                    <>
                      <p className="text-sm font-medium text-[#1A1A1A]">What is the reason?</p>
                      {["defective", "damaged", "wrong_item", "not_as_described", "size_issue", "other"].map((r) => (
                        <label key={r} className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition-colors ${returnReason === r ? "border-[#1A1A1A] bg-gray-50" : "border-gray-200 hover:border-gray-300"}`}>
                          <input type="radio" name="returnReason" value={r} checked={returnReason === r} onChange={() => setReturnReason(r)} className="h-4 w-4 text-[#1A1A1A] focus:ring-[#7C9082]" />
                          <span className="text-sm text-[#1A1A1A]">{
                            { defective: "Product Defective", damaged: "Product Damaged", wrong_item: "Wrong Item Received", not_as_described: "Not as Described", size_issue: "Size Issue", other: "Other" }[r]
                          }</span>
                        </label>
                      ))}
                      <textarea
                        placeholder="Additional details (optional)"
                        value={returnDescription}
                        onChange={(e) => setReturnDescription(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] resize-none"
                      />
                      {/* For online paid RETURN: show refund info */}
                      {returnType === "RETURN" && isOnlinePaid && (
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                          <p className="text-xs text-blue-600">
                            Refund of <span className="font-semibold">{formatPrice(returnItems.reduce((s, ri) => {
                              const item = order.items.find((i) => i.id === ri.orderItemId);
                              return s + (item ? Number(item.price) * ri.quantity : 0);
                            }, 0))}</span> will be credited to your original payment method within 5–7 business days after we receive the item.
                          </p>
                        </div>
                      )}
                    </>
                  )}

                  {/* ── STEP 3: Bank Details (COD return only) ── */}
                  {returnStep === 3 && returnType === "RETURN" && isCodOrder && (
                    <>
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-gray-400" />
                        <p className="text-sm font-medium text-[#1A1A1A]">Bank Account for Refund</p>
                      </div>
                      <p className="text-xs text-gray-500">
                        Refund of <span className="font-semibold">{formatPrice(returnItems.reduce((s, ri) => {
                          const item = order.items.find((i) => i.id === ri.orderItemId);
                          return s + (item ? Number(item.price) * ri.quantity : 0);
                        }, 0))}</span> will be transferred to this account within 5–7 business days.
                      </p>
                      <input type="text" placeholder="Account Holder Name *" value={returnBankForm.bankAccountName} onChange={(e) => setReturnBankForm({ ...returnBankForm, bankAccountName: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082]" />
                      <input type="text" placeholder="Account Number *" value={returnBankForm.bankAccountNumber} onChange={(e) => setReturnBankForm({ ...returnBankForm, bankAccountNumber: e.target.value.replace(/\D/g, "") })} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082]" />
                      <input type="text" placeholder="Confirm Account Number *" value={returnBankForm.bankAccountNumberConfirm} onChange={(e) => setReturnBankForm({ ...returnBankForm, bankAccountNumberConfirm: e.target.value.replace(/\D/g, "") })} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082]" />
                      <input type="text" placeholder="IFSC Code *" value={returnBankForm.bankIfscCode} onChange={(e) => setReturnBankForm({ ...returnBankForm, bankIfscCode: e.target.value.toUpperCase() })} maxLength={11} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082]" />
                      <input type="text" placeholder="Bank Name *" value={returnBankForm.bankName} onChange={(e) => setReturnBankForm({ ...returnBankForm, bankName: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082]" />
                    </>
                  )}

                  {returnError && (
                    <div className="bg-red-50 text-red-600 px-3 py-2 rounded-lg text-xs">{returnError}</div>
                  )}
                </>
              )}
            </div>

            {/* Footer */}
            {!returnSuccess && (
              <div className="px-6 py-4 border-t border-gray-100 flex items-center gap-3 shrink-0">
                <button
                  onClick={() => {
                    if (returnStep === 1) setShowReturnModal(false);
                    else setReturnStep((s) => (s - 1) as 1 | 2 | 3);
                  }}
                  disabled={returnSubmitting}
                  className="text-sm border border-gray-200 px-4 py-2.5 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  {returnStep === 1 ? "Cancel" : "Back"}
                </button>

                {returnStep < returnTotalSteps() ? (
                  <button
                    onClick={() => setReturnStep((s) => (s + 1) as 1 | 2 | 3)}
                    disabled={
                      (returnStep === 1 && returnItems.length === 0) ||
                      (returnStep === 2 && !returnReason)
                    }
                    className="flex-1 py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-40"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={handleReturnSubmit}
                    disabled={returnSubmitting || (returnStep === 2 && !returnReason)}
                    className="flex-1 py-2.5 bg-[#5C7A65] text-white text-sm font-medium rounded-xl hover:bg-[#4a6452] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {returnSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : `Submit ${returnType === "RETURN" ? "Return" : "Exchange"} Request`}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── CANCEL RETURN REQUEST MODAL ── */}
      {cancelReturnId && (() => {
        const ret = order.returnRequests.find((r) => r.id === cancelReturnId);
        if (!ret) return null;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h3 className="text-base font-semibold text-[#1A1A1A]">
                  Cancel {ret.type === "RETURN" ? "Return" : "Exchange"} Request
                </h3>
                <button
                  onClick={() => setCancelReturnId(null)}
                  disabled={cancelReturnSubmitting}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-6 py-5 space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-700">
                    Are you sure you want to cancel this {ret.type === "RETURN" ? "return" : "exchange"} request? This action cannot be undone.
                  </p>
                </div>

                {cancelReturnError && (
                  <div className="bg-red-50 text-red-600 px-3 py-2 rounded-lg text-xs">{cancelReturnError}</div>
                )}
              </div>

              <div className="px-6 py-4 border-t border-gray-100 flex items-center gap-3">
                <button
                  onClick={() => setCancelReturnId(null)}
                  disabled={cancelReturnSubmitting}
                  className="text-sm border border-gray-200 px-4 py-2.5 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Keep Request
                </button>
                <button
                  onClick={handleCancelReturn}
                  disabled={cancelReturnSubmitting}
                  className="flex-1 py-2.5 bg-red-500 text-white text-sm font-medium rounded-xl hover:bg-red-600 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {cancelReturnSubmitting
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Cancelling...</>
                    : "Yes, Cancel Request"
                  }
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      <Footer />
    </>
  );
}
