import { Metadata } from "next";
import { RefreshCcw, IndianRupee, XCircle, AlertCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Return, Refund & Cancellation Policy | Cactovea",
  description: "Cactovea's complete Return, Refund, and Cancellation Policy — eligibility, timelines, and how to initiate.",
  alternates: { canonical: "/policies/returns" },
};

export default function ReturnPolicyPage() {
  return (
    <article>

      <h1 className="text-2xl md:text-3xl font-serif font-semibold text-[#1A1A1A] mb-1">Return, Refund &amp; Cancellation Policy</h1>
      <p className="text-xs text-gray-400 mb-8">Last updated: February 2026</p>

      {/* Quick highlights */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-10">
        {[
          { icon: RefreshCcw,   title: "7-Day Returns",        sub: "From date of delivery"            },
          { icon: IndianRupee,  title: "5–7 Day Refunds",      sub: "To original payment method"       },
          { icon: XCircle,      title: "Easy Cancellation",    sub: "Before order is shipped"          },
        ].map(({ icon: Icon, title, sub }) => (
          <div key={title} className="bg-[#F8FAF8] border border-[#E8F0EA] rounded-xl p-4 text-center">
            <Icon className="w-4 h-4 text-[#5C7A65] mx-auto mb-2" />
            <p className="text-xs font-semibold text-[#1A1A1A]">{title}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      <p className="text-sm text-gray-500 mb-8 leading-relaxed">
        At <strong className="text-[#1A1A1A]">CACTOVEA VEGANLEATHER PRIVATE LIMITED</strong>, we take pride in the quality of our handcrafted cactus leather products. If you are not completely satisfied, we are here to help. Please read this policy carefully before initiating a return, refund, or cancellation.
      </p>

      <div className="space-y-8">

        {/* Returns */}
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">1. Returns</h2>

          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2 mt-4">Eligibility</h3>
          <ul className="space-y-1 text-sm text-gray-600 list-disc pl-5">
            <li>Items can be returned within <strong>7 days</strong> of delivery.</li>
            <li>The product must be unused, unworn, and in its original packaging with all tags attached.</li>
            <li>Items showing signs of use, damage, alteration, or missing original packaging will not be accepted.</li>
          </ul>

          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2 mt-4">Non-Returnable Items</h3>
          <ul className="space-y-1 text-sm text-gray-600 list-disc pl-5">
            <li>Personalized or custom-made products</li>
            <li>Gift cards and vouchers</li>
            <li>Products explicitly marked as &ldquo;Final Sale&rdquo; or &ldquo;Non-Returnable&rdquo;</li>
            <li>Items purchased during certain promotional events (unless defective or wrong item received)</li>
          </ul>

          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2 mt-4">How to Initiate a Return</h3>
          <div className="space-y-2">
            {[
              "Log in to your account and go to My Orders.",
              'Select the order and click "Request Return".',
              "Choose the reason for the return and submit your request.",
              "Our team will review and respond within 24–48 hours.",
              "Once approved, a free pickup will be scheduled at your address.",
            ].map((step, i) => (
              <div key={i} className="flex gap-3 items-start">
                <span className="w-5 h-5 rounded-full bg-[#E8F0EA] text-[#5C7A65] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                <p className="text-sm text-gray-600">{step}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-600 mt-3">
            Alternatively, email <a href="mailto:support@cactovea.com" className="text-[#5C7A65] font-medium hover:underline">support@cactovea.com</a> with your order number and reason for return.
          </p>
        </section>

        {/* Refunds */}
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">2. Refunds</h2>

          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2 mt-4">Processing Timeline</h3>
          <ul className="space-y-1 text-sm text-gray-600 list-disc pl-5">
            <li>Once we receive and inspect the returned item, we will notify you of approval or rejection of your refund within 2 business days.</li>
            <li>Approved refunds are processed within <strong>5–7 business days</strong>.</li>
            <li>Refunds are credited to your original payment method (card, UPI, or bank account).</li>
            <li>Your bank may take an additional 5–10 business days to reflect the credit in your account.</li>
          </ul>

          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2 mt-4">Refund Amount</h3>
          <div className="space-y-2">
            {[
              { label: "Defective, damaged, or wrong item",   detail: "Full refund including shipping charges." },
              { label: "Change of mind / other reasons",      detail: "Product amount only. Original shipping charge (if any) is non-refundable." },
              { label: "Coupon or discount applied",          detail: "Refund will be adjusted for the discounted amount paid." },
              { label: "COD orders",                         detail: "Refund via bank transfer. You will be asked to provide bank details." },
            ].map(({ label, detail }) => (
              <div key={label} className="flex gap-3 bg-[#FAFAFA] rounded-xl px-4 py-3">
                <div className="w-1.5 h-1.5 rounded-full bg-[#5C7A65] mt-2 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-[#1A1A1A]">{label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Exchanges */}
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">3. Exchanges</h2>
          <p className="text-sm text-gray-600 mb-2">
            We offer exchanges for a different color or variant of the same product, subject to availability. To initiate an exchange:
          </p>
          <ul className="space-y-1 text-sm text-gray-600 list-disc pl-5">
            <li>Go to <strong>My Orders</strong> in your account and submit an exchange request within 7 days of delivery.</li>
            <li>The original product must be unused and in original packaging.</li>
            <li>If the replacement product is priced higher, you will be charged the price difference. If lower, the difference will be refunded.</li>
            <li>Exchanges are subject to stock availability. If your requested variant is unavailable, a full refund will be processed.</li>
          </ul>
        </section>

        {/* Cancellations */}
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">4. Order Cancellation</h2>

          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2 mt-4">By Customer</h3>
          <ul className="space-y-1 text-sm text-gray-600 list-disc pl-5">
            <li>You may cancel your order any time before it is <strong>shipped</strong> (status: Pending or Confirmed).</li>
            <li>To cancel, go to <strong>My Orders</strong> in your account and use the &ldquo;Cancel Order&rdquo; option, or email us at <a href="mailto:support@cactovea.com" className="text-[#5C7A65] hover:underline">support@cactovea.com</a>.</li>
            <li>A full refund will be processed for successfully cancelled online-paid orders within 5–7 business days. COD orders will not incur any charge.</li>
            <li>Once an order is shipped, it cannot be cancelled. You may initiate a return after delivery.</li>
          </ul>

          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2 mt-4">By Cactovea</h3>
          <p className="text-sm text-gray-600 mb-2">We reserve the right to cancel orders in the following situations:</p>
          <ul className="space-y-1 text-sm text-gray-600 list-disc pl-5">
            <li>Product is out of stock or discontinued</li>
            <li>Pricing or product information error on our platform</li>
            <li>Suspected fraudulent transaction or policy misuse</li>
            <li>Unable to fulfill delivery to the provided address</li>
          </ul>
          <p className="text-sm text-gray-600 mt-2">In all such cases, a full refund will be issued automatically.</p>
        </section>

        {/* Damaged / Defective */}
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">5. Damaged or Defective Products</h2>

          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-4">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-700">
              If your order arrives damaged or defective, please contact us within <strong>48 hours</strong> of delivery.
            </p>
          </div>

          <ul className="space-y-1 text-sm text-gray-600 list-disc pl-5">
            <li>Email <a href="mailto:support@cactovea.com" className="text-[#5C7A65] hover:underline">support@cactovea.com</a> with your order number and clear photographs of the damaged item and packaging.</li>
            <li>We will arrange a free reverse pickup and either replace the product or issue a full refund, as per your preference.</li>
            <li>Claims reported after 48 hours of delivery may not be accepted.</li>
          </ul>
        </section>

        {/* Contact */}
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">6. Contact Us</h2>
          <p className="text-sm text-gray-600 mb-3">For any return, refund, or cancellation queries:</p>
          <div className="bg-[#F8FAF8] border border-[#E8F0EA] rounded-xl p-4 text-sm space-y-1">
            <p className="font-semibold text-[#1A1A1A]">CACTOVEA VEGANLEATHER PRIVATE LIMITED</p>
            <p className="text-gray-600">Email: <a href="mailto:support@cactovea.com" className="text-[#5C7A65] hover:underline">support@cactovea.com</a></p>
            <p className="text-gray-600">Phone: +91 63752 81556</p>
            <p className="text-gray-500 text-xs">Mon – Fri, 9:30 AM – 6:00 PM IST</p>
          </div>
        </section>

      </div>
    </article>
  );
}
