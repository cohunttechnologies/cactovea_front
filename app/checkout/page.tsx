"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import {
  MapPin, Plus, X, Check, Loader2,
  ShieldCheck, Truck, RotateCcw, Banknote, CreditCard,
} from "lucide-react";

type CartItem = {
  id: string;
  quantity: number;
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
};

type Address = {
  id: string;
  name: string;
  phone: string;
  line1: string;
  locality: string | null;
  city: string;
  state: string;
  pincode: string;
  landmark: string | null;
  alternatePhone: string | null;
  type: string;
  isDefault: boolean;
};

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];

type AddressForm = {
  name: string;
  phone: string;
  pincode: string;
  locality: string;
  line1: string;
  city: string;
  state: string;
  landmark: string;
  alternatePhone: string;
  type: string;
  isDefault: boolean;
};

const EMPTY_FORM: AddressForm = {
  name: "", phone: "", pincode: "", locality: "", line1: "",
  city: "", state: "", landmark: "", alternatePhone: "",
  type: "HOME", isDefault: false,
};

function formatPrice(n: number) {
  return `\u20B9${n.toLocaleString("en-IN")}`;
}

function formatEtd(etd: string) {
  try {
    const date = new Date(etd);
    return date.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  } catch {
    return etd;
  }
}

export default function CheckoutPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "ONLINE">("COD");

  // Delivery estimate
  const [deliveryLoading, setDeliveryLoading] = useState(false);
  const [deliveryEtd, setDeliveryEtd] = useState<string | null>(null);
  const [deliveryDays, setDeliveryDays] = useState<number | null>(null);

  // Address form
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState<AddressForm>(EMPTY_FORM);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressError, setAddressError] = useState("");

  // Redirect if not logged in
  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.replace("/?auth=login");
    }
  }, [authStatus, router]);

  // Handle payment error from redirect
  useEffect(() => {
    const err = searchParams.get("error");
    if (err === "payment_failed") {
      setError("Payment failed. Please try again.");
    } else if (err === "verification_failed") {
      setError("Payment verification failed. If money was deducted, it will be refunded.");
    }
  }, [searchParams]);

  // Fetch cart and addresses
  useEffect(() => {
    if (authStatus !== "authenticated") return;
    Promise.all([
      fetch("/api/cart").then((r) => r.json()),
      fetch("/api/account").then((r) => r.json()),
    ])
      .then(([cartData, accountData]) => {
        setCartItems(cartData.items || []);
        const addrs: Address[] = accountData.addresses || [];
        setAddresses(addrs);
        // Auto-select default address
        const defaultAddr = addrs.find((a) => a.isDefault) || addrs[0];
        if (defaultAddr) setSelectedAddressId(defaultAddr.id);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [authStatus]);

  // Fetch delivery estimate when address changes
  useEffect(() => {
    if (!selectedAddressId) return;
    const addr = addresses.find((a) => a.id === selectedAddressId);
    if (!addr || !/^\d{6}$/.test(addr.pincode)) return;

    setDeliveryLoading(true);
    setDeliveryEtd(null);
    setDeliveryDays(null);

    fetch(`/api/shiprocket/serviceability?delivery_postcode=${addr.pincode}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.serviceable) {
          setDeliveryEtd(data.etd);
          setDeliveryDays(data.estimatedDays);
        }
      })
      .catch(() => {})
      .finally(() => setDeliveryLoading(false));
  }, [selectedAddressId, addresses]);

  const getPrice = (item: CartItem) => Number(item.variant?.price || item.product.basePrice);
  const getImage = (item: CartItem) => item.variant?.images?.[0]?.url || item.product.images?.[0]?.url || "";

  const subtotal = cartItems.reduce((acc, item) => acc + getPrice(item) * item.quantity, 0);
  const shipping = subtotal >= 2499 ? 0 : 99;
  const total = subtotal + shipping;
  const totalItems = cartItems.reduce((a, i) => a + i.quantity, 0);

  const handleAddressSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddressError("");

    if (!addressForm.name || !addressForm.phone || !addressForm.pincode || !addressForm.line1 || !addressForm.city || !addressForm.state) {
      setAddressError("Please fill all required fields.");
      return;
    }
    if (!/^\d{10}$/.test(addressForm.phone)) {
      setAddressError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!/^\d{6}$/.test(addressForm.pincode)) {
      setAddressError("Please enter a valid 6-digit pincode.");
      return;
    }

    setAddressSaving(true);
    try {
      const res = await fetch("/api/account/address", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addressForm),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setAddressError(data.error || "Failed to save address.");
        return;
      }
      const newAddr = await res.json();
      setAddresses((prev) => [newAddr, ...prev]);
      setSelectedAddressId(newAddr.id);
      setShowAddressForm(false);
      setAddressForm(EMPTY_FORM);
    } catch {
      setAddressError("Something went wrong.");
    } finally {
      setAddressSaving(false);
    }
  };

  const handlePlaceOrder = async () => {
    setError(null);
    if (!selectedAddressId) {
      setError("Please select a shipping address.");
      return;
    }
    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setPlacing(true);
    try {
      // Step 1: Create order
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addressId: selectedAddressId, paymentMethod }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to place order.");
        setPlacing(false);
        return;
      }

      const orderData = await res.json();

      if (paymentMethod === "COD") {
        // COD: order placed, redirect to orders
        router.push("/account?tab=orders");
      } else {
        // ONLINE: initiate PhonePe payment
        const payRes = await fetch("/api/phonepe/initiate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: orderData.orderId }),
        });
        const payData = await payRes.json();

        if (payData.redirectUrl) {
          window.location.href = payData.redirectUrl;
        } else {
          setError(payData.error || "Payment initiation failed.");
          setPlacing(false);
        }
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setPlacing(false);
    }
  };

  if (authStatus === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (cartItems.length === 0 && !loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA]">
        <Navbar hideCart />
        <div className="text-center py-24">
          <h2 className="text-xl font-serif text-[#1A1A1A] mb-2">Your cart is empty</h2>
          <p className="text-sm text-gray-500 mb-6">Add items to your bag before checking out.</p>
          <Link href="/collections/all" className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] text-white rounded-full text-sm font-medium hover:bg-gray-800 transition-colors">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <Navbar hideCart />

      <div className="container mx-auto max-w-5xl px-4 py-6 md:py-8">
        <div className="grid lg:grid-cols-5 gap-6 lg:gap-8">

          {/* LEFT: Shipping Address */}
          <div className="lg:col-span-3 space-y-5">
            <div>
              <h2 className="text-lg font-serif font-medium text-[#1A1A1A] mb-4 flex items-center gap-2">
                <MapPin className="w-4.5 h-4.5 text-[#7C9082]" />
                Shipping Address
              </h2>

              {/* Address Cards */}
              {addresses.length > 0 && (
                <div className="space-y-2.5">
                  {addresses.map((addr) => (
                    <button
                      key={addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`w-full text-left p-3.5 rounded-xl border-2 transition-all ${
                        selectedAddressId === addr.id
                          ? "border-[#7C9082] bg-[#F8FAF8]"
                          : "border-gray-100 bg-white hover:border-gray-200"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-semibold text-[#1A1A1A]">{addr.name}</span>
                            <span className="text-[10px] font-bold uppercase text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                              {addr.type}
                            </span>
                            {addr.isDefault && (
                              <span className="text-[10px] font-bold uppercase text-[#7C9082] bg-[#E8F0EA] px-1.5 py-0.5 rounded">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-600 leading-relaxed">
                            {addr.line1}
                            {addr.locality ? `, ${addr.locality}` : ""}
                            <br />
                            {addr.city}, {addr.state} - {addr.pincode}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">Phone: {addr.phone}</p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                            selectedAddressId === addr.id
                              ? "border-[#7C9082] bg-[#7C9082]"
                              : "border-gray-300"
                          }`}
                        >
                          {selectedAddressId === addr.id && (
                            <Check className="w-3 h-3 text-white" />
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Add Address Button */}
              {!showAddressForm && (
                <button
                  onClick={() => {
                    setAddressForm(EMPTY_FORM);
                    setAddressError("");
                    setShowAddressForm(true);
                  }}
                  className="mt-3 flex items-center gap-1.5 text-sm font-medium text-[#7C9082] hover:text-[#5C7A65] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add New Address
                </button>
              )}

              {/* Add Address Form */}
              {showAddressForm && (
                <div className="mt-3 bg-white border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-[#1A1A1A]">New Address</h3>
                    <button onClick={() => setShowAddressForm(false)} className="text-gray-400 hover:text-gray-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {addressError && (
                    <div className="bg-red-50 text-red-600 px-3 py-2 rounded-lg text-xs mb-3">{addressError}</div>
                  )}

                  <form onSubmit={handleAddressSave} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Full Name *"
                        value={addressForm.name}
                        onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                        required
                      />
                      <input
                        type="tel"
                        placeholder="Mobile Number *"
                        value={addressForm.phone}
                        onChange={(e) => {
                          if (/^\d*$/.test(e.target.value)) setAddressForm({ ...addressForm, phone: e.target.value });
                        }}
                        maxLength={10}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Pincode *"
                        value={addressForm.pincode}
                        onChange={(e) => {
                          if (/^\d*$/.test(e.target.value)) setAddressForm({ ...addressForm, pincode: e.target.value });
                        }}
                        maxLength={6}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Locality"
                        value={addressForm.locality}
                        onChange={(e) => setAddressForm({ ...addressForm, locality: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Address (Area and Street) *"
                      value={addressForm.line1}
                      onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                      required
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="City *"
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                        required
                      />
                      <select
                        value={addressForm.state}
                        onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent bg-white"
                        required
                      >
                        <option value="">Select State *</option>
                        {INDIAN_STATES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Landmark (optional)"
                        value={addressForm.landmark}
                        onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                      />
                      <input
                        type="tel"
                        placeholder="Alternate Phone (optional)"
                        value={addressForm.alternatePhone}
                        onChange={(e) => {
                          if (/^\d*$/.test(e.target.value)) setAddressForm({ ...addressForm, alternatePhone: e.target.value });
                        }}
                        maxLength={10}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                      />
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-xs text-gray-500">Type:</span>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          checked={addressForm.type === "HOME"}
                          onChange={() => setAddressForm({ ...addressForm, type: "HOME" })}
                          className="h-3.5 w-3.5 text-[#7C9082] focus:ring-[#7C9082]"
                        />
                        <span className="text-xs">Home</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          checked={addressForm.type === "WORK"}
                          onChange={() => setAddressForm({ ...addressForm, type: "WORK" })}
                          className="h-3.5 w-3.5 text-[#7C9082] focus:ring-[#7C9082]"
                        />
                        <span className="text-xs">Work</span>
                      </label>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="submit"
                        disabled={addressSaving || !addressForm.state}
                        className="px-5 py-2 bg-[#1A1A1A] text-white text-xs font-bold rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50"
                      >
                        {addressSaving ? "Saving..." : "Save Address"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="px-5 py-2 border border-gray-200 text-xs font-medium rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div>
              <h2 className="text-lg font-serif font-medium text-[#1A1A1A] mb-4 flex items-center gap-2">
                <CreditCard className="w-4.5 h-4.5 text-[#7C9082]" />
                Payment Method
              </h2>

              <div className="space-y-2.5">
                {/* COD */}
                <button
                  onClick={() => setPaymentMethod("COD")}
                  className={`w-full text-left p-3.5 rounded-xl border-2 transition-all ${
                    paymentMethod === "COD"
                      ? "border-[#7C9082] bg-[#F8FAF8]"
                      : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#F0F2F2] flex items-center justify-center">
                        <Banknote className="w-5 h-5 text-[#565959]" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#1A1A1A]">Cash on Delivery</p>
                        <p className="text-[11px] text-gray-400">Pay when you receive your order</p>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        paymentMethod === "COD"
                          ? "border-[#7C9082] bg-[#7C9082]"
                          : "border-gray-300"
                      }`}
                    >
                      {paymentMethod === "COD" && (
                        <Check className="w-3 h-3 text-white" />
                      )}
                    </div>
                  </div>
                </button>

                {/* Online Payment */}
                <button
                  onClick={() => setPaymentMethod("ONLINE")}
                  className={`w-full text-left p-3.5 rounded-xl border-2 transition-all ${
                    paymentMethod === "ONLINE"
                      ? "border-[#7C9082] bg-[#F8FAF8]"
                      : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#5F259F]/10 flex items-center justify-center">
                        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
                          <path d="M7.5 4.5L12 9L16.5 4.5" stroke="#5F259F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M4.5 9H19.5V18C19.5 18.8284 18.8284 19.5 18 19.5H6C5.17157 19.5 4.5 18.8284 4.5 18V9Z" stroke="#5F259F" strokeWidth="2" />
                          <path d="M9 13.5H15" stroke="#5F259F" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#1A1A1A]">Pay Online</p>
                        <p className="text-[11px] text-gray-400">UPI, Cards, Net Banking via PhonePe</p>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        paymentMethod === "ONLINE"
                          ? "border-[#7C9082] bg-[#7C9082]"
                          : "border-gray-300"
                      }`}
                    >
                      {paymentMethod === "ONLINE" && (
                        <Check className="w-3 h-3 text-white" />
                      )}
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="flex items-center gap-6 pt-2">
              <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Secure Payment</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                <Truck className="w-3.5 h-3.5" />
                <span>Fast Delivery</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Easy Returns</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl p-5 shadow-sm sticky top-20">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-4">
                Order Summary
              </h3>

              {/* Items */}
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-12 h-14 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                      {getImage(item) && (
                        <img src={getImage(item)} alt={item.product.name} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[#1A1A1A] truncate">{item.product.name}</p>
                      {item.variant && (
                        <p className="text-[10px] text-gray-400 mt-0.5">{item.variant.colorName}</p>
                      )}
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-[10px] text-gray-400">Qty: {item.quantity}</span>
                        <span className="text-xs font-semibold">{formatPrice(getPrice(item) * item.quantity)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pricing */}
              <div className="border-t border-gray-100 mt-4 pt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal ({totalItems} items)</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Shipping</span>
                  <span className={shipping === 0 ? "text-green-600 font-medium" : "font-medium"}>
                    {shipping === 0 ? "Free" : formatPrice(shipping)}
                  </span>
                </div>
              </div>

              {/* Expected Delivery */}
              {selectedAddressId && (
                <div className="border-t border-gray-100 mt-3 pt-3">
                  <div className="flex items-center gap-1.5 text-sm">
                    <Truck className="w-3.5 h-3.5 text-[#7C9082]" />
                    {deliveryLoading ? (
                      <span className="text-gray-400 flex items-center gap-1.5">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Checking delivery...
                      </span>
                    ) : deliveryEtd ? (
                      <span className="text-[#1A1A1A]">
                        Expected by{" "}
                        <span className="font-semibold text-[#5C7A65]">{formatEtd(deliveryEtd)}</span>
                        {deliveryDays && (
                          <span className="text-gray-400 text-xs ml-1">
                            ({deliveryDays} day{deliveryDays > 1 ? "s" : ""})
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="text-gray-400">Delivery estimate unavailable</span>
                    )}
                  </div>
                </div>
              )}

              <div className="border-t border-gray-100 mt-3 pt-3">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-[#1A1A1A]">Total</span>
                  <span className="text-lg font-bold text-[#1A1A1A]">{formatPrice(total)}</span>
                </div>
              </div>

              {error && (
                <div className="mt-3 bg-red-50 text-red-600 px-3 py-2 rounded-lg text-xs">{error}</div>
              )}

              <button
                onClick={handlePlaceOrder}
                disabled={placing || !selectedAddressId}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-[#1A1A1A] text-white py-3.5 rounded-xl text-sm font-bold hover:bg-[#333] transition-colors disabled:opacity-50 disabled:hover:bg-[#1A1A1A]"
              >
                {placing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {paymentMethod === "ONLINE" ? "Redirecting to Payment..." : "Placing Order..."}
                  </>
                ) : paymentMethod === "ONLINE" ? (
                  `Pay ${formatPrice(total)}`
                ) : (
                  "Place Order (COD)"
                )}
              </button>

              <p className="text-center mt-2.5 text-[10px] text-gray-400">
                By placing this order, you agree to our Terms &amp; Conditions
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
