"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Package, Heart, LogOut, ChevronRight, ChevronLeft, Settings, MapPin, Loader2, Plus, X, Pencil, Trash2, Star, ShoppingCart, Search, Calendar, SlidersHorizontal } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type OrderItem = {
  id: string;
  quantity: number;
  price: string;
  product: {
    id: string;
    name: string;
    slug: string;
    images: { url: string }[];
  };
};

type ReturnRequest = {
  id: string;
  type: string;
  status: string;
};

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  total: string;
  paymentMethod?: string;
  createdAt: string;
  items: OrderItem[];
  returnRequests?: ReturnRequest[];
};

type OrderPagination = {
  page: number;
  limit: number;
  totalOrders: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

type ProductVariant = {
  id: string;
  colorName: string;
  colorCode: string | null;
  price: string;
  originalPrice: string | null;
  stock: number;
  images: { url: string }[];
};

type WishlistItem = {
  id: string;
  product: {
    id: string;
    name: string;
    slug: string;
    basePrice: string;
    originalPrice: string | null;
    images: { url: string }[];
    variants: ProductVariant[];
  };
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

type AccountData = {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  createdAt: string;
  orders: Order[];
  wishlist: { items: WishlistItem[] } | null;
  addresses: Address[];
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

type AddressFormData = {
  addressId?: string;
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

const EMPTY_ADDRESS_FORM: AddressFormData = {
  name: "", phone: "", pincode: "", locality: "", line1: "",
  city: "", state: "", landmark: "", alternatePhone: "",
  type: "HOME", isDefault: false,
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: "text-yellow-600 bg-yellow-50",
  CONFIRMED: "text-blue-600 bg-blue-50",
  PROCESSING: "text-indigo-600 bg-indigo-50",
  READY_TO_SHIP: "text-cyan-600 bg-cyan-50",
  SHIPPED: "text-purple-600 bg-purple-50",
  DELIVERED: "text-green-600 bg-green-50",
  CANCELLED: "text-red-600 bg-red-50",
  REJECTED: "text-red-600 bg-red-50",
};

const PAYMENT_BADGE: Record<string, { label: string; className: string }> = {
  PAID: { label: "Paid", className: "text-green-600 bg-green-50" },
  COD: { label: "COD", className: "text-amber-600 bg-amber-50" },
  AWAITING: { label: "Awaiting Payment", className: "text-orange-600 bg-orange-50" },
};

function getPaymentBadge(order: Order) {
  if (order.paymentMethod === "COD") return PAYMENT_BADGE.COD;
  if (order.paymentMethod === "ONLINE") {
    // paymentId not in list type but we can infer from status
    return PAYMENT_BADGE.PAID;
  }
  return PAYMENT_BADGE.AWAITING;
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  READY_TO_SHIP: "Ready to Ship",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
};

const RETURN_STATUS_LABELS: Record<string, string> = {
  OPEN: "Requested",
  PICKUP_SCHEDULED: "Pickup Scheduled",
  PICKED_UP: "Picked Up",
  RECEIVED: "Item Received",
  REFUNDED: "Refunded",
  NEW_SHIPPED: "Exchange Shipped",
  COMPLETED: "Completed",
  CLOSED: "Cancelled",
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatPrice(amount: string | number) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

export default function AccountPage() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();

  const tabFromUrl = searchParams.get("tab") || "orders";
  const [activeTab, setActiveTab] = useState(tabFromUrl);
  const [accountData, setAccountData] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  // Settings form state
  const [settingsName, setSettingsName] = useState("");
  const [settingsPhone, setSettingsPhone] = useState("");

  // Orders pagination & filter state
  const [paginatedOrders, setPaginatedOrders] = useState<Order[]>([]);
  const [orderPagination, setOrderPagination] = useState<OrderPagination | null>(null);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderSearch, setOrderSearch] = useState("");
  const [orderSearchInput, setOrderSearchInput] = useState("");
  const [orderDateFrom, setOrderDateFrom] = useState("");
  const [orderDateTo, setOrderDateTo] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("");
  const [orderPage, setOrderPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Address form state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [addressForm, setAddressForm] = useState<AddressFormData>(EMPTY_ADDRESS_FORM);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressError, setAddressError] = useState("");

  // Sync tab with URL
  useEffect(() => {
    const tab = searchParams.get("tab") || "orders";
    setActiveTab(tab);
  }, [searchParams]);

  const changeTab = (tab: string) => {
    setActiveTab(tab);
    router.replace(`/account?tab=${tab}`, { scroll: false });
  };

  // Fetch account data
  useEffect(() => {
    async function fetchAccount() {
      try {
        const res = await fetch("/api/account");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setAccountData(data);
        setSettingsName(data.name || "");
        setSettingsPhone(data.phone || "");
      } catch {
        // Session might be invalid
      } finally {
        setLoading(false);
      }
    }
    fetchAccount();
  }, []);

  // Fetch paginated orders
  const fetchOrders = async (pg = orderPage) => {
    setOrdersLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(pg));
      params.set("limit", "5");
      if (orderSearch) params.set("search", orderSearch);
      if (orderDateFrom) params.set("dateFrom", orderDateFrom);
      if (orderDateTo) params.set("dateTo", orderDateTo);
      if (orderStatusFilter) params.set("status", orderStatusFilter);

      const res = await fetch(`/api/account/orders?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setPaginatedOrders(data.orders);
        setOrderPagination(data.pagination);
      }
    } catch {
      // ignore
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "orders") {
      fetchOrders(1);
      setOrderPage(1);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, orderSearch, orderDateFrom, orderDateTo, orderStatusFilter]);

  useEffect(() => {
    if (activeTab === "orders" && orderPage > 1) {
      fetchOrders(orderPage);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderPage]);

  const handleOrderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderSearch(orderSearchInput);
    setOrderPage(1);
  };

  const clearOrderFilters = () => {
    setOrderSearch("");
    setOrderSearchInput("");
    setOrderDateFrom("");
    setOrderDateTo("");
    setOrderStatusFilter("");
    setOrderPage(1);
  };

  const hasActiveFilters = orderSearch || orderDateFrom || orderDateTo || orderStatusFilter;

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await fetch("/api/account", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: settingsName, phone: settingsPhone }),
      });
      if (!res.ok) throw new Error("Failed to save");
      const updated = await res.json();
      setAccountData((prev) => prev ? { ...prev, name: updated.name, phone: updated.phone } : prev);
      setSaveMsg("Changes saved successfully!");
    } catch {
      setSaveMsg("Failed to save changes. Try again.");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(""), 3000);
    }
  };

  const openAddForm = () => {
    setEditingAddress(null);
    setAddressForm(EMPTY_ADDRESS_FORM);
    setAddressError("");
    setShowAddressForm(true);
  };

  const openEditForm = (addr: Address) => {
    setEditingAddress(addr);
    setAddressForm({
      addressId: addr.id,
      name: addr.name,
      phone: addr.phone,
      pincode: addr.pincode,
      locality: addr.locality || "",
      line1: addr.line1,
      city: addr.city,
      state: addr.state,
      landmark: addr.landmark || "",
      alternatePhone: addr.alternatePhone || "",
      type: addr.type,
      isDefault: addr.isDefault,
    });
    setAddressError("");
    setShowAddressForm(true);
  };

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
      const isEdit = !!editingAddress;
      const res = await fetch("/api/account/address", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isEdit ? { ...addressForm, addressId: editingAddress.id } : addressForm),
      });
      if (!res.ok) {
        const data = await res.json();
        setAddressError(data.error || "Failed to save address.");
        return;
      }
      // Refresh account data
      const acctRes = await fetch("/api/account");
      if (acctRes.ok) {
        const data = await acctRes.json();
        setAccountData(data);
      }
      setShowAddressForm(false);
    } catch {
      setAddressError("Something went wrong. Try again.");
    } finally {
      setAddressSaving(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!confirm("Are you sure you want to delete this address?")) return;
    try {
      const res = await fetch(`/api/account/address?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setAccountData((prev) => prev ? { ...prev, addresses: prev.addresses.filter((a) => a.id !== id) } : prev);
      }
    } catch { /* ignore */ }
  };

  const handleSetDefault = async (addr: Address) => {
    try {
      await fetch("/api/account/address", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: addr.id, name: addr.name, phone: addr.phone, pincode: addr.pincode,
          locality: addr.locality, line1: addr.line1, city: addr.city, state: addr.state,
          type: addr.type, isDefault: true,
        }),
      });
      const acctRes = await fetch("/api/account");
      if (acctRes.ok) setAccountData(await acctRes.json());
    } catch { /* ignore */ }
  };

  // Wishlist actions
  const [removingWishlistId, setRemovingWishlistId] = useState<string | null>(null);
  const [movingToCartId, setMovingToCartId] = useState<string | null>(null);
  const [variantPickerItem, setVariantPickerItem] = useState<WishlistItem | null>(null);

  const handleRemoveFromWishlist = async (item: WishlistItem) => {
    setRemovingWishlistId(item.id);
    try {
      await fetch(`/api/wishlist?productId=${item.product.id}`, { method: "DELETE" });
      setAccountData((prev) =>
        prev ? {
          ...prev,
          wishlist: prev.wishlist ? {
            items: prev.wishlist.items.filter((i) => i.id !== item.id),
          } : null,
        } : prev
      );
    } catch {}
    setRemovingWishlistId(null);
  };

  const handleMoveToCart = async (item: WishlistItem, variantId?: string) => {
    setMovingToCartId(item.id);
    try {
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: item.product.id, variantId }),
      });
      // Remove from wishlist after adding to cart
      await fetch(`/api/wishlist?productId=${item.product.id}`, { method: "DELETE" });
      setAccountData((prev) =>
        prev ? {
          ...prev,
          wishlist: prev.wishlist ? {
            items: prev.wishlist.items.filter((i) => i.id !== item.id),
          } : null,
        } : prev
      );
    } catch {}
    setMovingToCartId(null);
    setVariantPickerItem(null);
  };

  const handleMoveToCartClick = (item: WishlistItem) => {
    if (item.product.variants && item.product.variants.length > 0) {
      setVariantPickerItem(item);
    } else {
      handleMoveToCart(item);
    }
  };

  const user = accountData;
  const memberSince = user ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "";
  const displayName = user?.name || session?.user?.name || "User";
  const displayEmail = user?.email || session?.user?.email || "";
  const menuItems = [
    { id: "orders", label: "My Orders", icon: Package, count: orderPagination?.totalOrders ?? accountData?.orders.length },
    { id: "wishlist", label: "Wishlist", icon: Heart, count: accountData?.wishlist?.items.length },
    { id: "addresses", label: "Addresses", icon: MapPin, count: accountData?.addresses.length },
    { id: "settings", label: "Account Settings", icon: Settings },
  ];

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#FAFAFA] py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-serif font-medium text-[#1A1A1A]">My Account</h1>
              <p className="text-gray-500 mt-2">Manage your orders, wishlist, and account settings</p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-24">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
              </div>
            ) : (
              <div className="grid md:grid-cols-4 gap-8">
                {/* Sidebar */}
                <div className="md:col-span-1">
                  {/* User Card */}
                  <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 rounded-full bg-[#7C9082] flex items-center justify-center text-white text-2xl font-serif">
                        {displayName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-medium text-[#1A1A1A] truncate">{displayName}</h3>
                        <p className="text-sm text-gray-500 truncate">{displayEmail}</p>
                      </div>
                    </div>
                    {memberSince && (
                      <p className="text-xs text-gray-400">Member since {memberSince}</p>
                    )}
                  </div>

                  {/* Menu */}
                  <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                    {menuItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => changeTab(item.id)}
                        className={`w-full flex items-center gap-3 px-6 py-4 text-left transition-colors ${activeTab === item.id
                          ? "bg-[#F5F5F5] text-[#1A1A1A] font-medium"
                          : "text-gray-600 hover:bg-gray-50"
                          }`}
                      >
                        <item.icon className="w-5 h-5" />
                        <span className="flex-1">{item.label}</span>
                        {item.count !== undefined && item.count > 0 && (
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{item.count}</span>
                        )}
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </button>
                    ))}

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-6 py-4 text-left text-red-500 hover:bg-red-50 transition-colors border-t border-gray-100"
                    >
                      <LogOut className="w-5 h-5" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>

                {/* Main Content */}
                <div className="md:col-span-3">
                  <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8">

                    {/* ORDERS TAB */}
                    {activeTab === "orders" && (
                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                          <h2 className="text-xl font-serif font-medium text-[#1A1A1A]">My Orders</h2>
                          {orderPagination && orderPagination.totalOrders > 0 && (
                            <p className="text-sm text-gray-400">{orderPagination.totalOrders} order{orderPagination.totalOrders !== 1 ? "s" : ""}</p>
                          )}
                        </div>

                        {/* Search & Filter Bar */}
                        <div className="mb-5 space-y-3">
                          <div className="flex gap-2">
                            <form onSubmit={handleOrderSearch} className="flex-1 relative">
                              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                              <input
                                type="text"
                                placeholder="Search by order ID or product name..."
                                value={orderSearchInput}
                                onChange={(e) => setOrderSearchInput(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-gray-300 focus:outline-none transition-colors"
                              />
                              {orderSearchInput && (
                                <button
                                  type="button"
                                  onClick={() => { setOrderSearchInput(""); setOrderSearch(""); }}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              )}
                            </form>
                            <button
                              onClick={() => setShowFilters(!showFilters)}
                              className={`flex items-center gap-2 px-4 py-2.5 text-sm border rounded-xl transition-colors ${
                                showFilters || hasActiveFilters
                                  ? "border-[#1A1A1A] bg-[#1A1A1A] text-white"
                                  : "border-gray-200 text-gray-600 hover:border-gray-300"
                              }`}
                            >
                              <SlidersHorizontal className="w-4 h-4" />
                              <span className="hidden sm:inline">Filters</span>
                            </button>
                          </div>

                          {/* Expandable Filters */}
                          {showFilters && (
                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-3">
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {/* Status Filter */}
                                <div>
                                  <label className="text-xs font-medium text-gray-500 mb-1 block">Status</label>
                                  <select
                                    value={orderStatusFilter}
                                    onChange={(e) => { setOrderStatusFilter(e.target.value); setOrderPage(1); }}
                                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:border-gray-300 focus:outline-none"
                                  >
                                    <option value="">All Statuses</option>
                                    <option value="PENDING">Pending</option>
                                    <option value="CONFIRMED">Confirmed</option>
                                    <option value="PROCESSING">Processing</option>
                                    <option value="SHIPPED">Shipped</option>
                                    <option value="DELIVERED">Delivered</option>
                                    <option value="CANCELLED">Cancelled</option>
                                  </select>
                                </div>
                                {/* Date From */}
                                <div>
                                  <label className="text-xs font-medium text-gray-500 mb-1 block">From Date</label>
                                  <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    <input
                                      type="date"
                                      value={orderDateFrom}
                                      onChange={(e) => { setOrderDateFrom(e.target.value); setOrderPage(1); }}
                                      className="w-full pl-10 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:border-gray-300 focus:outline-none"
                                    />
                                  </div>
                                </div>
                                {/* Date To */}
                                <div>
                                  <label className="text-xs font-medium text-gray-500 mb-1 block">To Date</label>
                                  <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    <input
                                      type="date"
                                      value={orderDateTo}
                                      onChange={(e) => { setOrderDateTo(e.target.value); setOrderPage(1); }}
                                      className="w-full pl-10 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:border-gray-300 focus:outline-none"
                                    />
                                  </div>
                                </div>
                              </div>
                              {hasActiveFilters && (
                                <button
                                  onClick={clearOrderFilters}
                                  className="text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1"
                                >
                                  <X className="w-3 h-3" /> Clear all filters
                                </button>
                              )}
                            </div>
                          )}

                          {/* Active filter tags */}
                          {hasActiveFilters && !showFilters && (
                            <div className="flex flex-wrap gap-2">
                              {orderSearch && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                                  Search: {orderSearch}
                                  <button onClick={() => { setOrderSearch(""); setOrderSearchInput(""); }}><X className="w-3 h-3" /></button>
                                </span>
                              )}
                              {orderStatusFilter && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                                  {orderStatusFilter}
                                  <button onClick={() => setOrderStatusFilter("")}><X className="w-3 h-3" /></button>
                                </span>
                              )}
                              {(orderDateFrom || orderDateTo) && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                                  {orderDateFrom || "..."} → {orderDateTo || "..."}
                                  <button onClick={() => { setOrderDateFrom(""); setOrderDateTo(""); }}><X className="w-3 h-3" /></button>
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Orders List */}
                        {ordersLoading ? (
                          <div className="flex items-center justify-center py-16">
                            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                          </div>
                        ) : paginatedOrders.length > 0 ? (
                          <>
                            <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
                              {paginatedOrders.map((order) => {
                                const pb = getPaymentBadge(order);
                                const totalQty = order.items.reduce((s, i) => s + i.quantity, 0);
                                return (
                                  <Link
                                    key={order.id}
                                    href={`/account/orders/${order.id}`}
                                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer"
                                  >
                                    {/* Thumbnail */}
                                    {order.items[0]?.product.images[0] ? (
                                      <img
                                        src={order.items[0].product.images[0].url}
                                        alt={order.items[0].product.name}
                                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-gray-100"
                                      />
                                    ) : (
                                      <div className="w-10 h-10 rounded-lg bg-gray-100 shrink-0 flex items-center justify-center">
                                        <Package className="w-4 h-4 text-gray-400" />
                                      </div>
                                    )}

                                    {/* Order info */}
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium text-[#1A1A1A]">#{order.orderNumber.slice(-8).toUpperCase()}</p>
                                      <p className="text-xs text-gray-400">{formatDate(order.createdAt)} · {totalQty} item{totalQty !== 1 ? "s" : ""}</p>
                                      {order.returnRequests && order.returnRequests.length > 0 && (() => {
                                        const rr = order.returnRequests[0];
                                        const isReturn = rr.type === "RETURN";
                                        const isClosed = rr.status === "CLOSED";
                                        const isDone = rr.status === "REFUNDED" || rr.status === "COMPLETED";
                                        const color = isClosed
                                          ? "text-gray-400"
                                          : isDone
                                          ? "text-green-600"
                                          : isReturn
                                          ? "text-orange-500"
                                          : "text-blue-500";
                                        return (
                                          <p className={`text-[10px] font-medium mt-0.5 ${color}`}>
                                            {isReturn ? "↩ Return" : "⇄ Exchange"}: {RETURN_STATUS_LABELS[rr.status] || rr.status}
                                          </p>
                                        );
                                      })()}
                                    </div>

                                    {/* Badges + price */}
                                    <div className="flex items-center gap-2 shrink-0">
                                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status] || "text-gray-600 bg-gray-50"}`}>
                                        {STATUS_LABELS[order.status] || order.status}
                                      </span>
                                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${pb.className}`}>
                                        {pb.label}
                                      </span>
                                      <p className="text-sm font-semibold text-[#1A1A1A] w-16 text-right">{formatPrice(order.total)}</p>
                                      <ChevronRight className="w-4 h-4 text-gray-400" />
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>

                            {/* Pagination */}
                            {orderPagination && orderPagination.totalPages > 1 && (
                              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                                <p className="text-sm text-gray-500">
                                  Page {orderPagination.page} of {orderPagination.totalPages}
                                </p>
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => setOrderPage(orderPage - 1)}
                                    disabled={!orderPagination.hasPrev}
                                    className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                  >
                                    <ChevronLeft className="w-4 h-4" />
                                  </button>
                                  {Array.from({ length: orderPagination.totalPages }, (_, i) => i + 1)
                                    .filter((p) => {
                                      // Show first, last, current, and neighbors
                                      return p === 1 || p === orderPagination!.totalPages || Math.abs(p - orderPagination!.page) <= 1;
                                    })
                                    .reduce<(number | string)[]>((acc, p, i, arr) => {
                                      if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("...");
                                      acc.push(p);
                                      return acc;
                                    }, [])
                                    .map((p, i) =>
                                      typeof p === "string" ? (
                                        <span key={`dot-${i}`} className="px-2 text-gray-400 text-sm">...</span>
                                      ) : (
                                        <button
                                          key={p}
                                          onClick={() => setOrderPage(p)}
                                          className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                                            p === orderPagination!.page
                                              ? "bg-[#1A1A1A] text-white"
                                              : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                                          }`}
                                        >
                                          {p}
                                        </button>
                                      )
                                    )}
                                  <button
                                    onClick={() => setOrderPage(orderPage + 1)}
                                    disabled={!orderPagination.hasNext}
                                    className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                  >
                                    <ChevronRight className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-center py-12">
                            <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500 mb-2">{hasActiveFilters ? "No orders match your filters" : "No orders yet"}</p>
                            {hasActiveFilters ? (
                              <button
                                onClick={clearOrderFilters}
                                className="text-sm text-[#1A1A1A] underline hover:no-underline"
                              >
                                Clear filters
                              </button>
                            ) : (
                              <Link
                                href="/collections/all"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] text-white rounded-full font-medium hover:bg-gray-800 transition-colors mt-2"
                              >
                                Start Shopping
                              </Link>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* WISHLIST TAB */}
                    {activeTab === "wishlist" && (
                      <div>
                        <h2 className="text-xl font-serif font-medium text-[#1A1A1A] mb-6">My Wishlist</h2>
                        {accountData?.wishlist?.items && accountData.wishlist.items.length > 0 ? (
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {accountData.wishlist.items.map((item) => (
                              <div
                                key={item.id}
                                className="group border border-gray-100 rounded-xl overflow-hidden hover:border-gray-200 transition-colors"
                              >
                                <Link href={`/${item.product.slug}`}>
                                  {item.product.images[0] && (
                                    <div className="aspect-square bg-gray-50 overflow-hidden">
                                      <img
                                        src={item.product.images[0].url}
                                        alt={item.product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                      />
                                    </div>
                                  )}
                                  <div className="p-3 pb-2">
                                    <p className="text-sm font-medium text-[#1A1A1A] truncate">{item.product.name}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className="text-sm font-medium text-[#1A1A1A]">{formatPrice(item.product.basePrice)}</span>
                                      {item.product.originalPrice && (
                                        <span className="text-xs text-gray-400 line-through">{formatPrice(item.product.originalPrice)}</span>
                                      )}
                                    </div>
                                  </div>
                                </Link>
                                <div className="px-3 pb-3 flex gap-2">
                                  <button
                                    onClick={() => handleMoveToCartClick(item)}
                                    disabled={movingToCartId === item.id}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-[#1A1A1A] text-white text-xs font-medium rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-60"
                                  >
                                    {movingToCartId === item.id ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <ShoppingCart className="w-3.5 h-3.5" />
                                    )}
                                    Move to Cart
                                  </button>
                                  <button
                                    onClick={() => handleRemoveFromWishlist(item)}
                                    disabled={removingWishlistId === item.id}
                                    className="flex items-center justify-center gap-1 py-2 px-3 border border-gray-200 text-gray-500 text-xs font-medium rounded-lg hover:text-red-500 hover:border-red-200 transition-colors disabled:opacity-60"
                                  >
                                    {removingWishlistId === item.id ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <Trash2 className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-12">
                            <Heart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500 mb-4">Your wishlist is empty</p>
                            <Link
                              href="/collections/all"
                              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
                            >
                              Browse Products
                            </Link>
                          </div>
                        )}

                        {/* Variant Picker Modal */}
                        {variantPickerItem && (
                          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                            <div className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4 overflow-hidden">
                              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                                <h3 className="text-sm font-bold text-[#1A1A1A]">Select Variant</h3>
                                <button onClick={() => setVariantPickerItem(null)} className="text-gray-400 hover:text-gray-600">
                                  <X className="w-5 h-5" />
                                </button>
                              </div>
                              <div className="px-5 py-4">
                                <p className="text-xs text-gray-500 mb-3 truncate">{variantPickerItem.product.name}</p>
                                <div className="space-y-2">
                                  {variantPickerItem.product.variants.map((variant) => (
                                    <button
                                      key={variant.id}
                                      onClick={() => handleMoveToCart(variantPickerItem, variant.id)}
                                      disabled={movingToCartId === variantPickerItem.id}
                                      className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-[#1A1A1A] hover:bg-gray-50 transition-colors text-left disabled:opacity-60"
                                    >
                                      {variant.colorCode && (
                                        <div
                                          className="w-6 h-6 rounded-full border border-gray-200 shrink-0"
                                          style={{ backgroundColor: variant.colorCode }}
                                        />
                                      )}
                                      {variant.images[0] && !variant.colorCode && (
                                        <img src={variant.images[0].url} alt="" className="w-8 h-8 rounded object-cover shrink-0" />
                                      )}
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-[#1A1A1A]">{variant.colorName}</p>
                                        <p className="text-xs text-gray-500">
                                          {formatPrice(variant.price)}
                                          {variant.stock > 0 ? "" : " - Out of stock"}
                                        </p>
                                      </div>
                                      <ShoppingCart className="w-4 h-4 text-gray-400 shrink-0" />
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ADDRESSES TAB */}
                    {activeTab === "addresses" && (
                      <div>
                        <div className="flex items-center justify-between mb-6">
                          <h2 className="text-xl font-serif font-medium text-[#1A1A1A]">Saved Addresses</h2>
                          {!showAddressForm && (
                            <button
                              onClick={openAddForm}
                              className="flex items-center gap-1.5 px-4 py-2 bg-[#1A1A1A] text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
                            >
                              <Plus className="w-4 h-4" /> Add Address
                            </button>
                          )}
                        </div>

                        {/* Address Form */}
                        {showAddressForm && (
                          <div className="border border-gray-200 rounded-xl p-5 mb-6">
                            <div className="flex items-center justify-between mb-4">
                              <h3 className="font-medium text-[#1A1A1A]">{editingAddress ? "Edit Address" : "Add New Address"}</h3>
                              <button onClick={() => setShowAddressForm(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                              </button>
                            </div>

                            {addressError && (
                              <div className="bg-red-50 text-red-600 px-4 py-2.5 rounded-lg text-sm mb-4">{addressError}</div>
                            )}

                            <form onSubmit={handleAddressSave} className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                                  <input
                                    type="text"
                                    placeholder="Recipient name"
                                    value={addressForm.name}
                                    onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                                    required
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">10-digit Mobile *</label>
                                  <input
                                    type="tel"
                                    placeholder="10-digit mobile number"
                                    value={addressForm.phone}
                                    onChange={(e) => { if (/^\d*$/.test(e.target.value)) setAddressForm({ ...addressForm, phone: e.target.value }); }}
                                    maxLength={10}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                                    required
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">Pincode *</label>
                                  <input
                                    type="text"
                                    placeholder="6-digit pincode"
                                    value={addressForm.pincode}
                                    onChange={(e) => { if (/^\d*$/.test(e.target.value)) setAddressForm({ ...addressForm, pincode: e.target.value }); }}
                                    maxLength={6}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                                    required
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">Locality</label>
                                  <input
                                    type="text"
                                    placeholder="Locality"
                                    value={addressForm.locality}
                                    onChange={(e) => setAddressForm({ ...addressForm, locality: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address (Area and Street) *</label>
                                <input
                                  type="text"
                                  placeholder="Address (Area and Street)"
                                  value={addressForm.line1}
                                  onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })}
                                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                                  required
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">City/District/Town *</label>
                                  <input
                                    type="text"
                                    placeholder="City/District/Town"
                                    value={addressForm.city}
                                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                                    required
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                                  <select
                                    value={addressForm.state}
                                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent bg-white"
                                    required
                                  >
                                    <option value="">--Select State--</option>
                                    {INDIAN_STATES.map((s) => (
                                      <option key={s} value={s}>{s}</option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">Landmark (Optional)</label>
                                  <input
                                    type="text"
                                    placeholder="Landmark"
                                    value={addressForm.landmark}
                                    onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">Alternate Phone (Optional)</label>
                                  <input
                                    type="tel"
                                    placeholder="Alternate phone"
                                    value={addressForm.alternatePhone}
                                    onChange={(e) => { if (/^\d*$/.test(e.target.value)) setAddressForm({ ...addressForm, alternatePhone: e.target.value }); }}
                                    maxLength={10}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Address Type</label>
                                <div className="flex gap-4">
                                  <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                      type="radio"
                                      checked={addressForm.type === "HOME"}
                                      onChange={() => setAddressForm({ ...addressForm, type: "HOME" })}
                                      className="h-4 w-4 text-[#7C9082] focus:ring-[#7C9082]"
                                    />
                                    <span className="text-sm">Home</span>
                                  </label>
                                  <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                      type="radio"
                                      checked={addressForm.type === "WORK"}
                                      onChange={() => setAddressForm({ ...addressForm, type: "WORK" })}
                                      className="h-4 w-4 text-[#7C9082] focus:ring-[#7C9082]"
                                    />
                                    <span className="text-sm">Work</span>
                                  </label>
                                </div>
                              </div>

                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={addressForm.isDefault}
                                  onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                                  className="h-4 w-4 rounded border-gray-300 text-[#7C9082] focus:ring-[#7C9082]"
                                />
                                <span className="text-sm text-gray-700">Set as default address</span>
                              </label>

                              <div className="flex gap-3 pt-2">
                                <button
                                  type="submit"
                                  disabled={addressSaving || !addressForm.state}
                                  className="px-6 py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-60"
                                >
                                  {addressSaving ? "Saving..." : "Save Address"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setShowAddressForm(false)}
                                  className="px-6 py-2.5 border border-gray-200 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors"
                                >
                                  Cancel
                                </button>
                              </div>
                            </form>
                          </div>
                        )}

                        {/* Address List */}
                        {accountData?.addresses && accountData.addresses.length > 0 ? (
                          <div className="grid md:grid-cols-2 gap-4">
                            {accountData.addresses.map((addr) => (
                              <div
                                key={addr.id}
                                className={`relative p-4 border rounded-xl ${addr.isDefault ? "border-[#7C9082] bg-[#F8FAF8]" : "border-gray-100"}`}
                              >
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="text-xs font-bold uppercase text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{addr.type}</span>
                                  {addr.isDefault && (
                                    <span className="text-xs font-bold uppercase text-[#7C9082] bg-[#E8F0EA] px-2 py-0.5 rounded">Default</span>
                                  )}
                                </div>
                                <p className="font-medium text-[#1A1A1A]">{addr.name}</p>
                                <p className="text-sm text-gray-600 mt-1">
                                  {addr.line1}{addr.locality ? `, ${addr.locality}` : ""}
                                </p>
                                <p className="text-sm text-gray-600">
                                  {addr.city}, {addr.state} - {addr.pincode}
                                </p>
                                <p className="text-sm text-gray-500 mt-1">Phone: {addr.phone}</p>

                                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                                  {!addr.isDefault && (
                                    <button
                                      onClick={() => handleSetDefault(addr)}
                                      className="flex items-center gap-1 text-xs text-gray-500 hover:text-[#7C9082] transition-colors"
                                    >
                                      <Star className="w-3.5 h-3.5" /> Set Default
                                    </button>
                                  )}
                                  <button
                                    onClick={() => openEditForm(addr)}
                                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600 transition-colors"
                                  >
                                    <Pencil className="w-3.5 h-3.5" /> Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteAddress(addr.id)}
                                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-500 transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" /> Delete
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : !showAddressForm ? (
                          <div className="text-center py-12">
                            <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500 mb-4">No addresses saved yet</p>
                            <button
                              onClick={openAddForm}
                              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
                            >
                              <Plus className="w-4 h-4" /> Add New Address
                            </button>
                          </div>
                        ) : null}
                      </div>
                    )}

                    {/* SETTINGS TAB */}
                    {activeTab === "settings" && (
                      <div>
                        <h2 className="text-xl font-serif font-medium text-[#1A1A1A] mb-6">Account Settings</h2>
                        <form onSubmit={handleSaveSettings} className="space-y-6 max-w-md">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                            <input
                              type="text"
                              value={settingsName}
                              onChange={(e) => setSettingsName(e.target.value)}
                              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input
                              type="email"
                              value={displayEmail}
                              disabled
                              className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                            <input
                              type="tel"
                              value={settingsPhone}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (/^\d*$/.test(val)) setSettingsPhone(val);
                              }}
                              placeholder="Enter your phone number"
                              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                            />
                          </div>
                          {saveMsg && (
                            <p className={`text-sm ${saveMsg.includes("success") ? "text-green-600" : "text-red-600"}`}>
                              {saveMsg}
                            </p>
                          )}
                          <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-3 bg-[#1A1A1A] text-white rounded-xl font-medium hover:bg-gray-800 transition-colors disabled:opacity-60"
                          >
                            {saving ? "Saving..." : "Save Changes"}
                          </button>
                        </form>
                      </div>
                    )}

                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
      <Footer />
    </>
  );
}
