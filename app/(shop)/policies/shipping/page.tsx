import { Metadata } from "next";
import { Truck, Clock, Package, MapPin } from "lucide-react";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy | Cactovea",
  description: "Cactovea Shipping and Delivery Policy — free shipping, timelines, tracking, and packaging details.",
  alternates: { canonical: "/policies/shipping" },
};

export default function ShippingPolicyPage() {
  return (
    <article>

      <h1 className="text-2xl md:text-3xl font-serif font-semibold text-[#1A1A1A] mb-1">Shipping &amp; Delivery Policy</h1>
      <p className="text-xs text-gray-400 mb-8">Last updated: February 2026</p>

      {/* Quick highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
        {[
          { icon: Truck,   title: "Free Shipping",    sub: "Orders above ₹2,499"    },
          { icon: Clock,   title: "5–7 Days",         sub: "Standard delivery"       },
          { icon: Package, title: "Eco Packaging",    sub: "Premium & sustainable"   },
          { icon: MapPin,  title: "Pan India",        sub: "29,000+ pin codes"       },
        ].map(({ icon: Icon, title, sub }) => (
          <div key={title} className="bg-[#F8FAF8] border border-[#E8F0EA] rounded-xl p-4 text-center">
            <Icon className="w-4 h-4 text-[#5C7A65] mx-auto mb-2" />
            <p className="text-xs font-semibold text-[#1A1A1A]">{title}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      <div className="space-y-8">

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">1. Shipping Coverage</h2>
          <p className="text-sm text-gray-600 mb-2">
            We ship across India to 29,000+ serviceable pin codes. You can verify serviceability for your pin code on the product page before placing your order.
          </p>
          <p className="text-sm text-gray-600">
            International shipping is currently not available. We are working on expanding globally and will update this policy accordingly.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">2. Shipping Charges</h2>
          <div className="overflow-hidden rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F8FAF8]">
                  <th className="text-left px-4 py-3 font-semibold text-[#1A1A1A]">Order Value</th>
                  <th className="text-left px-4 py-3 font-semibold text-[#1A1A1A]">Shipping Charge</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-gray-100">
                  <td className="px-4 py-3 text-gray-600">Above &#8377;2,499</td>
                  <td className="px-4 py-3 font-semibold text-[#5C7A65]">FREE</td>
                </tr>
                <tr className="border-t border-gray-100">
                  <td className="px-4 py-3 text-gray-600">Below &#8377;2,499</td>
                  <td className="px-4 py-3 text-gray-600">&#8377;99</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500 mt-2">Shipping charges are calculated on the final order value after any discounts or coupons are applied.</p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">3. Estimated Delivery Time</h2>
          <div className="overflow-hidden rounded-xl border border-gray-200 mb-3">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F8FAF8]">
                  <th className="text-left px-4 py-3 font-semibold text-[#1A1A1A]">Location</th>
                  <th className="text-left px-4 py-3 font-semibold text-[#1A1A1A]">Estimated Time</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-gray-100">
                  <td className="px-4 py-3 text-gray-600">Metro Cities (Delhi, Mumbai, Bengaluru, Chennai, Hyderabad, Pune, etc.)</td>
                  <td className="px-4 py-3 text-gray-600">3–5 business days</td>
                </tr>
                <tr className="border-t border-gray-100">
                  <td className="px-4 py-3 text-gray-600">Tier 2 &amp; Tier 3 Cities</td>
                  <td className="px-4 py-3 text-gray-600">5–7 business days</td>
                </tr>
                <tr className="border-t border-gray-100">
                  <td className="px-4 py-3 text-gray-600">Remote Areas &amp; North-East India</td>
                  <td className="px-4 py-3 text-gray-600">7–10 business days</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-gray-600">
            Delivery timelines are estimates. Actual delivery may vary due to weather conditions, public holidays, festive season surges, or other unforeseen circumstances beyond our control.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">4. Order Processing</h2>
          <ul className="space-y-1.5 text-sm text-gray-600 list-disc pl-5">
            <li>Orders are processed within <strong>1–2 business days</strong> after payment confirmation.</li>
            <li>Orders placed on weekends or public holidays will be processed on the next working business day.</li>
            <li>You will receive an email and SMS notification once your order is confirmed and again when it is shipped.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">5. Order Tracking</h2>
          <p className="text-sm text-gray-600">
            Once your order is dispatched, you will receive an email/SMS with a tracking number and a link to track your shipment in real-time. You can also track your order from the <strong>My Orders</strong> section in your Cactovea account.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">6. Shipping Partners</h2>
          <p className="text-sm text-gray-600">
            We partner with trusted logistics providers including Delhivery, BlueDart, Shiprocket network carriers, and other reliable courier services. The carrier assigned to your shipment is based on your location and availability.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">7. Packaging</h2>
          <p className="text-sm text-gray-600">
            All Cactovea products are carefully packaged in premium, eco-conscious packaging designed to protect your order during transit. Our packaging reflects our commitment to sustainability — minimal plastic, recyclable materials, and thoughtful presentation.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">8. Failed Delivery Attempts</h2>
          <ul className="space-y-1.5 text-sm text-gray-600 list-disc pl-5">
            <li>The courier will make up to <strong>3 delivery attempts</strong> if you are unavailable.</li>
            <li>After 3 failed attempts, the order will be returned to our warehouse (Return to Origin).</li>
            <li>Once we receive the returned parcel, we will contact you to rearrange delivery or process a refund, after deducting applicable return shipping charges.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">9. Incorrect or Incomplete Address</h2>
          <p className="text-sm text-gray-600">
            Please ensure your shipping address is complete and accurate at the time of placing your order. Cactovea is not responsible for delays or non-delivery resulting from an incorrect or incomplete address. If you notice an error immediately after placing an order, contact us at <a href="mailto:support@cactovea.com" className="text-[#5C7A65] font-medium hover:underline">support@cactovea.com</a> as soon as possible.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">10. Lost or Damaged in Transit</h2>
          <p className="text-sm text-gray-600">
            In the rare event that your order is lost or arrives damaged, please contact us within <strong>48 hours</strong> of the expected delivery date with your order number and, if applicable, photographs of the damaged packaging. We will investigate and resolve the matter — either by reshipping your order or issuing a full refund.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">11. Contact Us</h2>
          <p className="text-sm text-gray-600 mb-3">For shipping-related queries:</p>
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
