import { Metadata } from "next";
import { Truck, Package, MapPin, Clock, IndianRupee } from "lucide-react";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy | Cactovea",
  description: "Cactovea Shipping and Delivery Policy - Free shipping, delivery timelines, and tracking information.",
};

export default function ShippingPolicyPage() {
  return (
    <div className="bg-white min-h-screen">
      <div className="container mx-auto max-w-3xl px-4 py-12 md:py-16">
        <h1 className="text-3xl md:text-4xl font-serif font-medium text-[#1A1A1A] mb-2">Shipping &amp; Delivery Policy</h1>
        <p className="text-sm text-gray-400 mb-10">Last updated: February 2026</p>

        {/* Highlights */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
          <div className="bg-[#F8FAF8] rounded-xl p-4 text-center">
            <Truck className="w-5 h-5 text-[#5C7A65] mx-auto mb-2" />
            <p className="text-xs font-semibold text-[#1A1A1A]">Free Shipping</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Above &#8377;2,499</p>
          </div>
          <div className="bg-[#F8FAF8] rounded-xl p-4 text-center">
            <Clock className="w-5 h-5 text-[#5C7A65] mx-auto mb-2" />
            <p className="text-xs font-semibold text-[#1A1A1A]">5-7 Days</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Standard Delivery</p>
          </div>
          <div className="bg-[#F8FAF8] rounded-xl p-4 text-center">
            <Package className="w-5 h-5 text-[#5C7A65] mx-auto mb-2" />
            <p className="text-xs font-semibold text-[#1A1A1A]">Secure Packaging</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Premium Boxed</p>
          </div>
          <div className="bg-[#F8FAF8] rounded-xl p-4 text-center">
            <MapPin className="w-5 h-5 text-[#5C7A65] mx-auto mb-2" />
            <p className="text-xs font-semibold text-[#1A1A1A]">Pan India</p>
            <p className="text-[10px] text-gray-400 mt-0.5">29,000+ Pincodes</p>
          </div>
        </div>

        <div className="prose prose-sm max-w-none text-[#333] leading-relaxed space-y-8">
          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">1. Shipping Coverage</h2>
            <p>
              We currently ship across India to 29,000+ serviceable pin codes. You can check the serviceability for your pin code on the product page before placing your order.
            </p>
            <p>
              International shipping is not available at this time. We are working on expanding to international markets and will update this policy accordingly.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">2. Shipping Charges</h2>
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
                    <td className="px-4 py-3">Above &#8377;2,499</td>
                    <td className="px-4 py-3 text-[#5C7A65] font-semibold">FREE</td>
                  </tr>
                  <tr className="border-t border-gray-100">
                    <td className="px-4 py-3">Below &#8377;2,499</td>
                    <td className="px-4 py-3">&#8377;99</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">3. Estimated Delivery Time</h2>
            <div className="overflow-hidden rounded-xl border border-gray-200">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#F8FAF8]">
                    <th className="text-left px-4 py-3 font-semibold text-[#1A1A1A]">Location</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#1A1A1A]">Estimated Time</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-gray-100">
                    <td className="px-4 py-3">Metro Cities (Delhi, Mumbai, Bangalore, etc.)</td>
                    <td className="px-4 py-3">3-5 business days</td>
                  </tr>
                  <tr className="border-t border-gray-100">
                    <td className="px-4 py-3">Tier 2 &amp; Tier 3 Cities</td>
                    <td className="px-4 py-3">5-7 business days</td>
                  </tr>
                  <tr className="border-t border-gray-100">
                    <td className="px-4 py-3">Remote Areas / North-East India</td>
                    <td className="px-4 py-3">7-10 business days</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">
              Delivery times are estimates and may vary due to unforeseen circumstances such as weather conditions, natural disasters, strikes, or high demand during festive seasons.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">4. Order Processing</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Orders are processed within <strong>1-2 business days</strong> after payment confirmation.</li>
              <li>Orders placed on weekends or public holidays will be processed on the next business day.</li>
              <li>You will receive an email confirmation with your order details once your order is placed.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">5. Order Tracking</h2>
            <p>
              Once your order is shipped, you will receive an email and SMS with a tracking number and a link to track your shipment in real-time. You can also track your order from the <strong>My Orders</strong> section in your account.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">6. Shipping Partners</h2>
            <p>
              We partner with trusted logistics providers to ensure safe and timely delivery of your orders. Our shipping partners include Shiprocket, Delhivery, BlueDart, and other reliable courier services depending on your location.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">7. Packaging</h2>
            <p>
              All Cactovea products are carefully packaged in premium, eco-friendly packaging to ensure they reach you in perfect condition. Our packaging is designed to reflect the sustainable ethos of our brand.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">8. Failed Delivery Attempts</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>If the courier is unable to deliver your order, they will make up to <strong>3 delivery attempts</strong>.</li>
              <li>After 3 failed attempts, the order will be returned to our warehouse.</li>
              <li>In such cases, we will contact you to rearrange delivery or process a refund (minus shipping charges).</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">9. Incorrect Address</h2>
            <p>
              Please ensure your shipping address is correct and complete. Cactovea is not responsible for delays or non-delivery due to incorrect or incomplete addresses provided by the customer. If you notice an error after placing your order, contact us immediately at <strong>support@cactovea.com</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">10. Contact Us</h2>
            <p>For shipping-related queries:</p>
            <div className="bg-[#FAFAFA] rounded-xl p-4 mt-2 text-sm space-y-1">
              <p><strong>Cactovea</strong></p>
              <p>Email: support@cactovea.com</p>
              <p>Phone: +91 63752 81556</p>
              <p>Phone: Mon - Fri, 9:30 AM - 6:00 PM IST</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
