"use client";

import { useState } from "react";
import { CheckCircle } from "lucide-react";

export default function NewsletterForm({ variant = "mobile" }: { variant?: "mobile" | "desktop" }) {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("loading");
        try {
            const res = await fetch("/api/newsletter", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });
            if (res.ok) {
                setStatus("success");
                setEmail("");
            } else {
                setStatus("error");
            }
        } catch {
            setStatus("error");
        }
    };

    if (status === "success") {
        return (
            <div className="flex items-center gap-2 text-sm text-green-600 font-medium py-2">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>You&apos;re subscribed! Welcome aboard.</span>
            </div>
        );
    }

    const isMobile = variant === "mobile";

    return (
        <form onSubmit={handleSubmit} className="flex gap-2">
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isMobile ? "Your email address" : "Enter your email"}
                required
                className={`flex-1 px-3 bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary ${
                    isMobile ? "py-2.5 rounded-lg" : "py-2 rounded-md"
                }`}
            />
            <button
                type="submit"
                disabled={status === "loading"}
                className={`px-4 text-white text-sm font-medium transition-colors disabled:opacity-60 ${
                    isMobile
                        ? "py-2.5 bg-[#1A1A1A] font-bold rounded-lg hover:bg-[#5C7A65]"
                        : "py-2 bg-primary rounded-md hover:bg-primary/90"
                }`}
            >
                {status === "loading" ? "..." : "Join"}
            </button>
            {status === "error" && (
                <p className="absolute mt-10 text-xs text-red-500">Something went wrong. Try again.</p>
            )}
        </form>
    );
}
