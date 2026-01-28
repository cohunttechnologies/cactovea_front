"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { User, Mail, Package, Heart, LogOut, ChevronRight, Settings, MapPin, CreditCard } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Mock user data (in real app, this would come from auth context/API)
const mockUser = {
    name: "John Doe",
    email: "john.doe@example.com",
    avatar: null,
    memberSince: "January 2026"
};

// Mock orders (placeholder)
const mockOrders = [
    { id: "ORD-001", date: "Jan 20, 2026", status: "Delivered", total: "₹4,500" },
    { id: "ORD-002", date: "Jan 15, 2026", status: "In Transit", total: "₹8,200" },
];

export default function AccountPage() {
    const [activeTab, setActiveTab] = useState("orders");

    const handleLogout = () => {
        // TODO: Implement actual logout logic
        console.log("Logout clicked");
        alert("Logout - Backend integration required");
    };

    const menuItems = [
        { id: "orders", label: "My Orders", icon: Package },
        { id: "wishlist", label: "Wishlist", icon: Heart },
        { id: "addresses", label: "Addresses", icon: MapPin },
        { id: "payments", label: "Payment Methods", icon: CreditCard },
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

                        <div className="grid md:grid-cols-4 gap-8">
                            {/* Sidebar */}
                            <div className="md:col-span-1">
                                {/* User Card */}
                                <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-16 h-16 rounded-full bg-[#7C9082] flex items-center justify-center text-white text-2xl font-serif">
                                            {mockUser.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="font-medium text-[#1A1A1A]">{mockUser.name}</h3>
                                            <p className="text-sm text-gray-500">{mockUser.email}</p>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-400">Member since {mockUser.memberSince}</p>
                                </div>

                                {/* Menu */}
                                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                                    {menuItems.map((item) => (
                                        <button
                                            key={item.id}
                                            onClick={() => setActiveTab(item.id)}
                                            className={`w-full flex items-center gap-3 px-6 py-4 text-left transition-colors ${activeTab === item.id
                                                ? "bg-[#F5F5F5] text-[#1A1A1A] font-medium"
                                                : "text-gray-600 hover:bg-gray-50"
                                                }`}
                                        >
                                            <item.icon className="w-5 h-5" />
                                            <span className="flex-1">{item.label}</span>
                                            <ChevronRight className="w-4 h-4 text-gray-400" />
                                        </button>
                                    ))}

                                    {/* Logout Button */}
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
                                    {activeTab === "orders" && (
                                        <div>
                                            <h2 className="text-xl font-serif font-medium text-[#1A1A1A] mb-6">My Orders</h2>

                                            {mockOrders.length > 0 ? (
                                                <div className="space-y-4">
                                                    {mockOrders.map((order) => (
                                                        <div
                                                            key={order.id}
                                                            className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:border-gray-200 transition-colors"
                                                        >
                                                            <div>
                                                                <p className="font-medium text-[#1A1A1A]">{order.id}</p>
                                                                <p className="text-sm text-gray-500">{order.date}</p>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="font-medium text-[#1A1A1A]">{order.total}</p>
                                                                <p className={`text-sm ${order.status === "Delivered" ? "text-green-600" : "text-yellow-600"
                                                                    }`}>
                                                                    {order.status}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-center py-12">
                                                    <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                                    <p className="text-gray-500 mb-4">No orders yet</p>
                                                    <Link
                                                        href="/collections/all"
                                                        className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
                                                    >
                                                        Start Shopping
                                                    </Link>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {activeTab === "wishlist" && (
                                        <div>
                                            <h2 className="text-xl font-serif font-medium text-[#1A1A1A] mb-6">My Wishlist</h2>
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
                                        </div>
                                    )}

                                    {activeTab === "addresses" && (
                                        <div>
                                            <h2 className="text-xl font-serif font-medium text-[#1A1A1A] mb-6">Saved Addresses</h2>
                                            <div className="text-center py-12">
                                                <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                                <p className="text-gray-500 mb-4">No addresses saved yet</p>
                                                <button className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] text-white rounded-full font-medium hover:bg-gray-800 transition-colors">
                                                    Add New Address
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === "payments" && (
                                        <div>
                                            <h2 className="text-xl font-serif font-medium text-[#1A1A1A] mb-6">Payment Methods</h2>
                                            <div className="text-center py-12">
                                                <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                                <p className="text-gray-500 mb-4">No payment methods saved</p>
                                                <button className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] text-white rounded-full font-medium hover:bg-gray-800 transition-colors">
                                                    Add Payment Method
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === "settings" && (
                                        <div>
                                            <h2 className="text-xl font-serif font-medium text-[#1A1A1A] mb-6">Account Settings</h2>
                                            <form className="space-y-6 max-w-md">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                                    <input
                                                        type="text"
                                                        defaultValue={mockUser.name}
                                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                                    <input
                                                        type="email"
                                                        defaultValue={mockUser.email}
                                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                                    <input
                                                        type="tel"
                                                        placeholder="Enter your phone number"
                                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7C9082] focus:border-transparent"
                                                    />
                                                </div>
                                                <button
                                                    type="submit"
                                                    className="px-6 py-3 bg-[#1A1A1A] text-white rounded-xl font-medium hover:bg-gray-800 transition-colors"
                                                >
                                                    Save Changes
                                                </button>
                                            </form>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
            <Footer />
        </>
    );
}
